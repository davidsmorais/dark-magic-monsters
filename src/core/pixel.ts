import type { MonsterConfig, MonsterPart } from './types.js';
import { bodyOutline } from './anatomy.js';
import { PIXEL_FALLBACK, PIXEL_PARTS, PIXEL_TEXTURES, type PixelArt } from './pixel-parts.js';
/** RGBA pixels, row by row. Every pixel is either fully opaque or fully transparent. */
export interface PixelSprite { width: number; height: number; data: Uint8ClampedArray }
/** Sprite pixels per canvas unit: the default 256 unit canvas becomes a 96 by 96 sprite. */
const DENSITY = 96 / 256;
/** NES-style hardware colors. Each row is one hue, from dark to light, so neighbors give the shade and the highlight. */
const HUES = [
  ['#000000', '#7C7C7C', '#BCBCBC', '#FCFCFC'], ['#0000FC', '#0078F8', '#3CBCFC', '#A4E4FC'], ['#0000BC', '#0058F8', '#6888FC', '#B8B8F8'],
  ['#4428BC', '#6844FC', '#9878F8', '#D8B8F8'], ['#940084', '#D800CC', '#F878F8', '#F8B8F8'], ['#A80020', '#E40058', '#F85898', '#F8A4C0'],
  ['#A81000', '#F83800', '#F87858', '#F0D0B0'], ['#881400', '#E45C10', '#FCA044', '#FCE0A8'], ['#503000', '#AC7C00', '#F8B800', '#F8D878'],
  ['#007800', '#00B800', '#B8F818', '#D8F878'], ['#006800', '#00A800', '#58D854', '#B8F8B8'], ['#005800', '#00A844', '#58F898', '#B8F8D8'],
  ['#004058', '#008888', '#00E8D8', '#00FCFC'],
] as const;
const OUTLINE = '#000000';
const FIXED: Record<string, string> = { '#': OUTLINE, w: '#FCFCFC', s: '#BCBCBC', r: '#A80020', p: '#F85898' };
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
/** Finds the closest hardware color and returns it with the darker and lighter steps of the same hue. */
function ramp(color: string): Record<string, string> {
  const [r, g, b] = rgb(color);
  let best = Infinity, hue: readonly string[] = HUES[0], step = 0;
  for (const row of HUES) row.forEach((hex, i) => {
    const [r2, g2, b2] = rgb(hex), mean = (r + r2) / 2;
    const distance = (2 + mean / 256) * (r - r2) ** 2 + 4 * (g - g2) ** 2 + (2 + (255 - mean) / 256) * (b - b2) ** 2;
    if (distance < best) { best = distance; hue = row; step = i; }
  });
  return { ...FIXED, o: hue[step]!, '-': hue[step - 1] ?? OUTLINE, '+': hue[step + 1] ?? '#FCFCFC' };
}
/** Draws the body at its exact pixel size, so resizing it never stretches pixels. */
function bodyArt(p: MonsterPart): PixelArt {
  const outline = bodyOutline(p), ry = Math.max(3, Math.round(outline.ry * DENSITY)), texture = PIXEL_TEXTURES[p.material];
  const spans = Array.from({ length: ry * 2 }, (_, row) => outline.halfWidths((row + .5 - ry) / ry).map(w => Math.max(1, Math.round(w * DENSITY))) as [number, number]);
  const half = Math.max(...spans.flat());
  const rows = spans.map(([left, right], row) => {
    let line = '';
    for (let col = 0; col < half * 2; col++) {
      const x = col + .5 - half, ny = (row + .5 - ry) / ry;
      if (x < -left || x > right) { line += '.'; continue; }
      const nx = x / (x < 0 ? left : right), wide = x / half;
      // Light comes from the top left; one checkered band blends the base into the shade.
      const depth = wide * .45 + ny * .75 + (nx * nx + ny * ny) * .3;
      const shine = (wide + .5) ** 2 / .05 + (ny + .58) ** 2 / .022 < 1;
      const mark = texture?.[row % 8]![(col - half + 800) % 8];
      line += depth > .92 || (depth > .74 && (row + col) % 2) ? '-' : shine ? '+' : mark && mark !== '.' ? mark : 'o';
    }
    return line;
  });
  return { rows, ax: half, ay: ry };
}
function quarterTurn({ rows, ax, ay }: PixelArt): PixelArt {
  const height = rows.length;
  return { rows: Array.from(rows[0]!, (_, col) => Array.from(rows, (_, i) => rows[height - 1 - i]![col]).join('')), ax: height - ay, ay: ax };
}
/** Picks and prepares the drawing for a part. Pixels are only ever moved, repeated in rows or enlarged by whole numbers. */
function partArt(p: MonsterPart): PixelArt {
  if (p.kind === 'body') return bodyArt(p);
  const styles = PIXEL_PARTS[p.kind];
  let base = styles?.[p.variant] ?? Object.values(styles ?? {})[0] ?? PIXEL_FALLBACK;
  if (base.small && Math.min(p.scaleX, p.scaleY) < 1) base = base.small;
  // Mirroring happens after turning, so a mirrored part turns the other way first.
  const angle = p.mirrored ? -p.rotation : p.rotation, eighths = ((Math.round(angle / 45) % 8) + 8) % 8;
  const diagonal = base.diagonal && eighths % 2 === 1;
  if (base.crest && Math.round(angle / 90) % 4 === -1) return base.crest;
  let turns = base.diagonal ? Math.floor(eighths / 2) : ((Math.round(angle / 90) % 4) + 4) % 4;
  let result: PixelArt = { ...(diagonal ? base.diagonal! : base), outlined: base.outlined };
  const zoom = Math.max(1, Math.round(Math.min(p.scaleX, p.scaleY)));
  if (result.grow) {
    const [start, count] = result.grow, rows = result.rows;
    const length = Math.max(1, count + Math.round((p.scaleY / zoom - 1) * rows.length));
    result = { ...result, rows: [...rows.slice(0, start), ...Array.from({ length }, (_, i) => rows[start + i % count]!), ...rows.slice(start + count)] };
  }
  const outlined = result.outlined;
  while (turns--) result = quarterTurn(result);
  if (p.mirrored) result = { ...result, rows: result.rows.map(row => [...row].reverse().join('')), ax: result.rows[0]!.length - result.ax };
  if (zoom > 1) result = { ax: result.ax * zoom, ay: result.ay * zoom, rows: result.rows.flatMap(row => Array<string>(zoom).fill([...row].map(c => c.repeat(zoom)).join(''))) };
  return { ...result, outlined };
}
/** Hardware sprites have no partial transparency, so see-through parts lose pixels in a fixed pattern instead. */
const DITHER = [[.125, .625], [.875, .375]] as const;
/** Draws the monster as real pixel art: hand-made part sprites on one shared pixel grid. */
export function renderMonsterPixels(monster: MonsterConfig): PixelSprite {
  const side = (units: number) => Math.max(2, Math.round(units * DENSITY / 2) * 2);
  const width = side(monster.canvas.width), height = side(monster.canvas.height), data = new Uint8ClampedArray(width * height * 4);
  const set = (x: number, y: number, color: string) => { if (x >= 0 && y >= 0 && x < width && y < height) data.set([...rgb(color), 255], (y * width + x) * 4); };
  const body = monster.parts.find(p => p.kind === 'body'), middle = (body?.x ?? 50) * width / 100;
  for (const p of [...monster.parts].sort((a, b) => a.zIndex - b.zIndex)) {
    if (p.opacity <= 0) continue;
    const { rows, ax, ay, outlined } = partArt(p), colors = ramp(p.color), w = rows[0]!.length;
    // Round the left half as a reflection of the right one, so mirrored pairs land on mirrored pixels.
    const onLeft = p.x * width / 100 < middle, from = p.x * width / 100 - ax;
    let left = onLeft ? width - w - Math.round(width - w - from) : Math.round(from);
    // Paired eyes on narrow bodies sit side by side instead of overlapping.
    if (p.kind === 'eye' && Math.abs(p.x * width / 100 - middle) > 1) left = onLeft ? Math.min(left, Math.round(middle) - w - 1) : Math.max(left, Math.round(middle) + 1);
    const top = Math.round(p.y * height / 100 - ay), filled = (x: number, y: number) => (rows[y]?.[x] ?? '.') !== '.';
    if (!outlined) for (let y = -1; y <= rows.length; y++) for (let x = -1; x <= w; x++) {
      if (!filled(x, y) && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) set(left + x, top + y, OUTLINE);
    }
    rows.forEach((row, y) => [...row].forEach((key, x) => {
      if (key !== '.' && (key === '#' || p.opacity >= 1 || p.opacity > DITHER[(top + y) & 1]![(left + x) & 1]!)) set(left + x, top + y, colors[key]!);
    }));
  }
  return { width, height, data };
}
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!));
/** The pixel sprite as an SVG with one path per color, which stays sharp at any size. */
export function renderMonsterPixelSvg(monster: MonsterConfig, options: { width?: number; height?: number; background?: string } = {}): string {
  const { width, height, data } = renderMonsterPixels(monster), paths = new Map<string, string>();
  const at = (x: number, y: number) => { const i = (y * width + x) * 4; return data[i + 3] ? '#' + [0, 1, 2].map(c => data[i + c]!.toString(16).padStart(2, '0')).join('') : ''; };
  for (let y = 0; y < height; y++) for (let x = 0; x < width;) {
    const color = at(x, y), start = x;
    while (x < width && at(x, y) === color) x++;
    if (color) paths.set(color, `${paths.get(color) ?? ''}M${start} ${y}h${x - start}v1H${start}z`);
  }
  const background = options.background ? `<rect width="100%" height="100%" fill="${esc(options.background)}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${options.width ?? monster.canvas.width}" height="${options.height ?? monster.canvas.height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" role="img" aria-label="${esc(monster.name)}"><title>${esc(monster.name)}</title>${background}${[...paths].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('')}</svg>`;
}
