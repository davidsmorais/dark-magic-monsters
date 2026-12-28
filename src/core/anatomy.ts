import type { MonsterPart, MonsterPartKind } from './types.js';
/** Styles the renderer can draw for each kind. The first one is the fallback for unknown names. */
export const PART_VARIANTS: Partial<Record<MonsterPartKind, readonly string[]>> = {
  eye: ['round', 'oval', 'slit', 'star'], mouth: ['smile', 'grin', 'open', 'frown'], tooth: ['point', 'fang', 'square'],
  arm: ['stubby', 'long', 'jointed', 'clawed'], leg: ['stubby', 'long', 'jointed', 'clawed'], wing: ['bat', 'feather', 'insect'],
  tail: ['spade', 'pointed', 'club', 'fin'], horn: ['curved', 'straight', 'spiral'], tentacle: ['curl', 'sucker', 'tapered'],
  spike: ['thorn', 'cone', 'crystal'], fin: ['sail', 'ray', 'round'],
};
export const BODY_VARIANTS = ['round', 'blob', 'pear', 'squat', 'tall', 'bean'] as const;
/** Body radii in canvas pixels, shared by the generator (attachment) and the renderer (outline). */
export function bodyRadii(body: Pick<MonsterPart, 'variant' | 'scaleX' | 'scaleY'>): { rx: number; ry: number } {
  const [w, h] = body.variant === 'squat' ? [1.15, .82] : body.variant === 'tall' ? [.82, 1.15] : body.variant === 'bean' ? [.9, 1.08] : [1, 1];
  return { rx: 46 * w! * body.scaleX, ry: 48 * h! * body.scaleY };
}
/** Curve factors of each body outline: width above and below the middle, and the dent on the right side. */
export function bodyCurve(variant: string): { top: number; low: number; dent: number; k: number } {
  return { top: variant === 'pear' ? .76 : variant === 'blob' ? .9 : 1, low: variant === 'pear' ? 1.12 : variant === 'blob' ? 1.22 : 1, dent: variant === 'bean' ? .68 : 1, k: .55 };
}
/** The body outline as left and right half widths at a height from -1 (top) to 1 (bottom), in canvas units. */
export function bodyOutline(body: Pick<MonsterPart, 'variant' | 'scaleX' | 'scaleY'>) {
  const { rx, ry } = bodyRadii(body), { top, low, dent, k } = bodyCurve(body.variant);
  const bezier = (t: number, a: number, b: number, c: number, d: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  const halfWidths = (height: number): [left: number, right: number] => {
    // Solve the curve for its height, measured from the pole down to the middle.
    const bulge = height < 0 ? top : low;
    let from = 0, to = 1;
    for (let i = 0; i < 20; i++) { const t = (from + to) / 2; if (bezier(t, 1, 1, k, 0) > Math.abs(height)) from = t; else to = t; }
    return [bezier(from, 0, k * bulge, bulge, 1) * rx, bezier(from, 0, k * bulge, bulge, dent) * rx];
  };
  return { rx, ry, halfWidths };
}
