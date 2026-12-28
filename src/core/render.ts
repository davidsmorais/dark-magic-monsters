import type { MonsterConfig, MonsterPart } from './types.js';
import { bodyRadii } from './anatomy.js';
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!));
function shape(p: MonsterPart): string {
  const fill = esc(p.color), stroke = '#292333';
  if (p.kind === 'body') {
    // The transform applies scaleX/scaleY, so the outline is drawn unscaled.
    const { rx, ry } = bodyRadii({ variant: p.variant, scaleX: 1, scaleY: 1 });
    const top = p.variant === 'pear' ? .76 : p.variant === 'blob' ? .9 : 1, low = p.variant === 'pear' ? 1.12 : p.variant === 'blob' ? 1.22 : 1, k = .55;
    const dent = p.variant === 'bean' ? .68 : 1;
    return `<path d="M 0 ${-ry} C ${rx*k*top} ${-ry}, ${rx*top} ${-ry*k}, ${rx*dent} 0 C ${rx*low} ${ry*k}, ${rx*k*low} ${ry}, 0 ${ry} C ${-rx*k*low} ${ry}, ${-rx*low} ${ry*k}, ${-rx} 0 C ${-rx*top} ${-ry*k}, ${-rx*k*top} ${-ry}, 0 ${-ry} Z" fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/><path d="M ${-rx*.68*top} ${-ry*.25} Q ${-rx*.55} ${-ry*.8} ${-rx*.08} ${-ry*.86} Q ${-rx*.42} ${-ry*.62} ${-rx*.68*top} ${-ry*.25}" fill="#FFFFFF" opacity=".25"/>`;
  }
  if (p.kind === 'eye') {
    const pupil = p.variant === 'slit' ? '<ellipse cy="1" rx="1.6" ry="6.5" fill="#292333"/>' : p.variant === 'star' ? '<path d="M 0 -5 L 1.4 -0.4 L 5 1 L 1.4 2.4 L 0 7 L -1.4 2.4 L -5 1 L -1.4 -0.4 Z" fill="#292333"/>' : '<ellipse cy="1" rx="3.6" ry="4.8" fill="#292333"/>';
    return `<ellipse rx="${p.variant === 'oval' ? 7 : 8.5}" ry="10" fill="${fill}" stroke="${stroke}" stroke-width="2"/>${pupil}<circle cx="-1.8" cy="-2" r="1.6" fill="#FFFFFF"/>`;
  }
  const line = `stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const solid = (d: string, color = fill) => `<path d="${d}" fill="${color}" ${line}/>`;
  const detail = (d: string) => `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="1.5" stroke-linecap="round"/>`;
  // An outlined stroke: a dark pass underneath a narrower colored one.
  const limb = (d: string, width: number) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const v = p.variant;
  if (p.kind === 'mouth') {
    if (v === 'grin') return solid('M -18 -4 Q 0 20 18 -4 Q 0 2 -18 -4 Z', '#542C3A') + '<path d="M -11 0 Q 0 3 11 0" fill="none" stroke="#FFF4E8" stroke-width="3"/>';
    if (v === 'open') return `<ellipse cy="3" rx="9" ry="11" fill="#542C3A" ${line}/><ellipse cy="9" rx="5" ry="3" fill="#E58AB8"/>`;
    if (v === 'frown') return solid('M -14 7 Q 0 -10 14 7 Q 0 -1 -14 7 Z', '#542C3A');
    return solid('M -14 -2 Q 0 13 14 -2 Q 0 4 -14 -2 Z', '#542C3A');
  }
  if (p.kind === 'tooth') return solid(v === 'fang' ? 'M -3 0 Q 1 6 -1 12 Q 5 6 3 0 Z' : v === 'square' ? 'M -3 0 L -3 6 L 3 6 L 3 0 Z' : 'M -2.5 0 L 0 6 L 2.5 0 Z');
  if (p.kind === 'wing') {
    if (v === 'feather') return solid('M 0 0 Q 14 -26 38 -20 Q 36 -12 28 -11 Q 36 -6 31 0 Q 24 -2 22 0 Q 26 8 18 10 Q 8 9 0 0 Z') + detail('M 5 -3 Q 18 -15 31 -16 M 8 0 Q 18 -6 26 -6');
    if (v === 'insect') return `<ellipse cx="19" cy="-12" rx="21" ry="9" transform="rotate(-32 19 -12)" fill="${fill}" fill-opacity=".75" ${line}/><ellipse cx="14" cy="6" rx="14" ry="7" transform="rotate(22 14 6)" fill="${fill}" fill-opacity=".75" ${line}/>` + detail('M 4 -3 L 31 -19 M 4 2 L 22 9');
    return solid('M 0 0 Q 13 -25 34 -20 Q 30 -10 38 0 Q 28 -3 25 8 Q 18 0 13 11 Q 8 2 0 0 Z') + detail('M 3 -2 Q 17 -17 31 -18');
  }
  if (p.kind === 'leg' || p.kind === 'arm') {
    if (v === 'long') return limb('M 0 0 Q 7 20 10 40', 6);
    if (v === 'jointed') return limb('M 0 0 L 16 13 L 9 32', 6) + `<circle cx="16" cy="13" r="5" fill="${fill}" ${line}/>`;
    if (v === 'clawed') return solid('M 3 26 L 0 38 L 7 31 L 9 40 L 12 31 L 19 36 L 13 25 Z', '#FFF4E8') + limb('M 0 0 Q 5 12 8 28', 7);
    return limb('M 0 0 Q 4 10 7 21', 11);
  }
  if (p.kind === 'tail') {
    const stem = limb('M 0 0 Q 18 14 28 26', 7);
    if (v === 'pointed') return limb('M 0 0 Q 18 14 26 24', 7) + solid('M 22 25 L 37 36 L 30 19 Z');
    if (v === 'club') return stem + `<circle cx="30" cy="28" r="9" fill="${fill}" ${line}/>`;
    if (v === 'fin') return stem + solid('M 27 25 Q 44 16 42 27 Q 36 28 40 40 Q 27 38 27 25 Z');
    return stem + solid('M 26 24 Q 42 17 41 39 Q 20 40 26 24 Z');
  }
  if (p.kind === 'tentacle') {
    if (v === 'tapered') return solid('M -6 0 Q 4 20 18 36 Q 10 14 6 0 Z');
    if (v === 'sucker') return limb('M 0 0 Q 14 16 10 34', 9) + [[5, 9], [9, 18], [10, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#FFF4E8"/>`).join('');
    return limb('M 0 0 Q 2 26 18 30 Q 30 30 26 20 Q 22 16 19 21', 7);
  }
  if (p.kind === 'horn') {
    if (v === 'straight') return solid('M -6 5 L 1 -20 L 6 6 Z');
    if (v === 'spiral') return solid('M -7 5 Q -8 -14 8 -20 Q 2 -11 7 6 Z') + detail('M -6 0 L 5 -2 M -5 -7 L 3 -10 M -2 -13 L 3 -15');
    return solid('M -6 6 Q -7 -12 13 -17 Q 3 -8 6 7 Z');
  }
  if (p.kind === 'spike') {
    if (v === 'cone') return solid('M -8 5 L 0 -12 L 8 5 Z');
    if (v === 'crystal') return solid('M -5 6 L -7 -7 L 0 -17 L 7 -7 L 5 6 Z') + detail('M 0 -13 L 0 2');
    return solid('M -5 5 Q -2 -5 7 -14 Q 3 0 5 7 Z');
  }
  if (p.kind === 'fin') {
    if (v === 'ray') return solid('M 0 0 L 9 -24 L 14 -9 L 25 -16 L 21 -1 L 30 2 L 10 8 Z') + detail('M 3 0 L 9 -18 M 4 1 L 22 -11 M 4 3 L 24 2');
    if (v === 'round') return solid('M 0 -4 C 10 -26 34 -12 24 4 C 18 13 6 10 0 4 Z');
    return solid('M 0 0 Q 20 -18 25 8 Q 10 5 0 0 Z');
  }
  return `<circle r="6" fill="${fill}" ${line}/>`;
}
export function renderMonsterSvg(monster: MonsterConfig, options: { width?: number; height?: number; background?: string } = {}): string {
  const width = options.width ?? monster.canvas.width, height = options.height ?? monster.canvas.height;
  // Parts are laid out in canvas units; width/height only scale the finished drawing.
  const view = monster.canvas;
  const background = options.background ? `<rect width="100%" height="100%" fill="${esc(options.background)}"/>` : '';
  const parts = [...monster.parts].sort((a,b)=>a.zIndex-b.zIndex).map(p => `<g transform="translate(${p.x*view.width/100} ${p.y*view.height/100}) rotate(${p.rotation}) scale(${p.scaleX*(p.mirrored?-1:1)} ${p.scaleY})" opacity="${p.opacity}">${shape(p)}</g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${view.width} ${view.height}" role="img" aria-label="${esc(monster.name)}"><title>${esc(monster.name)}</title>${background}${parts}</svg>`;
}
export function monsterToJson(monster: MonsterConfig, pretty = true): string { return JSON.stringify(monster, null, pretty ? 2 : 0); }