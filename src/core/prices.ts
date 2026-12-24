import type { Catalog } from './catalog.ts';
import { AppError, getJson, type Cache } from './remote.ts';
import type { CardRef, Language, Price, Slot, Valuation } from './types.ts';

const HOUR = 3600_000;
type Market = { price?: number; trend?: number; market?: number; avg?: number; low?: number; mid?: number; avg1?: number; avg7?: number; avg30?: number };
export type SetPrices = { cardmarket?: { day: string }; tcgplayer?: { day: string }; cards: Record<string, Record<string, { cardmarket?: Market; tcgplayer?: Market }>> };
export type Products = { cards: Record<string, { variants?: Record<string, { tcgplayer?: { product: number }; cardmarket?: { product: number } }> }> };
type Grade = { count?: number; averagePrice?: number; medianPrice?: number; marketPrice7Day?: number | null; smartMarketPrice?: { price?: number; confidence?: string; daysUsed?: number } };
export type Graded = { data?: { tcgPlayerUrl?: string; ebay?: { salesByGrade?: Record<string, Grade>; priceHistory?: Record<string, Record<string, { average?: number; count?: number }>>; dateRangeEnd?: string } } };

const positive = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
const none = (missing: string): Slot => ({ price: null, missing });

type Input = {
  card: CardRef; variant: string; english?: CardRef; usdPerEur: number | null; now: string; stale: boolean;
  own: SetPrices | null; ownProducts: Products | null; en: SetPrices | null; enProducts: Products | null;
  graded: Graded | null; gradedMissing?: string; rawMissing?: string;
};

/** Reine Preislogik: ordnet Quelldaten ein, rechnet nichts hinzu und erfindet nichts. */
export function valuate(i: Input): Valuation {
  const eur = (amount: number, currency: 'EUR' | 'USD') => currency === 'EUR' ? amount : i.usdPerEur ? Math.round(amount / i.usdPerEur * 100) / 100 : null;
  const price = (p: Omit<Price, 'eur'>): Price => ({ ...p, eur: eur(p.amount, p.currency) });
  const own = i.own?.cards[i.card.id]?.[i.variant], english = i.english ? i.en?.cards[i.english.id]?.[i.variant] : undefined;
  const products = i.ownProducts?.cards[i.card.id]?.variants?.[i.variant], enProducts = i.english ? i.enProducts?.cards[i.english.id]?.variants?.[i.variant] : undefined;
  const cm = own?.cardmarket, tcg = own?.tcgplayer ?? english?.tcgplayer, tcgDay = (own?.tcgplayer ? i.own : i.en)?.tcgplayer?.day ?? '';
  const isEnglishTcg = !own?.tcgplayer && !!english?.tcgplayer;
  // Japanische Karten sind auf Cardmarket eigene Produkte, die europäischen Sprachen teilen sich eins
  const cmProduct = products?.cardmarket?.product ?? (i.card.language === 'ja' ? undefined : enProducts?.cardmarket?.product), tcgProduct = products?.tcgplayer?.product ?? enProducts?.tcgplayer?.product;
  const cmUrl = cmProduct ? `https://www.cardmarket.com/de/Pokemon/Products?idProduct=${cmProduct}` : null, tcgUrl = tcgProduct ? `https://www.tcgplayer.com/product/${tcgProduct}` : null;
  const cmNote = i.card.language === 'ja' ? undefined : 'Cardmarket führt alle europäischen Sprachen zusammen und nennt keinen eigenen Preis je Sprache.';
  const cmBase = { condition: 'raw', currency: 'EUR', source: 'Cardmarket', date: i.own?.cardmarket?.day ?? '', url: cmUrl } as const;
  const tcgBase = { condition: 'raw', currency: 'USD', source: 'TCGplayer', date: tcgDay, url: tcgUrl, ...(isEnglishTcg && { note: 'Preis der englischen Ausgabe.' }) } as const;

  const trend = positive(cm?.trend) ? price({ ...cmBase, kind: 'durchschnitt', label: 'Trendpreis', amount: cm.trend, ...(cmNote && { note: cmNote }) }) : null;
  const market = positive(tcg?.market) ? price({ ...tcgBase, kind: 'durchschnitt', label: 'Marktpreis aus Verkäufen', amount: tcg.market }) : null;
  // Der Marktpreis der englischen Ausgabe ist kein Wert einer deutschen Karte, nur ein Vergleich
  const raw = trend ?? (isEnglishTcg ? null : market);

  const more: Price[] = [];
  if (market && market !== raw) more.push(market);
  if (positive(cm?.avg7)) more.push(price({ ...cmBase, kind: 'durchschnitt', label: 'Verkaufsschnitt 7 Tage', amount: cm.avg7 }));
  if (positive(cm?.avg30)) more.push(price({ ...cmBase, kind: 'durchschnitt', label: 'Verkaufsschnitt 30 Tage', amount: cm.avg30 }));
  if (positive(cm?.low)) more.push(price({ ...cmBase, kind: 'angebot', label: 'Günstigstes Angebot', amount: cm.low, note: 'Beliebiger Zustand, oft stark bespielt.' }));
  if (positive(tcg?.low)) more.push(price({ ...tcgBase, kind: 'angebot', label: 'Günstigstes Angebot', amount: tcg.low }));

  const lastSaleRaw: Slot = positive(cm?.avg1)
    ? { price: price({ ...cmBase, kind: 'verkauf', label: 'Verkäufe des letzten Tages', amount: cm.avg1, note: 'Tagesschnitt echter Verkäufe. Einzelne Verkäufe veröffentlicht Cardmarket nicht.' }) }
    : none(i.rawMissing ?? 'Cardmarket meldet keinen Verkauf für diese Variante.');

  const psa = readPsa10(i.graded, tcgUrl), foreign = i.card.language !== 'en' && i.card.language !== 'ja';
  const note = 'Verkäufe auf eBay und Fanatics Collect, ohne Trennung nach Druckvariante.';
  let psa10: Slot, lastSalePsa10: Slot;
  if (foreign) {
    const why = i.gradedMissing ?? 'Für diese Sprache gibt es keine Quelle mit PSA-10-Verkäufen.';
    psa10 = none(why); lastSalePsa10 = none(why);
    if (psa.value) more.push(price({ ...psa.value, label: `Zum Vergleich: PSA 10, englische Ausgabe`, note }));
    if (psa.last) more.push(price({ ...psa.last, label: `Zum Vergleich: ${psa.last.label}, englische Ausgabe`, note }));
  } else {
    const why = i.gradedMissing ?? 'Kein PSA-10-Verkauf bekannt.';
    psa10 = psa.value ? { price: price({ ...psa.value, note }) } : none(why);
    lastSalePsa10 = psa.last ? { price: price({ ...psa.last, note }) } : none(why);
  }
  const query = [i.card.language === 'ja' ? i.card.englishName || i.card.name : i.card.name, i.card.number].join(' ').trim();
  return {
    raw: raw ? { price: raw } : none(i.rawMissing ?? 'Für diese Variante liegt kein Marktpreis vor.'), psa10, lastSaleRaw, lastSalePsa10, more,
    cardmarketUrl: cmUrl, valueEur: raw?.eur ?? null, fetchedAt: i.now, stale: i.stale,
    salesSearchUrl: `https://www.ebay.de/sch/i.html?${new URLSearchParams({ _nkw: `Pokemon ${query}`, LH_Sold: '1', LH_Complete: '1' })}`,
  };
}

const CARDMARKET_LANGUAGE: Record<Language, number> = { en: 1, fr: 2, de: 3, es: 4, it: 5, ja: 7, pt: 8 };

/** Produktseite der Karte zum Inserieren, gefiltert auf ihre Sprache. Ist das Produkt unbekannt, die Suche nach dem Namen. */
export function sellPage(card: CardRef, v: Valuation | null): { url: string; exact: boolean } {
  const url = v?.cardmarketUrl ?? (v && [v.raw.price, v.lastSaleRaw.price, ...v.more].find(p => p?.source === 'Cardmarket')?.url);
  return url ? { url: `${url}&language=${CARDMARKET_LANGUAGE[card.language]}`, exact: true }
    : { url: `https://www.cardmarket.com/de/Pokemon/Products/Search?${new URLSearchParams({ searchString: card.englishName || card.name })}`, exact: false };
}

function readPsa10(g: Graded | null, url: string | null): { value: Omit<Price, 'eur'> | null; last: Omit<Price, 'eur'> | null } {
  const e = g?.data?.ebay, s = e?.salesByGrade?.['psa10'], base = { condition: 'PSA 10', currency: 'USD', source: 'PokemonPriceTracker (eBay, Fanatics)', url } as const;
  const days = Object.entries(e?.priceHistory?.['psa10'] ?? {}).filter(([d, x]) => /^\d{4}-\d\d-\d\d$/.test(d) && positive(x?.average)).sort(([a], [b]) => b.localeCompare(a));
  const date = days[0]?.[0] ?? e?.dateRangeEnd?.slice(0, 10) ?? '';
  let value: Omit<Price, 'eur'> | null = null;
  if (positive(s?.count)) {
    const recent = s.marketPrice7Day, smart = s.smartMarketPrice?.price;
    if (positive(recent)) value = { ...base, kind: 'durchschnitt', label: 'Verkaufsschnitt 7 Tage', amount: recent, date };
    else if (positive(s.medianPrice)) value = { ...base, kind: 'durchschnitt', label: `Median aus ${s.count} Verkäufen`, amount: s.medianPrice, date };
    else if (positive(smart)) value = { ...base, kind: 'durchschnitt', label: 'Marktwert laut Quelle', amount: smart, date };
  }
  const [day, sale] = days[0] ?? [];
  const last = day && sale ? { ...base, kind: 'verkauf' as const, amount: sale.average!, date: day, label: sale.count === 1 ? 'Letzter Verkauf' : `Letzter Verkaufstag, Schnitt aus ${sale.count ?? 'mehreren'} Verkäufen` } : null;
  return { value, last };
}

const BAD_KEY = 'PokemonPriceTracker hat den API-Schlüssel nicht angenommen. Bitte prüfe ihn unter Einstellungen.';

export type PriceSource = { store: Cache; catalog: Catalog; psaKey: string; fetcher?: typeof fetch };

export async function getValuation({ store, catalog, psaKey, fetcher }: PriceSource, card: CardRef, variant: string, { fresh = false, psa = false } = {}): Promise<Valuation> {
  // PSA 10 kostet den Nutzer Abfragepunkte und läuft deshalb nur auf Knopfdruck (psa)
  const english = card.language === 'en' ? card : catalog.inLanguage(card, 'en');
  const get = <T>(url: string, source: string, hours: number, headers?: Record<string, string>) =>
    getJson<T>(store, url, { maxAgeMs: hours * HOUR, source, ...(headers && { headers }), ...(fetcher && { fetcher }) });
  const prices = (set: string) => get<SetPrices>(`https://prices.cardcorpus.com/${set}.json`, 'Die Preisquelle', fresh ? 0.25 : 6);
  const products = (set: string) => get<Products>(`https://pokemon.cardcorpus.com/v1/marketplaces/${set}.json`, 'Die Kartendatenbank', 24 * 7);
  const [own, ownProducts, en, enProducts, rates] = await Promise.all([
    prices(card.set), products(card.set).catch(() => null),
    english && english !== card ? prices(english.set).catch(() => null) : null, english && english !== card ? products(english.set).catch(() => null) : null,
    get<{ rates: Record<string, number> }>('https://prices.cardcorpus.com/rates.json', 'Die Kursquelle', 12).catch(() => null),
  ]);

  const product = ownProducts?.data?.cards[card.id]?.variants?.[variant]?.tcgplayer?.product
    ?? (english && (english === card ? ownProducts : enProducts)?.data?.cards[english.id]?.variants?.[variant]?.tcgplayer?.product);
  let graded: Graded | null = null, gradedMissing: string | undefined, psaAt: string | undefined;
  if (!psa) gradedMissing = card.language === 'en' || card.language === 'ja' ? 'Noch nicht abgefragt.' : undefined;
  else if (!psaKey) gradedMissing = 'Dafür fehlt noch dein eigener, kostenloser API-Schlüssel von PokemonPriceTracker. Wie du ihn bekommst, steht unter Einstellungen.';
  // Solche Zeichen lässt der Browser in der Anfrage nicht zu, die Meldung wäre sonst fälschlich „nicht erreichbar“
  else if (!/^[\x21-\x7e]+$/.test(psaKey)) gradedMissing = BAD_KEY;
  else if (!product) gradedMissing = 'Für diese Variante ist keine Zuordnung zu PSA-10-Verkäufen bekannt.';
  else {
    try {
      const q = new URLSearchParams({ tcgPlayerId: String(product), includeEbay: 'true', limit: '1', ...(card.language === 'ja' && { language: 'japanese' }) });
      const r = await get<Graded>(`https://www.pokemonpricetracker.com/api/v2/cards?${q}`, 'PokemonPriceTracker', fresh ? 1 : 24, { authorization: `Bearer ${psaKey}` });
      graded = r.data; psaAt = r.at;
    } catch (e) { gradedMissing = e instanceof AppError ? e.code === 'schluessel' ? BAD_KEY : e.message : 'PSA-10-Preise sind gerade nicht abrufbar.'; }
  }
  return { ...valuate({
    card, variant, usdPerEur: rates?.data?.rates['USD'] ?? null, now: own.at, stale: own.stale,
    own: own.data, ownProducts: ownProducts?.data ?? null, en: (english === card ? own : en)?.data ?? null, enProducts: (english === card ? ownProducts : enProducts)?.data ?? null,
    graded, ...(english && { english }), ...(gradedMissing && { gradedMissing }),
  }), ...(psaAt && { psaAt }) };
}

/** Neue Preise ohne PSA-Abfrage: Die schon bezahlten PSA-10-Werte bleiben mit ihrem Datum erhalten. */
export const keepPsa = (fresh: Valuation, old?: Valuation | null): Valuation => fresh.psaAt || !old?.psaAt ? fresh
  : { ...fresh, psa10: old.psa10, lastSalePsa10: old.lastSalePsa10, psaAt: old.psaAt, more: [...fresh.more, ...old.more.filter(p => p.condition === 'PSA 10')] };
