// Baut den Kartenindex: Katalog aller Sprachen plus Bildfingerabdrücke der englischen und japanischen Karten.
// Fortsetzbar und inkrementell: schon berechnete Bilder werden übernommen. Neue Sets: einfach erneut starten.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { DIM, embed } from '../src/core/models.ts';
import type { Image } from '../src/core/image.ts';
import { nodeRuntime } from './runtime-node.ts';
import { setup } from './setup.ts';

const DIR = join(import.meta.dirname, '..', 'assets', 'index');
const LANGS = { en: 'english', de: 'german', fr: 'french', it: 'italian', es: 'spanish', pt: 'portuguese', ja: 'japanese' };
type Raw = { set: string; id: string; name: string; englishName?: string; number?: { printed?: string }; rarity?: string; released?: { date?: string }; picture?: { front?: { image?: string } } };

await setup();
mkdirSync(DIR, { recursive: true });
const save = (name: string, data: string | Uint8Array) => { writeFileSync(join(DIR, name + '.teil'), data); renameSync(join(DIR, name + '.teil'), join(DIR, name)); };
const json = async (path: string) => {
  const r = await fetch('https://pokemon.cardcorpus.com/v1/' + path);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json() as Promise<any>;
};

const rows: unknown[][] = [], sets: Record<string, unknown> = {}, pictures = new Set<string>();
for (const [lang, catalog] of Object.entries(LANGS)) {
  for (const s of (await json(`sets/${catalog}.json`)).sets) sets[s.id] = { name: s.name, englishName: s.englishName, type: s.type, total: s.printedTotal, date: s.released?.date, code: s.printedCode ?? s.code, era: s.era?.name };
  for (const c of (await json(`cards/${catalog}.json`)).cards as Raw[]) {
    const image = c.picture?.front?.image ?? '';
    rows.push([c.set, c.id, c.name, c.englishName ?? '', c.number?.printed ?? '', c.rarity ?? '', image]);
    if (image && (lang === 'en' || lang === 'ja')) pictures.add(image);
  }
}
save('catalog.json', JSON.stringify({ built: new Date().toISOString(), sets, rows }));
console.log(rows.length, 'Karten im Katalog,', pictures.size, 'Bilder');

const ids: string[] = existsSync(join(DIR, 'pictures.json')) ? JSON.parse(readFileSync(join(DIR, 'pictures.json'), 'utf8')) : [];
const old = ids.length ? readFileSync(join(DIR, 'vectors.i8')) : Buffer.alloc(0);
const have = new Set(ids), todo = [...pictures].filter(p => !have.has(p));
const vectors = Buffer.alloc((ids.length + todo.length) * DIM);
old.copy(vectors, 0, 0, ids.length * DIM);
const flush = () => { save('vectors.i8', vectors.subarray(0, ids.length * DIM)); save('pictures.json', JSON.stringify(ids)); };

async function load(id: string): Promise<Image | null> {
  for (let t = 0; t < 4; t++) {
    try {
      const r = await fetch(`https://img.cardcorpus.com/s1/240/${id}.avif`, { signal: AbortSignal.timeout(20000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(String(r.status));
      return { data: await sharp(Buffer.from(await r.arrayBuffer())).removeAlpha().toColourspace('srgb').resize(224, 224, { fit: 'fill' }).raw().toBuffer(), width: 224, height: 224 };
    } catch { await new Promise(r => setTimeout(r, 1500 * 2 ** t)); }
  }
  return null;
}

const rt = nodeRuntime(process.env['INDEX_PROVIDER'] ?? 'cpu', { 'dinov2-small': '../../tools/models/dinov2-small.onnx' }), B = 32, start = Date.now();
let missing = 0, next = Promise.all(todo.slice(0, B).map(load));
for (let i = 0; i < todo.length; i += B) {
  const images = await next;
  next = Promise.all(todo.slice(i + B, i + 2 * B).map(load)); // nächster Schwung lädt, während gerechnet wird
  const ok = images.flatMap((im, k) => im ? [[todo[i + k]!, im] as const] : []);
  missing += images.length - ok.length;
  if (ok.length) (await embed(rt, ok.map(o => o[1]))).forEach((v, k) => {
    // Normierte Werte liegen selten über 0,25; 508 nutzt den Bereich von int8 aus
    for (let d = 0; d < DIM; d++) vectors.writeInt8(Math.max(-127, Math.min(127, Math.round(v[d]! * 508))), ids.length * DIM + d);
    ids.push(ok[k]![0]);
  });
  if ((i / B) % 40 === 0) { flush(); console.log(`${ids.length}/${pictures.size}  ${Math.round((Date.now() - start) / 1000)} s`); }
}
flush();
console.log('Fertig:', ids.length, 'Bilder,', missing, 'ohne Bild');
