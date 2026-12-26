import { de, fill, type Texts } from './de.ts';
import { en } from './en.ts';
import { es } from './es.ts';
import { fr } from './fr.ts';
import { ja } from './ja.ts';
import { RARITY } from './rarity.ts';

export const UI = { de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français', ja: '日本語' } as const;
export type Ui = keyof typeof UI;
/** Android zeichnet diese Zeichen als Flaggen, Windows zeigt nur die Buchstaben. */
export const FLAG: Record<Ui, string> = { de: '🇩🇪', en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', ja: '🇯🇵' };
export const ALL: Record<Ui, Texts> = { de, en, es, fr, ja };
const LOCALE: Record<Ui, string> = { de: 'de-DE', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', ja: 'ja-JP' };

let ui: Ui = 'de';
export const isUi = (s: unknown): s is Ui => typeof s === 'string' && Object.hasOwn(UI, s);
export const setUi = (l: Ui) => { ui = l; };
export const getUi = () => ui;
export const locale = () => LOCALE[ui];

/** Text der gewählten Sprache. */
export const t = (key: keyof Texts, values?: Record<string, string | number>) => fill(ALL[ui][key], values);

const exact = new Map<string, keyof Texts>(), patterns: { key: keyof Texts; names: string[]; re: RegExp }[] = [];
for (const [key, text] of Object.entries(de) as [keyof Texts, string][]) {
  if (!text.includes('{')) { if (!exact.has(text)) exact.set(text, key); continue; }
  const names = [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]!);
  patterns.push({ key, names, re: new RegExp(`^${text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '(.+?)')}$`, 's') });
}
patterns.sort((a, b) => de[b.key].length - de[a.key].length); // das genaueste Muster zuerst

/** Übersetzt einen deutschen Text aus Kern oder Sammlung. Unbekanntes, etwa ein Setname, bleibt wie es ist. */
export function say(text: string): string {
  if (ui === 'de') return text;
  if (text.includes('\n')) return text.split('\n').map(say).join('\n'); // eigenständige Meldungen, jede kann mehrere Sätze haben
  const key = exact.get(text);
  if (key) return t(key);
  for (const p of patterns) { const m = p.re.exec(text); if (m) return t(p.key, Object.fromEntries(p.names.map((n, i) => [n, say(m[i + 1]!)]))); }
  // Zusammengesetzt: mehrere Sätze, „Holo, 1. Edition“ oder „Holo (Zusatz)“
  for (const [split, glue] of [[/(?<=[^\d][.!?]) (?=\p{Lu})/u, ' '], [/, /, ', ']] as const) { const parts = text.split(split); if (parts.length > 1) return parts.map(say).join(glue); }
  const extra = /^(.+) (\(.+\))$/s.exec(text);
  return extra ? `${say(extra[1]!)} ${extra[2]}` : text;
}
export const rarity = (source: string) => RARITY[ui]?.[source] ?? source;
/** Name einer Kartensprache, z. B. „Japanisch“. */
export const languageName = (l: string) => { const n = new Intl.DisplayNames(locale(), { type: 'language' }).of(l) ?? l; return n[0]!.toLocaleUpperCase(locale()) + n.slice(1); };
/** Cardmarket und eBay in der gewählten Sprache; gespeicherte Links zeigen auf die deutschen Seiten. */
export const localUrl = (url: string) => url.replace('www.cardmarket.com/de/', `www.cardmarket.com/${ui === 'ja' ? 'en' : ui}/`).replace('www.ebay.de/', `www.ebay.${{ de: 'de', en: 'com', es: 'es', fr: 'fr', ja: 'com' }[ui]}/`);
