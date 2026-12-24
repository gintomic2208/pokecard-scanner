import { numberKey, squash, type Catalog } from './catalog.ts';
import { refineQuad } from './centering.ts';
import { warp, type Image, type Quad } from './image.ts';
import { cardImage, embed, type Runtime } from './models.ts';
import { detectLanguage, findLines, JAPANESE, LATIN, kanaShare, readLines, type Line } from './ocr.ts';
import { LANGUAGES, type Candidate, type CardRef, type Recognition } from './types.ts';

export const CARD_W = 1000, CARD_H = 1397; // 63 x 88 mm

const clean = (s: string) => s.toUpperCase().replace(/[|\\]/g, '/').replace(/(?<=[\d/])[OQ]|[OQ](?=\d*\/)/g, '0').replace(/(?<=\d)[IL](?=[\d/])/g, '1');

/** Wie gut passt die gedruckte Nummer der Karte zum gelesenen Text? 0 bis 1. */
export function numberEvidence(printed: string, texts: string[]): number {
  if (!printed) return 0;
  const key = numberKey(printed), hasTotal = key.includes('/');
  let best = 0;
  for (const text of texts) {
    const t = clean(text);
    const tokens = [...t.matchAll(/([A-Z]{0,5}\s?\d{1,3}[A-Z]?)\s*\/\s*([A-Z]{0,3}\d{1,3})/g)].map(m => numberKey(`${m[1]}/${m[2]}`));
    if (hasTotal) {
      const [n, total] = key.split('/') as [string, string];
      for (const k of tokens) {
        if (k === key) return 1;
        const [a, b] = k.split('/') as [string, string];
        // Buchstaben oder Ziffern vor der Nummer gehören oft zu Setzeichen, die mitgelesen wurden
        if (b === total && a.replace(/^[A-Z]+/, '') === n) best = Math.max(best, 0.9);
        else if (b === total && a.length === n.length && a.length > 1 && differ(a, n) === 1) best = Math.max(best, 0.4);
        else if (a === n && b.length === total.length && differ(b, total) === 1) best = Math.max(best, 0.6);
      }
      // Der Schrägstrich wird gern als 7 oder 1 gelesen: 1997165 = 199/165
      if (/^\d+$/.test(n) && /^\d+$/.test(total) && new RegExp(`(?<!\\d)0*${n}[71]0*${total}(?!\\d)`).test(t) && total.length === 3) best = Math.max(best, 0.8);
    } else {
      const flat = t.replace(/\s+/g, '');
      if (/[A-Z]/.test(key) && flat.replace(/(?<=[A-Z])0+(?=\d)/g, '').includes(key)) return 1;
      if (/^\d+$/.test(key) && new RegExp(`(?<![\\d/])0*${key}(?![\\d/])`).test(t)) best = Math.max(best, 0.2);
    }
  }
  return best;
}
const differ = (a: string, b: string) => [...a].reduce((n, c, i) => n + (c === b[i] ? 0 : 1), 0);

export type Evidence = { similarity: number; number: number; name: number; code: number };
export type Ranked = Evidence & { card: CardRef; score: number };

/** Weltmeisterschaftsdecks sind Nachdrucke mit gleicher Nummer, aber anderer Rückseite: nur nehmen, wenn nichts anderes passt. */
const unusual = (c: CardRef) => /world-championships|first-partner-pack|jumbo/.test(c.set) ? 0.12 : 0;

export function score(card: CardRef, e: Evidence): Ranked {
  return { card, ...e, score: e.similarity + 0.35 * e.number + 0.2 * e.name + 0.12 * e.code - unusual(card) };
}

/** Reihenfolge und Sicherheit. „Sicher“ verlangt mehrere übereinstimmende Belege und klaren Abstand zum nächsten Treffer. */
export function rank(list: Ranked[]): { ranked: Ranked[]; sure: boolean } {
  const ranked = list.toSorted((a, b) => b.score - a.score), [a, b] = ranked;
  if (!a) return { ranked, sure: false };
  const gap = a.score - (b?.score ?? 0);
  // Gleicher Name und gleiche Nummer in zwei Sets: Dann entscheidet nur das Bild, und das muss deutlich sein
  if (b && a.name === 1 && b.name === 1 && a.number >= 0.9 && b.number >= 0.9 && gap < 0.3) return { ranked, sure: false };
  return { ranked, sure: !unusual(a.card) && gap >= 0.1 && (a.number >= 0.9 && a.name === 1 && a.similarity > 0.25 || a.number >= 0.9 && a.similarity > 0.55 || a.name === 1 && a.similarity > 0.6 && gap >= 0.2) };
}

const turn = (q: Quad) => [q[2], q[3], q[0], q[1]] as Quad;
const UPPER = 0.17, LOWER = 0.84;
const letters = (l: Line[]) => l.reduce((n, x) => n + (x.score > 0.8 ? x.text.replace(/[^\p{L}]/gu, '').length : 0), 0);
const middle = (b: Line['box']) => (b[1] + b[3]) / 2 / CARD_H;

export async function recognize(rt: Runtime, catalog: Catalog, img: Image, quad: Quad): Promise<Recognition & { upright: Quad }> {
  // Die Kartenerkennung liefert die Ecken der aufrechten Karte; nur „auf dem Kopf“ wird zur Sicherheit mitgeprüft
  const compare = async (q: Quad) => { const s = catalog.similarities((await embed(rt, [cardImage(img, q)]))[0]!); return { s, top: s.reduce((m, x) => Math.max(m, x), 0) }; };
  const readCard = async (q: Quad) => {
    const upright = refineQuad(img, q), card = warp(img, upright, CARD_W, CARD_H), boxes = await findLines(rt, card);
    const outer = boxes.filter(b => middle(b) < UPPER || middle(b) >= LOWER), text = boxes.filter(b => !outer.includes(b)).sort((a, b) => b[2] - b[0] - a[2] + a[0]);
    const lines = await readLines(rt, card, LATIN, outer);
    // Der Kartentext dient nur der Sprache: lange Zeilen zuerst, bis sie feststeht. Das Lesen ist der langsamste Schritt
    for (let i = 0; i < text.length && !(letters(lines) >= 60 && detectLanguage(lines.map(l => l.text).join(' '))?.sure); i += 3) lines.push(...await readLines(rt, card, LATIN, text.slice(i, i + 3)));
    return { upright, card, lines, outer, text };
  };
  let [view, seen] = await Promise.all([readCard(quad), compare(quad)]);
  // Ähnlichkeit allein täuscht hier (umgedrehte Karten ähneln einigen Sonderkarten), deshalb entscheidet lesbarer Text
  if (letters(view.lines) < 60) {
    const turned = await compare(turn(quad));
    if (turned.top > seen.top) { const other = await readCard(turn(quad)); if (letters(other.lines) > letters(view.lines) * 1.5) { view = other; seen = turned; } }
  }
  const similar = seen.s, { upright, card, lines } = view;
  const part = (l: Line, from: number, to: number) => middle(l.box) >= from && middle(l.box) < to;
  const head = lines.filter(l => part(l, 0, UPPER)).map(l => l.text);
  let foot = lines.filter(l => part(l, LOWER, 1)).map(l => l.text);
  const zoom = async () => {
    const w = 1600, h = Math.round(w * 88 / 63), big = warp(img, upright, w, h), y = Math.floor(h * 0.9);
    return (await readLines(rt, { data: big.data.subarray(y * w * 3), width: w, height: h - y })).map(l => l.text);
  };
  if (!numberTokens(foot).size) foot = [...foot, ...await zoom()];

  const near = catalog.nearest(similar, 60);
  const read = detectLanguage(lines.map(l => l.text).join(' ')), maybeJapanese = !read || near[0]?.language === 'ja' && !read.sure;
  let japanese = 0;
  if (maybeJapanese) {
    const kana = await readLines(rt, card, JAPANESE, [...view.outer, ...view.text.slice(0, 4)]);
    japanese = kanaShare(kana.map(l => l.text).join(''));
    if (japanese > 0.2) { head.push(...kana.filter(l => part(l, 0, UPPER)).map(l => l.text)); foot.push(...kana.filter(l => part(l, LOWER, 1)).map(l => l.text)); }
  }

  const names = catalog.namesIn(head.join(' '));
  const pool = new Map(near.map(c => [c.key, c]));
  for (const token of numberTokens(foot)) for (const c of catalog.withNumber(token)) if (names.has(squash(c.name)) || names.has(squash(c.englishName))) { const b = catalog.base(c); pool.set(b.key, b); }

  const evidence = [...pool.values()].map(c => score(c, {
    similarity: catalog.similarityOf(c, similar), number: numberEvidence(c.number, foot), name: nameEvidence(catalog, c, names), code: codeEvidence(catalog, c, foot),
  })).filter(r => japanese > 0.35 ? r.card.language === 'ja' : japanese > 0.1 || !read?.sure || r.card.language !== 'ja');
  // Gibt es das Set in der gelesenen Sprache nicht (z. B. rein englische Themendecks), ist es ein Nachdruck und nicht diese Karte
  for (const r of evidence) if (read?.sure && japanese <= 0.35 && !catalog.inLanguage(r.card, read.language)) r.score -= 0.3;
  const { ranked, sure } = rank(evidence), best = ranked[0];

  const language = !best ? null : japanese > 0.35 ? { value: 'ja' as const, sure: true }
    : read ? { value: read.language, sure: read.sure } : best.card.language === 'ja' ? { value: 'ja' as const, sure: false } : null;
  const candidates: Candidate[] = ranked.filter(r => r.score > best!.score - 0.45).slice(0, 8).map(r => ({
    card: (language && catalog.inLanguage(r.card, language.value)) ?? r.card, similarity: r.similarity, numberMatch: r.number, nameMatch: r.name,
  }));
  // Unter dieser Schwelle ist es vermutlich gar keine (bekannte) Pokémon-Karte
  const known = !!best && (best.similarity > 0.2 || best.number >= 0.9);
  return { candidates: known ? candidates : [], cardSure: known && sure, language, sure: known && sure && !!language?.sure && candidates[0]!.card.language === language.value, upright };
}

/** Alles, was wie eine Kartennummer aussieht, in vereinheitlichter Form. */
export function numberTokens(texts: string[]): Set<string> {
  const out = new Set<string>();
  for (const text of texts) {
    for (const m of clean(text).matchAll(/([A-Z]{0,5}\d{1,3}[A-Z]?)\s*\/\s*([A-Z]{0,3}\d{1,3})/g)) { out.add(numberKey(`${m[1]}/${m[2]}`)); out.add(numberKey(`${m[1]!.replace(/^[A-Z]+/, '')}/${m[2]}`)); }
    for (const m of clean(text).matchAll(/\b(SWSH|SM|XY|BW|DP|HGSS)\s?(\d{1,3})\b/g)) out.add(numberKey(m[1]! + m[2]!));
  }
  return out;
}

function nameEvidence(catalog: Catalog, card: CardRef, names: Set<string>): number {
  let best = 0;
  for (const l of LANGUAGES) {
    const c = catalog.inLanguage(card, l), n = c && squash(c.name);
    if (!n || !names.has(n)) continue;
    // „Glurak“ steckt auch in „Glurak ex“: Der längere gelesene Name zählt mehr
    best = Math.max(best, [...names].some(o => o.length > n.length && o.includes(n)) ? 0.4 : 1);
  }
  return best;
}

function codeEvidence(catalog: Catalog, card: CardRef, foot: string[]): number {
  const code = catalog.sets[card.set]?.code?.split(' ')[0]?.toUpperCase();
  return code && code.length >= 3 && foot.some(t => t.toUpperCase().replace(/[^A-Z0-9]/g, '').startsWith(code)) ? 1 : 0;
}
