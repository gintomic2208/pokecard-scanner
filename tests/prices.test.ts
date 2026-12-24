import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toEdition, toVariants } from '../src/core/details.ts';
import { getValuation, keepPsa, sellPage, valuate, type Graded } from '../src/core/prices.ts';
import { AppError, getJson, type Cache } from '../src/core/remote.ts';
import type { CardRef, Language } from '../src/core/types.ts';

const card = (language: Language): CardRef => ({ key: `x/s/4`, set: 'x/s', id: '4', name: 'Glurak', englishName: 'Charizard', number: '4/102', rarity: '', picture: '', language, setName: 'Grundset' });
const cm = (m: object) => ({ cardmarket: { day: '2026-12-23' }, tcgplayer: { day: '2026-12-22' }, cards: { 4: { holo: m } } });
// Aufbau wie in einer echten Antwort von PokemonPriceTracker (24.12.2026), Werte erfunden
const graded: Graded = { data: { ebay: { salesByGrade: { psa10: { count: 12, medianPrice: 5000, marketPrice7Day: 5200 } }, priceHistory: { psa10: { '2026-12-20': { average: 5100, count: 1 }, '2026-12-22': { average: 5300, count: 3 } } } } } };
const base = { variant: 'holo', usdPerEur: 1.25, now: '2026-12-23T10:00:00Z', stale: false, ownProducts: null, en: null, enProducts: null, graded: null };

test('Marktdurchschnitt, Verkauf und Angebot werden getrennt', () => {
  const v = valuate({ ...base, card: card('de'), own: cm({ cardmarket: { trend: 372.57, avg1: 400, avg7: 494.44, low: 60 } }) });
  assert.equal(v.raw.price?.kind, 'durchschnitt'); assert.equal(v.raw.price?.amount, 372.57); assert.equal(v.raw.price?.date, '2026-12-23'); assert.equal(v.raw.price?.source, 'Cardmarket');
  assert.equal(v.lastSaleRaw.price?.kind, 'verkauf'); assert.equal(v.lastSaleRaw.price?.condition, 'raw'); assert.equal(v.lastSaleRaw.price?.amount, 400);
  assert.equal(v.more.find(p => p.amount === 60)?.kind, 'angebot');
  assert.equal(v.valueEur, 372.57);
});

test('Fehlende Preise bleiben leer und werden nicht ersetzt', () => {
  for (const own of [null, cm({}), cm({ cardmarket: { trend: 0, low: 60, avg1: 0 } }), { cards: {} }]) {
    const v = valuate({ ...base, card: card('de'), own });
    assert.equal(v.raw.price, null); assert.equal(v.valueEur, null); assert.equal(v.lastSaleRaw.price, null); assert.equal(v.psa10.price, null);
    assert.ok(v.raw.missing && v.psa10.missing);
  }
});

test('PSA 10: englische Karte mit Wert und letztem Verkaufstag', () => {
  const v = valuate({ ...base, card: card('en'), own: cm({ tcgplayer: { market: 100 } }), graded });
  assert.equal(v.raw.price?.eur, 80, 'USD nach Tageskurs umgerechnet'); assert.equal(v.raw.price?.currency, 'USD');
  assert.equal(v.psa10.price?.amount, 5200); assert.equal(v.psa10.price?.condition, 'PSA 10');
  assert.equal(v.lastSalePsa10.price?.amount, 5300); assert.equal(v.lastSalePsa10.price?.date, '2026-12-22'); assert.match(v.lastSalePsa10.price!.label, /Schnitt aus 3/);
});

test('PSA 10 der englischen Ausgabe ist bei deutschen Karten nur ein markierter Vergleich', () => {
  const v = valuate({ ...base, card: card('de'), own: null, graded });
  assert.equal(v.psa10.price, null); assert.equal(v.lastSalePsa10.price, null);
  assert.ok(v.more.some(p => p.condition === 'PSA 10' && /englische Ausgabe/.test(p.label)));
});

test('Ohne Wechselkurs wird nicht umgerechnet', () => {
  assert.equal(valuate({ ...base, usdPerEur: null, card: card('en'), own: cm({ tcgplayer: { market: 100 } }) }).raw.price?.eur, null);
});

const memory = (): Cache => { const m = new Map<string, { body: string; at: string }>(); return { cacheGet: async u => m.get(u), cacheSet: async (u, body, at) => { m.set(u, { body, at }); } }; };
const answer = (status: number, body: unknown = {}, headers = {}) => (async () => new Response(JSON.stringify(body), { status, headers })) as typeof fetch;
const down = (async () => { throw new TypeError('offline'); }) as typeof fetch;

test('Offline und Limit: alte Daten gelten weiter, aber markiert', async () => {
  const store = memory(), o = { maxAgeMs: 0, source: 'Quelle' };
  await assert.rejects(getJson(store, 'u', { ...o, fetcher: down }), (e: AppError) => e.code === 'offline');
  await assert.rejects(getJson(store, 'u', { ...o, fetcher: answer(429, {}, { 'retry-after': '7200' }) }), /2 Stunden/);
  assert.deepEqual((await getJson(store, 'u', { ...o, fetcher: answer(200, { a: 1 }) })).data, { a: 1 });
  for (const fetcher of [down, answer(429), answer(500)]) { const r = await getJson(store, 'u', { ...o, fetcher }); assert.equal(r.stale, true); assert.deepEqual(r.data, { a: 1 }); }
  await assert.rejects(getJson(store, 'u', { ...o, fetcher: answer(401) }), /abgelehnt/);
  assert.equal((await getJson(store, 'neu', { ...o, fetcher: answer(404) })).data, null);
});

test('Varianten und Herkunft', () => {
  const v = toVariants([{ id: 'a', name: 'Holo', role: 'standard', finish: 'holo', edition: 'unlimited' }, { id: 'b', name: 'Holo 1st', role: 'print_run', finish: 'holo', edition: 'first_edition' }, { id: 'c', name: 'Prerelease', role: 'special' }]);
  assert.deepEqual(v.map(x => x.label), ['Holo, Unlimited', 'Holo, 1. Edition', 'Prerelease']);
  const set = (type: string) => ({ name: 'Grundset', type });
  assert.equal(toEdition(set('expansion'), 'de', v[0]).clear, true); assert.match(toEdition(set('expansion'), 'de', v[0]).display!, /Grundset/);
  assert.equal(toEdition(set('expansion'), 'de', v[2]).booster, null, 'Sonderausgabe');
  assert.equal(toEdition(set('special_expansion'), 'de').display, null);
  assert.equal(toEdition(set('promo'), 'de').clear, false);
});

test('PSA 10 kostet Punkte und wird nur auf Wunsch abgefragt', async () => {
  const card = { key: 'english/s/1', set: 's', id: '1', name: 'A', englishName: '', number: '1/9', language: 'en', setName: 'S', rarity: '', picture: '' } as never as CardRef;
  const asked: string[] = [], body = (u: string) => u.includes('pokemonpricetracker') ? { data: { ebay: { salesByGrade: { psa10: { count: 3, medianPrice: 90 } } } } } : u.includes('marketplaces') ? { cards: { 1: { variants: { holo: { tcgplayer: { product: 7 } } } } } } : u.includes('rates') ? { rates: { USD: 1 } } : { cards: {} };
  const fetcher = (async (u: string, i: RequestInit) => { asked.push(u); if (new Headers(i.headers).get('authorization') === 'Bearer falsch') return new Response('', { status: 401 }); return new Response(JSON.stringify(body(u))); }) as never as typeof fetch;
  const source = { store: { cacheGet: async () => undefined, cacheSet: async () => {} }, catalog: { inLanguage: () => card } as never, psaKey: 'x', fetcher };
  const without = await getValuation(source, card, 'holo', { fresh: true });
  assert.equal(asked.some(u => u.includes('pokemonpricetracker')), false); assert.equal(without.psaAt, undefined); assert.equal(without.psa10.price, null);
  const withPsa = await getValuation(source, card, 'holo', { psa: true });
  assert.equal(withPsa.psa10.price?.amount, 90); assert.ok(withPsa.psaAt);
  assert.equal(keepPsa(without, withPsa).psa10.price?.amount, 90, 'Aktualisieren verliert die PSA-Werte nicht');
  const missing = async (psaKey: string) => (await getValuation({ ...source, psaKey }, card, 'holo', { psa: true })).psa10;
  assert.match((await missing('')).missing!, /fehlt noch dein eigener/); assert.match((await missing('falsch')).missing!, /nicht angenommen/); assert.match((await missing('schlüssel')).missing!, /nicht angenommen/);
});

test('Der Verkaufslink führt zur richtigen Karte und Sprache', () => {
  const products = { cards: { 4: { variants: { holo: { cardmarket: { product: 99 } } } } } }, own = cm({ cardmarket: { trend: 5 } });
  const page = (language: Language, more: object) => sellPage(card(language), valuate({ ...base, card: card(language), english: card('en'), own: null, ...more }));
  assert.deepEqual(page('de', { enProducts: products }), { url: 'https://www.cardmarket.com/de/Pokemon/Products?idProduct=99&language=3', exact: true });
  assert.equal(page('ja', { enProducts: products }).exact, false, 'Die englische Produktseite ist für japanische Karten falsch');
  assert.match(page('ja', { ownProducts: products }).url, /idProduct=99&language=7$/);
  assert.match(sellPage(card('de'), null).url, /Search\?searchString=Charizard$/);
  const { cardmarketUrl: _, ...old } = valuate({ ...base, card: card('de'), own, ownProducts: products });
  assert.match(sellPage(card('de'), old).url, /idProduct=99&language=3$/, 'vor 2.4 gespeicherte Karte');
});
