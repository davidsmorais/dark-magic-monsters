import type { MonsterPart } from './types.js';
export const BODY_VARIANTS = ['round', 'blob', 'pear', 'squat', 'tall', 'bean'] as const;
/** Body radii in canvas pixels, shared by the generator (attachment) and the renderer (outline). */
export function bodyRadii(body: Pick<MonsterPart, 'variant' | 'scaleX' | 'scaleY'>): { rx: number; ry: number } {
  const [w, h] = body.variant === 'squat' ? [1.15, .82] : body.variant === 'tall' ? [.82, 1.15] : body.variant === 'bean' ? [.9, 1.08] : [1, 1];
  return { rx: 46 * w! * body.scaleX, ry: 48 * h! * body.scaleY };
}
