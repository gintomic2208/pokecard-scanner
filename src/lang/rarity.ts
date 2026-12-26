import type { Ui } from './index.ts';

// Die Datenquelle liefert Seltenheiten nur auf Englisch. Hier stehen nur belegte Bezeichnungen (Quellen in DOKU.md); was fehlt, bleibt englisch.
export const RARITY: Partial<Record<Ui, Record<string, string>>> = {
  de: {
    Common: 'Häufig', Uncommon: 'Nicht so häufig', Rare: 'Selten', 'Holo Rare': 'Selten, Holografisch', 'Double Rare': 'Doppelselten', 'Ultra Rare': 'Ultraselten', 'Illustration Rare': 'Selten, Illustration',
    'Special Illustration Rare': 'Selten, besondere Illustration', 'Hyper Rare': 'Hyperselten', 'Mega Hyper Rare': 'Hyperselten, Mega', 'Shiny Rare': 'Selten, Schillernd', 'Shiny Ultra Rare': 'Ultraselten, Schillernd',
    'Radiant Rare': 'Selten, Strahlend', 'Amazing Rare': 'Atemberaubend', 'ACE SPEC Rare': 'ASS-KLASSE', 'Black White Rare': 'Schwarz-Weiß Selten', LEGEND: 'LEGENDE',
  },
  es: {
    Common: 'Común', Uncommon: 'Infrecuente', Rare: 'Rara', 'Holo Rare': 'Rara Holo', 'Double Rare': 'Rara Doble', 'Ultra Rare': 'Rara Ultra', 'Secret Rare': 'Rara Secreta', 'Illustration Rare': 'Rara Ilustración',
    'Special Illustration Rare': 'Rara Ilustración Especial', 'Hyper Rare': 'Rara Híper', 'Mega Hyper Rare': 'Rara Híper Mega', 'Shiny Ultra Rare': 'Rara Ultra Variocolor',
    'Radiant Rare': 'Rara Radiante', 'Amazing Rare': 'Increíbles', 'ACE SPEC Rare': 'Rara AS TÁCTICO', 'Black White Rare': 'Rara Blanca y Negra',
  },
  fr: {
    Common: 'Commune', Uncommon: 'Peu commune', Rare: 'Rare', 'Holo Rare': 'Holographique rare', 'Double Rare': 'Double rare', 'Ultra Rare': 'Ultra rare', 'Secret Rare': 'Secrète rare', 'Rainbow Rare': 'Arc-en-ciel rare', 'Illustration Rare': 'Illustration rare',
    'Special Illustration Rare': 'Illustration spéciale rare', 'Hyper Rare': 'Hyper rare', 'Mega Hyper Rare': 'Méga hyper rare', 'Shiny Rare': 'Chromatique rare', 'Shiny Ultra Rare': 'Chromatique ultra rare',
    'Radiant Rare': 'Radieux rare', 'Amazing Rare': 'Magnifique rare', 'ACE SPEC Rare': 'HIGH-TECH rare', 'Black White Rare': 'Noir Blanc rare', 'Classic Collection': 'Collection Classique', LEGEND: 'LÉGENDE',
  },
  ja: { Common: 'コモン', Uncommon: 'アンコモン', Rare: 'レア', 'Common (C)': 'コモン（C）', 'Uncommon (U)': 'アンコモン（U）', 'Rare (R)': 'レア（R）', 'Amazing Rare (A)': 'アメイジングレア（A）', Promo: 'プロモ' },
};
