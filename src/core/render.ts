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
  if (p.kind === 'mouth') return `<path d="M -14 -2 Q 0 ${p.variant==='grin'?18:13} 14 -2 Q 0 4 -14 -2" fill="#542C3A" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`;
  if (p.kind === 'tooth') return `<path d="M -2.5 0 L 0 6 L 2.5 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>`;
  if (p.kind === 'wing') return `<path d="M 0 0 Q 13 -25 32 -18 Q 27 -8 36 0 Q 20 -4 18 12 Q 8 3 0 0 Z" fill="${fill}" fill-opacity="${p.opacity}" stroke="${stroke}" stroke-width="2.5"/><path d="M 4 -1 Q 16 -14 28 -14" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="2"/>`;
  if (p.kind === 'leg' || p.kind === 'arm' || p.kind === 'tentacle' || p.kind === 'tail') return `<path d="M 0 0 Q ${p.kind==='tail'?18:5} 12 ${p.kind==='tail'?25:8} 28" fill="none" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/><path d="M 0 0 Q ${p.kind==='tail'?18:5} 12 ${p.kind==='tail'?25:8} 28" fill="none" stroke="${fill}" stroke-width="7" stroke-linecap="round"/>`;
  if (p.kind === 'horn' || p.kind === 'spike') return `<path d="M -5 5 Q -2 -5 7 -14 Q 3 0 5 7 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`;
  if (p.kind === 'fin') return `<path d="M 0 0 Q 20 -18 25 8 Q 10 5 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  return `<circle r="6" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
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