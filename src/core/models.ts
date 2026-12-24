import { resize, warp, type Image, type Point, type Quad } from './image.ts';

export type Tensor = { data: Float32Array; dims: number[] };
/** Führt ein Modell aus. Auf dem Handy über WebAssembly, in Tests und Werkzeugen über Node. */
export type Runtime = { run(model: string, input: Tensor, output?: string): Promise<Tensor>; text(name: string): string };

export const DIM = 768;

export type Detection = { quad: Quad; score: number };

/** Findet Karten und ihre vier Ecken (YOLO11n-pose, 640 px). `margin`: künstlicher Rand ums Foto. */
export async function detect(rt: Runtime, img: Image, threshold = 0.4, margin = 0): Promise<Detection[]> {
  const S = 640, k = Math.min(S / img.width, S / img.height) * (1 - 2 * margin), w = Math.round(img.width * k), h = Math.round(img.height * k);
  const small = resize(img, w, h), dx = (S - w) >> 1, dy = (S - h) >> 1;
  const input = new Float32Array(3 * S * S).fill(114 / 255);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++)
    input[c * S * S + (y + dy) * S + x + dx] = small.data[(y * w + x) * 3 + c]! / 255;
  const out = await rt.run('card-detector-640-fp32', { data: input, dims: [1, 3, S, S] });
  const d = out.data, n = out.dims[2]!, at = (r: number, i: number) => d[r * n + i]!;
  const found: (Detection & { box: number[] })[] = [];
  for (let i = 0; i < n; i++) {
    if (at(4, i) < threshold) continue;
    const quad = [0, 1, 2, 3].map(p => [(at(5 + p * 3, i) - dx) / k, (at(6 + p * 3, i) - dy) / k] as Point) as Quad;
    const [cx, cy, bw, bh] = [at(0, i), at(1, i), at(2, i), at(3, i)];
    found.push({ quad, score: at(4, i), box: [cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2] });
  }
  found.sort((a, b) => b.score - a.score);
  const keep: typeof found = [];
  for (const f of found) if (keep.every(o => iou(o.box, f.box) < 0.6)) keep.push(f);
  return keep.map(({ quad, score }) => ({ quad, score }));
}

function iou(a: number[], b: number[]) {
  const w = Math.min(a[2]!, b[2]!) - Math.max(a[0]!, b[0]!), h = Math.min(a[3]!, b[3]!) - Math.max(a[1]!, b[1]!);
  if (w <= 0 || h <= 0) return 0;
  const area = (r: number[]) => (r[2]! - r[0]!) * (r[3]! - r[1]!);
  return w * h / (area(a) + area(b) - w * h);
}

/** Bildfingerabdruck: Gesamteindruck und Mittel der Bildteile aus DINOv2-small, je normiert. */
export async function embed(rt: Runtime, cards: Image[]): Promise<Float32Array[]> {
  const S = 224, N = cards.length, input = new Float32Array(N * 3 * S * S), mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  for (let b = 0; b < N; b++) {
    const c = cards[b]!, r = c.width === S && c.height === S ? c : resize(c, S, S);
    for (let i = 0; i < S * S; i++) for (let ch = 0; ch < 3; ch++)
      input[(b * 3 + ch) * S * S + i] = (r.data[i * 3 + ch]! / 255 - mean[ch]!) / std[ch]!;
  }
  const out = await rt.run('dinov2-small', { data: input, dims: [N, 3, S, S] }, 'last_hidden_state');
  const d = out.data, [, T, D] = out.dims as [number, number, number];
  return cards.map((_, b) => {
    const v = new Float32Array(DIM), o = b * T * D;
    for (let k = 0; k < D; k++) v[k] = d[o + k]!;
    for (let t = 1; t < T; t++) for (let k = 0; k < D; k++) v[D + k]! += d[o + t * D + k]!;
    for (const from of [0, D]) {
      let q = 0;
      for (let k = from; k < from + D; k++) q += v[k]! ** 2;
      q = Math.sqrt(q * 2);
      for (let k = from; k < from + D; k++) v[k]! /= q;
    }
    return v;
  });
}

export const cardImage = (img: Image, quad: Quad, width = 448) => warp(img, quad, width, Math.round(width * 88 / 63));
