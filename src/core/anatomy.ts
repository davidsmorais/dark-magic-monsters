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
