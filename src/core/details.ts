import type { Catalog } from './catalog.ts';
import { AppError, getJson, type Cache } from './remote.ts';
import type { CardDetails, CardRef, Edition, SetInfo, Variant } from './types.ts';

const FINISH: Record<string, string> = {
  non_holo: 'Normal', holo: 'Holo', reverse_holo: 'Reverse Holo', poke_ball: 'Pokéball-Muster', master_ball: 'Meisterball-Muster', cosmos_holo: 'Cosmos Holo',
  energy_symbol: 'Energiesymbol-Muster', mirror_holo: 'Mirror Holo', cracked_ice_holo: 'Cracked Ice Holo', confetti_holo: 'Konfetti-Holo', glossy: 'Glänzend',
};
const EDITION: Record<string, string> = { first_edition: '1. Edition', shadowless: 'Shadowless', unlimited: 'Unlimited', no_rarity: 'ohne Seltenheitssymbol', '4th_print': '4. Druck (1999–2000)' };
const HINT: Record<string, string> = {
  non_holo: 'Nichts an der Karte glänzt.', holo: 'Das Bild glänzt, der Rest nicht.', reverse_holo: 'Alles außer dem Bild glänzt.',
  poke_ball: 'Glanz mit eingearbeiteten Pokébällen.', master_ball: 'Glanz mit eingearbeiteten Meisterbällen.', cosmos_holo: 'Glanz mit Kreisen und Punkten wie ein Sternenhimmel.',
};
const EDITION_HINT: Record<string, string> = {
  first_edition: 'Kleiner Stempel „Edition 1“ neben dem Bild.', shadowless: 'Kein Schatten rechts neben dem Bild, kein Editionsstempel.',
  unlimited: 'Kein Editionsstempel.', '4th_print': 'Copyright-Zeile endet mit „1999–2000“.', no_rarity: 'Unten rechts fehlt das Seltenheitssymbol.',
};
type RawVariant = { id: string; name: string; role: string; finish?: string; edition?: string; stamp?: unknown };

export function toVariants(raw: RawVariant[]): Variant[] {
  const editions = new Set(raw.filter(v => v.role === 'standard' || v.role === 'print_run').map(v => v.edition)).size > 1;
  const list = raw.filter(v => v.role !== 'test').map(v => {
    const main = ['standard', 'print_run', 'parallel'].includes(v.role), finish = v.finish ? FINISH[v.finish] : undefined;
    const edition = editions && v.edition ? EDITION[v.edition] : undefined;
    const label = main && finish ? [finish, edition].filter(Boolean).join(', ') : v.name;
    return { id: v.id, role: v.role, main, label, hint: main ? [HINT[v.finish ?? ''], editions && EDITION_HINT[v.edition ?? '']].filter(Boolean).join(' ') : 'Sonderausgabe' };
  });
  // Gleich benannte Varianten bleiben unterscheidbar
  return list.map(v => list.filter(o => o.label === v.label).length > 1 ? { ...v, label: `${v.label} (${raw.find(r => r.id === v.id)!.name})` } : v);
}

const ORIGIN: Record<string, string> = { promo: 'Promokarte', deck: 'Karte aus einem Themendeck oder Trainer Kit', prize: 'Preiskarte', tie_in: 'Karte aus einer Partneraktion', box: 'Karte aus einer Box oder Kollektion', energy: 'Energiekarte ohne eigenes Set' };

/** Aus welchem Booster und Display stammt die Karte? Nur was sich aus Set und Variante sicher ableiten lässt. */
export function toEdition(set: SetInfo | undefined, language: string, variant?: Variant): Edition {
  const unclear = (note: string): Edition => ({ booster: null, display: null, clear: false, note });
  if (!set) return unclear('Das Set ist unbekannt.');
  if (variant && !variant.main) return unclear('Sonderausgabe: Sie lag nicht in normalen Boostern, die genaue Herkunft ist nicht eindeutig.');
  if (set.type === 'expansion') return {
    booster: `Booster „${set.name}“`, display: `Display „${set.name}“`, clear: true,
    note: 'Welches Boostermotiv die Karte enthielt, lässt sich nicht erkennen. Manche Karten lagen auch in Themendecks dieses Sets.',
  };
  if (set.type === 'special_expansion') return {
    booster: `Booster „${set.name}“`, display: null, clear: false,
    note: language === 'ja' ? 'Spezialset: Ob es ein eigenes Display gab, ist nicht eindeutig.' : 'Spezialset: Die Booster gab es meist nur in Kollektionen und Boxen, ein reguläres Display ist nicht zuzuordnen.',
  };
  return unclear(`${ORIGIN[set.type] ?? 'Sonderkarte'}: keinem Booster oder Display eindeutig zuzuordnen.`);
}

export async function getDetails(store: Cache, catalog: Catalog, card: CardRef, fetcher?: typeof fetch): Promise<CardDetails> {
  const load = async (c: CardRef) => (await getJson<{ cards: { id: string; variants: RawVariant[] }[] }>(store, `https://pokemon.cardcorpus.com/v1/sets/${c.set}.json`,
    { maxAgeMs: 7 * 24 * 3600_000, source: 'Die Kartendatenbank', ...(fetcher && { fetcher }) })).data?.cards.find(x => x.id === c.id)?.variants;
  const raw = await load(card);
  if (!raw?.length) throw new AppError(404, 'karte', 'Zu dieser Karte gibt es keine Variantendaten.');
  const variants = toVariants(raw), set = catalog.sets[card.set];
  return { card, variants, edition: toEdition(set, card.language), languages: catalog.languages(card), setDate: set?.date ?? null };
}
