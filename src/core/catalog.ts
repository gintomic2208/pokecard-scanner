import { DIM } from './models.ts';
import { LANGUAGES, type CardRef, type Language, type SetInfo } from './types.ts';

/** Faktor, mit dem die Fingerabdrücke als int8 abgelegt sind. */
export const SCALE = 508;
const CATALOGS: Record<string, Language> = { english: 'en', german: 'de', french: 'fr', italian: 'it', spanish: 'es', portuguese: 'pt', japanese: 'ja' };
const CATALOG_OF = Object.fromEntries(Object.entries(CATALOGS).map(([c, l]) => [l, c])) as Record<Language, string>;
export const languageOf = (set: string) => CATALOGS[set.split('/')[0]!]!;

export const fold = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f\u3099\u309a]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export class Catalog {
  readonly cards: CardRef[];
  readonly sets: Record<string, SetInfo>;
  readonly built: string;
  private byKey = new Map<string, CardRef>();
  private byPicture = new Map<string, CardRef[]>();
  private haystack: string[] = [];
  private pictures: string[] = [];
  private vectors = new Int8Array(0);
  private mean = new Float32Array(DIM);
  private meanDot = new Float32Array();
  private norm = new Float32Array();
  private rowOf = new Map<string, number>();
  private byNumber = new Map<string, CardRef[]>();
  private names = new Map<string, CardRef[]>();
  private translated = new Map<Language, Map<string, string>>();

  constructor(data: { built: string; sets: Record<string, SetInfo>; rows: string[][] }) {
    this.built = data.built;
    this.sets = data.sets;
    this.cards = data.rows.map(([set, id, name, englishName, number, rarity, picture]) => ({
      key: `${set}/${id}`, set: set!, id: id!, name: name!, englishName: englishName!, number: number!, rarity: rarity!, picture: picture!,
      language: languageOf(set!), setName: data.sets[set!]?.name ?? set!,
    }));
    for (const c of this.cards) {
      this.byKey.set(c.key, c);
      if (c.picture) push(this.byPicture, c.picture, c);
      const n = numberKey(c.number), name = squash(c.name);
      if (n) push(this.byNumber, n, c);
      if (name.length > 1) push(this.names, name, c);
      this.haystack.push(` ${fold(`${c.name} ${c.englishName} ${c.setName} ${this.sets[c.set]?.englishName ?? ''} ${this.sets[c.set]?.code ?? ''}`)} `);
    }
  }

  /** Fingerabdrücke der Katalogbilder. Der Mittelwert aller Karten wird abgezogen: Übrig bleibt, was eine Karte von anderen unterscheidet. */
  setVectors(pictures: string[], vectors: Int8Array<ArrayBuffer>) {
    const n = pictures.length;
    if (vectors.length !== n * DIM) throw new Error('Der Kartenindex ist unvollständig.');
    this.pictures = pictures; this.vectors = vectors;
    this.rowOf = new Map(pictures.map((p, i) => [p, i]));
    const mean = new Float64Array(DIM);
    for (let i = 0, o = 0; i < n; i++) for (let d = 0; d < DIM; d++, o++) mean[d]! += vectors[o]! / SCALE / n;
    this.mean = Float32Array.from(mean);
    this.meanDot = new Float32Array(n); this.norm = new Float32Array(n);
    for (let i = 0, o = 0; i < n; i++) {
      let md = 0, q = 0;
      for (let d = 0; d < DIM; d++, o++) { const v = vectors[o]! / SCALE; md += v * mean[d]!; q += (v - mean[d]!) ** 2; }
      this.meanDot[i] = md; this.norm[i] = Math.sqrt(q);
    }
  }

  get(key: string) { return this.byKey.get(key); }

  /** Dieselbe Karte in einer anderen Sprache; europäische Ausgaben teilen sich Set-Kennung und Nummer. */
  inLanguage(card: CardRef, language: Language): CardRef | undefined {
    if (card.language === language) return card;
    if (card.language === 'ja' || language === 'ja') return undefined;
    return this.byKey.get(`${CATALOG_OF[language]}/${card.set.split('/')[1]}/${card.id}`);
  }
  /** Offizieller Name von Karte und Set in einer anderen Sprache; leer, wenn nichts bekannt ist oder dasselbe auf der Karte steht. */
  localName(card: CardRef, language: Language): string {
    const same = this.inLanguage(card, language), english = plain(card.language === 'en' ? card.name : card.englishName);
    if (!this.translated.has(language)) {
      const m = new Map<string, string>();
      for (const c of this.cards) if (c.language === language && c.englishName && !m.has(plain(c.englishName))) m.set(plain(c.englishName), plain(c.name));
      this.translated.set(language, m);
    }
    const name = same?.name ?? (language === 'en' ? english : this.translated.get(language)!.get(english)), set = same?.setName ?? this.sets[card.set]?.englishName;
    return [name !== card.name && name, set !== card.setName && set].filter(Boolean).join(' · ');
  }
  languages(card: CardRef): Language[] { return LANGUAGES.filter(l => this.inLanguage(card, l)); }

  /** Ähnlichkeit (-1 bis 1) zu jedem Katalogbild. */
  similarities(query: Float32Array): Float32Array {
    const { vectors: v, mean } = this, n = this.pictures.length, out = new Float32Array(n), q = query.map((x, d) => x - mean[d]!);
    const len = Math.hypot(...q), qm = q.reduce((s, x, d) => s + x * mean[d]!, 0);
    for (let i = 0, o = 0; i < n; i++) {
      let s = 0;
      for (let d = 0; d < DIM; d += 4, o += 4) s += q[d]! * v[o]! + q[d + 1]! * v[o + 1]! + q[d + 2]! * v[o + 2]! + q[d + 3]! * v[o + 3]!;
      out[i] = (s / SCALE - qm) / (len * this.norm[i]!);
    }
    return out;
  }
  nearest(similarities: Float32Array, count: number): CardRef[] {
    const order = Array.from(similarities.keys()).filter(i => similarities[i]! > 0.1).sort((a, b) => similarities[b]! - similarities[a]!).slice(0, count);
    return order.flatMap(i => this.byPicture.get(this.pictures[i]!) ?? []).filter(isBase);
  }
  similarityOf(card: CardRef, similarities: Float32Array): number { const row = this.rowOf.get(card.picture); return row === undefined ? 0 : similarities[row]!; }

  /** Grundform (englisch oder japanisch), in der das Bild im Index steht. */
  base(card: CardRef): CardRef { return isBase(card) ? card : this.inLanguage(card, 'en') ?? card; }
  withNumber(key: string): CardRef[] { return this.byNumber.get(key) ?? []; }
  /** Alle Kartennamen, die im Text vorkommen, ohne Rücksicht auf Leerzeichen und Akzente. */
  namesIn(text: string): Set<string> {
    const t = squash(text), found = new Set<string>();
    for (const name of this.names.keys()) if (name.length > (/[a-z]/.test(name) ? 2 : 1) && t.includes(name)) found.add(name);
    return found;
  }

  /** Manuelle Suche nach Name, Set, Nummer in beliebiger Reihenfolge, z. B. „Glurak 125/197“ oder „Pikachu 151“. */
  search(text: string, language?: Language, limit = 40): CardRef[] {
    const numbers = [...text.matchAll(/([a-z]{0,5}\d{1,3}[a-z]?)\s*\/\s*([a-z]{0,3}\d{1,3})/gi)].map(m => numberKey(`${m[1]}/${m[2]}`));
    const words = fold(text.replace(/[a-z]{0,5}\d{1,3}[a-z]?\s*\/\s*[a-z]{0,3}\d{1,3}/gi, ' ')).split(' ').filter(Boolean);
    if (!words.length && !numbers.length) return [];
    const found: { card: CardRef; score: number }[] = [];
    this.cards.forEach((card, i) => {
      if (language && card.language !== language) return;
      const key = numberKey(card.number);
      if (numbers.some(n => n !== key)) return;
      let score = 0;
      for (const w of words) {
        if (this.haystack[i]!.includes(` ${w} `)) score += 2;
        else if (this.haystack[i]!.includes(` ${w}`)) score += 1;
        else if (/\d/.test(w) && numberKey(w) === key.split('/')[0]) score += 2;
        else return;
      }
      if (words.length && fold(card.name).startsWith(words[0]!)) score += 1;
      found.push({ card, score });
    });
    return found.sort((a, b) => b.score - a.score || (this.sets[b.card.set]?.date ?? '').localeCompare(this.sets[a.card.set]?.date ?? '')).slice(0, limit).map(f => f.card);
  }
}

/** „004/102“, „4 / 102“ und „4/102“ werden gleich. */
export const numberKey = (s: string) => s.toUpperCase().replace(/\s+/g, '').replace(/(^|\/|[A-Z])0+(?=\d)/g, '$1');

export const squash = (s: string) => fold(s).replace(/ /g, '');
/** Ohne Zusätze der Datenquelle: „Bulbasaur (Snap)“ wird „Bulbasaur“. */
const plain = (name: string) => name.replace(/ \([^)]*\)$/, '');
const isBase = (c: CardRef) => c.language === 'en' || c.language === 'ja';
const push = <K, V>(m: Map<K, V[]>, k: K, v: V) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
