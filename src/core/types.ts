// Gemeinsame Typen von Erkennung, Preisen und Oberfläche.
export const LANGUAGES = ['de', 'en', 'ja', 'fr', 'it', 'es', 'pt'] as const;
export type Language = typeof LANGUAGES[number];

export type SetInfo = { name: string; englishName?: string; type: string; total?: number; date?: string; code?: string; era?: string };
export type CardRef = {
  key: string; set: string; id: string; name: string; englishName: string; number: string; rarity: string; picture: string;
  language: Language; setName: string;
};

export type Candidate = { card: CardRef; similarity: number; numberMatch: number; nameMatch: number };
export type Recognition = {
  candidates: Candidate[];
  /** Karte und Sprache sind eindeutig. */
  sure: boolean;
  cardSure: boolean;
  language: { value: Language; sure: boolean } | null;
};

export type Variant = { id: string; label: string; hint: string; role: string; main: boolean };
export type Edition = { booster: string | null; display: string | null; clear: boolean; note: string };
export type CardDetails = { card: CardRef; variants: Variant[]; edition: Edition; languages: Language[]; setDate: string | null };

/** angebot = Preisforderung, durchschnitt = Marktwert über viele Verkäufe, verkauf = tatsächlich bezahlt. */
export type PriceKind = 'angebot' | 'durchschnitt' | 'verkauf';
export type Price = {
  kind: PriceKind; condition: 'raw' | 'PSA 10'; label: string; amount: number; currency: 'EUR' | 'USD'; eur: number | null;
  source: string; date: string; url: string | null; note?: string;
};
export type Slot = { price: Price | null; missing?: string };
export type Valuation = {
  raw: Slot; psa10: Slot; lastSaleRaw: Slot; lastSalePsa10: Slot;
  /** Weitere Preise zum Vergleich, z. B. Angebote oder die englische Ausgabe. */
  more: Price[];
  /** Wann PSA 10 abgefragt wurde; fehlt, solange der Nutzer das nicht angestoßen hat. */
  psaAt?: string;
  valueEur: number | null; fetchedAt: string; stale: boolean; salesSearchUrl: string;
  /** Produktseite auf Cardmarket; fehlt bei Karten, die vor Version 2.4 gespeichert wurden. */
  cardmarketUrl?: string | null;
};

/** Abstände als Anteil der Kartenbreite bzw. -höhe im entzerrten Bild. */
export type Lines = { outer: { left: number; right: number; top: number; bottom: number }; inner: { left: number; right: number; top: number; bottom: number } };
export type Centering = { lines: Lines; frame: 'gefunden' | 'unklar'; manual: boolean };

export type Issue = { code: 'keine-karte' | 'unscharf' | 'spiegelung' | 'schraeg' | 'angeschnitten' | 'zu-klein' | 'mehrere'; severity: 'stop' | 'warnung'; text: string };
export type Analysis = { quads: [number, number][][]; selected: number; issues: Issue[]; recognition: Recognition | null; centering: Centering | null };
/** `photo` ist die Aufnahme, `card` die daraus ausgeschnittene, entzerrte Karte (mit Rand für die Messlinien). */
export type ScanResult = Analysis & { photo: Blob; card: Blob | null; thumb: Blob | null; width: number; height: number };

export type Entry = {
  id: string; createdAt: string; card: CardRef; variant: Variant; edition: Edition; setDate: string | null;
  valuation: Valuation | null; centering: Centering | null;
};
