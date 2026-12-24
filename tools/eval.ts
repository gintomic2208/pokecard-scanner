// Misst die Erkennung an echten Fotos. Aufruf: node tools/eval.ts <Fotoordner> [phone|klein|ebay] [Teil/Teile]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { recognize } from '../src/core/recognize.ts';
import { findCards } from '../src/core/quality.ts';
import { loadCatalog } from './load-catalog.ts';
import { decode, nodeRuntime } from './runtime-node.ts';

const [dir = '', group = 'phone', part = '0/1'] = process.argv.slice(2), [p, parts] = part.split('/').map(Number) as [number, number];
const catalog = loadCatalog(), rt = nodeRuntime('cpu', process.env['FP32'] ? { 'dinov2-small': '../../tools/models/dinov2-small.onnx' } : {});
const map = JSON.parse(readFileSync(join(dir, 'tcgdex.json'), 'utf8')).cards;
const lines = readFileSync(join(dir, { phone: 'phone', klein: 'classifieds', ebay: 'eval-ebay' }[group] + '.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const label = new Map(lines.map(l => [l.file_name.split('/').pop(), l]));
const files = readdirSync(join(dir, group)).filter((_, i) => i % parts === p);
const n = { fotos: 0, ohneKarte: 0, richtig: 0, top5: 0, sicher: 0, sicherFalsch: 0, name: 0, sprache: 0, spracheSicherFalsch: 0, spracheN: 0 }, log: string[] = [];
const t0 = Date.now();
for (const f of files) {
  const l = label.get(f), id = l.card_id ?? l.cards[0].card_id;
  const ref = map.en[id] ?? map.ja?.[id] ?? map.de?.[id];
  if (!ref) continue;
  const want = `${ref.set}/${ref.id}`;
  n.fotos++;
  const img = await decode(join(dir, group, f)), { quads, selected } = await findCards(rt, img), quad = quads[selected];
  if (!quad) { n.ohneKarte++; log.push(`${f} KEINE KARTE ${want}`); continue; }
  const r = await recognize(rt, catalog, img, quad);
  const neutral = (k: string) => k.replace(/^(german|french|italian|spanish|portuguese)\//, 'english/');
  const keys = r.candidates.map(c => neutral(c.card.key)), ok = keys[0] === want;
  n.richtig += +ok; n.top5 += +keys.slice(0, 5).includes(want); n.sicher += +r.cardSure; n.sicherFalsch += +(r.cardSure && !ok);
  n.name += +(r.candidates[0]?.card.englishName === catalog.get(want)?.englishName);
  if (l.language) { n.spracheN++; n.sprache += +(r.language?.value === l.language); n.spracheSicherFalsch += +(!!r.language?.sure && r.language.value !== l.language); }
  if (!ok || (l.language && r.language?.value !== l.language)) log.push(`${f} ${r.cardSure ? 'SICHER ' : ''}soll ${want} (${l.language ?? '?'}) ist ${r.candidates.slice(0, 3).map(c => `${c.card.key} ${c.similarity.toFixed(2)}/${c.numberMatch}/${c.nameMatch}`).join(' | ')} ${JSON.stringify(r.language)}`);
}
writeFileSync(join(dir, `eval-${group}-${p}.txt`), log.join('\n'));
console.log(group, part, JSON.stringify(n), Math.round((Date.now() - t0) / n.fotos), 'ms/Foto');
