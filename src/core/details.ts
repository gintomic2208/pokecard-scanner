import { de, fill } from '../lang/de.ts';
import type { Catalog } from './catalog.ts';
import { AppError, getJson, type Cache } from './remote.ts';
import type { CardDetails, CardRef, Edition, SetInfo, Variant } from './types.ts';

const FINISH: Record<string, string> = {
  non_holo: de.finish_non_holo, holo: de.finish_holo, reverse_holo: de.finish_reverse_holo, poke_ball: de.finish_poke_ball, master_ball: de.finish_master_ball, cosmos_holo: de.finish_cosmos_holo,
  energy_symbol: de.finish_energy_symbol, mirror_holo: de.finish_mirror_holo, cracked_ice_holo: de.finish_cracked_ice_holo, confetti_holo: de.finish_confetti_holo, glossy: de.finish_glossy,
};
const EDITION: Record<string, string> = { first_edition: de.edition_first_edition, shadowless: de.edition_shadowless, unlimited: de.edition_unlimited, no_rarity: de.edition_no_rarity, '4th_print': de.edition_4th_print };
const HINT: Record<string, string> = {
  non_holo: de.hint_non_holo, holo: de.hint_holo, reverse_holo: de.hint_reverse_holo,
  poke_ball: de.hint_poke_ball, master_ball: de.hint_master_ball, cosmos_holo: de.hint_cosmos_holo,
};
const EDITION_HINT: Record<string, string> = {
  first_edition: de.hint_first_edition, shadowless: de.hint_shadowless,
  unlimited: de.hint_unlimited, '4th_print': de.hint_4th_print, no_rarity: de.hint_no_rarity,
};
type RawVariant = { id: string; name: string; role: string; finish?: string; edition?: string; stamp?: unknown };

export function toVariants(raw: RawVariant[]): Variant[] {
  const editions = new Set(raw.filter(v => v.role === 'standard' || v.role === 'print_run').map(v => v.edition)).size > 1;
  const list = raw.filter(v => v.role !== 'test').map(v => {
    const main = ['standard', 'print_run', 'parallel'].includes(v.role), finish = v.finish ? FINISH[v.finish] : undefined;
    const edition = editions && v.edition ? EDITION[v.edition] : undefined;
    const label = main && finish ? [finish, edition].filter(Boolean).join(', ') : v.name;
    return { id: v.id, role: v.role, main, label, hint: main ? [HINT[v.finish ?? ''], editions && EDITION_HINT[v.edition ?? '']].filter(Boolean).join(' ') : de.special_edition };
  });
  // Gleich benannte Varianten bleiben unterscheidbar
  return list.map(v => list.filter(o => o.label === v.label).length > 1 ? { ...v, label: `${v.label} (${raw.find(r => r.id === v.id)!.name})` } : v);
}

const ORIGIN: Record<string, string> = { promo: de.kind_promo, deck: de.kind_deck, prize: de.kind_prize, tie_in: de.kind_tie_in, box: de.kind_box, energy: de.kind_energy };

/** Aus welchem Booster und Display stammt die Karte? Nur was sich aus Set und Variante sicher ableiten lässt. */
export function toEdition(set: SetInfo | undefined, language: string, variant?: Variant): Edition {
  const unclear = (note: string): Edition => ({ booster: null, display: null, clear: false, note });
  if (!set) return unclear(de.origin_unknown);
  if (variant && !variant.main) return unclear(de.origin_special);
  if (set.type === 'expansion') return {
    booster: fill(de.booster_of, { set: set.name }), display: fill(de.display_of, { set: set.name }), clear: true,
    note: de.origin_expansion,
  };
  if (set.type === 'special_expansion') return {
    booster: fill(de.booster_of, { set: set.name }), display: null, clear: false,
    note: language === 'ja' ? de.origin_special_set_ja : de.origin_special_set,
  };
  return unclear(fill(de.origin_none, { kind: ORIGIN[set.type] ?? de.kind_other }));
}

export async function getDetails(store: Cache, catalog: Catalog, card: CardRef, fetcher?: typeof fetch): Promise<CardDetails> {
  const load = async (c: CardRef) => (await getJson<{ cards: { id: string; variants: RawVariant[] }[] }>(store, `https://pokemon.cardcorpus.com/v1/sets/${c.set}.json`,
    { maxAgeMs: 7 * 24 * 3600_000, source: de.source_cards, ...(fetcher && { fetcher }) })).data?.cards.find(x => x.id === c.id)?.variants;
  const raw = await load(card);
  if (!raw?.length) throw new AppError(404, 'karte', de.variants_missing);
  const variants = toVariants(raw), set = catalog.sets[card.set];
  return { card, variants, edition: toEdition(set, card.language), languages: catalog.languages(card), setDate: set?.date ?? null };
}
