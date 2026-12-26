import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Catalog } from '../src/core/catalog.ts';
import { valuate } from '../src/core/prices.ts';
import { de, fill } from '../src/lang/de.ts';
import { ALL, languageName, localUrl, say, setUi, t, type Ui } from '../src/lang/index.ts';

const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();

test('Jede Sprache hat alle Texte mit denselben Platzhaltern', () => {
  for (const [l, texts] of Object.entries(ALL)) for (const [key, text] of Object.entries(de)) {
    const own = texts[key as keyof typeof de];
    assert.ok(own?.trim(), `${l}.${key} fehlt`); assert.equal(marks(own), marks(text), `${l}.${key}`);
    if (l === 'ja' && /[\p{L}]{4,}/u.test(text.replace(/\{\w+\}/g, '')) && key !== 'edition_first_edition') assert.match(own, /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]|^(PSA|API|BOX)/u, `ja.${key} ist nicht japanisch`);
  }
});

test('Deutsche Texte aus Kern und alter Sammlung werden beim Anzeigen übersetzt', () => {
  setUi('en');
  assert.equal(say('Median aus 12 Verkäufen'), 'Median of 12 sales');
  assert.equal(say('Zum Vergleich: Letzter Verkaufstag, Schnitt aus 3 Verkäufen, englische Ausgabe'), 'For comparison: Last day with sales, average of 3 sales, English edition');
  assert.equal(say('Holo, 1. Edition'), 'Holo, 1st Edition'); assert.equal(say('Normal, Unlimited (Error Print)'), 'Normal, Unlimited (Error Print)');
  assert.equal(say(`${de.hint_holo} ${de.hint_unlimited}`), 'The picture is shiny, the rest isn’t. No edition stamp.');
  assert.equal(say('Booster „Karmesin & Purpur“'), '“Karmesin & Purpur” booster pack');
  assert.equal(say(fill(de.offline, { source: de.source_prices })), 'The price source can’t be reached. Please check your internet connection.');
  assert.equal(say('Prerelease'), 'Prerelease');
  setUi('ja');
  assert.equal(say(fill(de.origin_none, { kind: de.kind_promo })), 'プロモカード：特定のパックやBOXに結び付けられません。');
  // Alle festen Texte der Preislogik müssen in jeder Sprache ankommen
  const v = valuate({ card: { key: 'k', set: 's', id: '4', name: 'A', englishName: '', number: '', rarity: '', picture: '', language: 'de', setName: 'S' }, variant: 'holo', usdPerEur: 1, now: '', stale: false, own: { cardmarket: { day: '' }, cards: { 4: { holo: { cardmarket: { trend: 1, avg1: 1, avg7: 1, avg30: 1, low: 1 } } } } }, ownProducts: null, en: null, enProducts: null, graded: null });
  for (const l of ['en', 'es', 'fr', 'ja'] as Ui[]) { setUi(l); for (const p of [v.raw.price!, v.lastSaleRaw.price!, ...v.more]) for (const s of [p.label, p.note]) if (s) assert.notEqual(say(s), s, `${l}: ${s}`); }
  // Fehler beim Aktualisieren: mehrsätzige Meldung plus Zusatz, durch Zeilenumbruch getrennt
  for (const l of ['en', 'es', 'fr', 'ja'] as Ui[]) { setUi(l); for (const [key, values] of [['limit_minutes', { source: 'PokemonPriceTracker', n: 2 }], ['offline', { source: de.source_prices }], ['psa_bad_key', {}]] as const) assert.equal(say(`${fill(de[key], values)}\n${de.prices_kept}`), `${say(fill(de[key], values))}\n${ALL[l].prices_kept}`); }
  setUi('de'); assert.equal(say(de.failed), de.failed);
});

test('Sprachnamen und Links folgen der App-Sprache', () => {
  setUi('es'); assert.equal(languageName('de'), 'Alemán'); assert.match(localUrl('https://www.cardmarket.com/de/Pokemon/Products?idProduct=1&language=3'), /\/es\/Pokemon.*language=3$/);
  setUi('ja'); assert.equal(languageName('de'), 'ドイツ語'); assert.match(localUrl('https://www.cardmarket.com/de/Pokemon'), /\/en\//); assert.match(t('many_cards', { n: 3 }), /3枚/);
  setUi('de');
});

test('Offizieller Kartenname in der App-Sprache', () => {
  const c = new Catalog({ built: '', sets: { 'english/base-set': { name: 'Base Set', type: '' }, 'german/base-set': { name: 'Grundset', englishName: 'Base Set', type: '' }, 'japanese/x': { name: '拡張パック', englishName: 'Expansion Pack', type: '' } },
    rows: [['english/base-set', '4', 'Charizard', '', '4/102', '', ''], ['german/base-set', '4', 'Glurak', 'Charizard', '4/102', '', ''], ['japanese/x', '6', 'リザードン', 'Charizard', '', '', '']] });
  assert.equal(c.localName(c.get('german/base-set/4')!, 'ja'), 'リザードン · Base Set'); assert.equal(c.localName(c.get('japanese/x/6')!, 'de'), 'Glurak · Expansion Pack');
  assert.equal(c.localName(c.get('english/base-set/4')!, 'de'), 'Glurak · Grundset'); assert.equal(c.localName(c.get('german/base-set/4')!, 'en'), 'Charizard · Base Set');
  assert.equal(c.search('リザードン')[0]?.key, 'japanese/x/6');
});
