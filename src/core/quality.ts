import type { Image, Point, Quad } from './image.ts';
import { detect, type Detection, type Runtime } from './models.ts';
import type { Issue } from './types.ts';

export const area = (q: Quad) => Math.abs(q.reduce((s, [x, y], i) => { const [u, v] = q[(i + 1) % 4]!; return s + x * v - u * y; }, 0)) / 2;
export const center = (q: Quad): Point => [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4];

/** Die gemeinte Karte: groß und nahe der Bildmitte. */
export function pickCard<T extends Detection>(found: T[], img: Pick<Image, 'width' | 'height'>): T | undefined {
  const value = (d: T) => {
    const [x, y] = center(d.quad), off = Math.hypot(x / img.width - 0.5, y / img.height - 0.5);
    return Math.sqrt(area(d.quad) / (img.width * img.height)) * (1 - off) * d.score;
  };
  return found.toSorted((a, b) => value(b) - value(a))[0];
}

const side = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Abweichung von einer gerade fotografierten Karte (63 x 88 mm); 0 = perfekt. */
const distortion = ([a, b, c, d]: Quad) => {
  const t = side(a, b), u = side(d, c), l = side(a, d), r = side(b, c), log = (x: number) => Math.abs(Math.log(x));
  return log(t / u) + log(l / r) + log((l + r) / (t + u) / (88 / 63)) + log(side(a, c) / side(b, d));
};

/** Karten auf dem Foto und die gemeinte davon (-1: keine). */
export async function findCards(rt: Runtime, img: Image): Promise<{ quads: Quad[]; selected: number }> {
  // Alle drei Durchläufe starten gleichzeitig, auch wenn die mit Rand manchmal nicht gebraucht werden
  const [found, ...padded] = await Promise.all([0, 0.08, 0.16].map(m => detect(rt, img, 0.4, m))) as [Detection[], ...Detection[][]], main = pickCard(found, img), share = (q: Quad) => area(q) / (img.width * img.height);
  if (main && share(main.quad) < 0.3) return { quads: found.map(f => f.quad), selected: found.indexOf(main) };
  // Füllt die Karte das Foto, verfehlt der Detektor sie meist. Mit Rand ums Foto findet er sie; der rechtwinkligste Umriss gewinnt
  const tries = main ? [main.quad] : [];
  for (const f of padded) { const d = pickCard(f, img); if (d) tries.push(d.quad); }
  const best = tries.toSorted((a, b) => distortion(a) - distortion(b))[0];
  if (!best) return { quads: [], selected: -1 };
  const { width: w, height: h } = img, whole: Quad = [[0, 0], [w, 0], [w, h], [0, h]];
  const quad = share(best) > 0.8 && distortion(whole) + 0.05 < distortion(best) ? whole : best;
  const xs = quad.map(p => p[0]), ys = quad.map(p => p[1]), inside = ([x, y]: Point) => x > Math.min(...xs) && x < Math.max(...xs) && y > Math.min(...ys) && y < Math.max(...ys);
  return { quads: [quad, ...found.filter(f => f !== main && !inside(center(f.quad))).map(f => f.quad)], selected: 0 };
}

const spread = (a: number, b: number) => Math.max(a, b) / Math.max(1, Math.min(a, b));

// Schwellen an 68 echten Fotos und deren künstlich verwischten Kopien abgelesen, siehe DOKU.md
export const LIMITS = { sharpness: 7, glare: 0.02, skew: 1.12, smallest: 500 };

export function photoIssues(img: Pick<Image, 'width' | 'height'>, quad: Quad, clear: { sharpness: number; glare: number }, cards: number): Issue[] {
  const out: Issue[] = [], add = (code: Issue['code'], text: string) => out.push({ code, severity: 'warnung', text });
  const [tl, tr, br, bl] = quad, edge = 2;
  if (quad.some(([x, y]) => x < edge || y < edge || x > img.width - edge || y > img.height - edge)) add('angeschnitten', 'Die Karte ist am Bildrand angeschnitten. Für das Centering müssen alle vier Ecken zu sehen sein.');
  if (Math.min(side(tl, bl), side(tr, br)) < LIMITS.smallest) add('zu-klein', 'Die Karte ist klein im Bild. Geh näher heran, dann werden Nummer und Centering genauer.');
  else if (clear.sharpness < LIMITS.sharpness) add('unscharf', 'Das Foto ist unscharf. Halte das Handy ruhig und tippe zum Scharfstellen auf die Karte.');
  if (clear.glare > LIMITS.glare) add('spiegelung', 'Auf der Karte spiegelt sich Licht. Dreh sie etwas oder fotografiere ohne Blitz.');
  if (Math.max(spread(side(tl, tr), side(bl, br)), spread(side(tl, bl), side(tr, br))) > LIMITS.skew) add('schraeg', 'Das Foto ist schräg aufgenommen. Halte das Handy möglichst genau über die Karte.');
  if (cards > 1) add('mehrere', 'Mehrere Karten gefunden. Tippe auf dem Foto auf eine andere Karte, um sie auszuwerten.');
  return out;
}
