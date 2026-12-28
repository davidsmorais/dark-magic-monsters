import type { MonsterConfig, MonsterPart } from './types.js';
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!));
function shape(p: MonsterPart): string {
  const fill = esc(p.color), stroke = '#292333';
  if (p.kind === 'body') { const rx = 24 * p.scaleX, ry = 28 * p.scaleY; return `<path d="M ${-rx*.75} ${-ry*.25} C ${-rx*1.25} ${-ry*1.2}, ${rx*.65} ${-ry*1.35}, ${rx} ${-ry*.35} C ${rx*1.25} ${ry*.8}, ${-rx*.2} ${ry*1.25}, ${-rx*.75} ${-ry*.25} Z" fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/><path d="M ${-rx*.58} ${-ry*.3} Q ${-rx*.35} ${-ry*.95} ${rx*.22} ${-ry*.83} Q ${-rx*.18} ${-ry*.68} ${-rx*.38} ${-ry*.24}" fill="#FFFFFF" opacity=".2"/><ellipse cx="${rx*.34}" cy="${ry*.58}" rx="${rx*.24}" ry="${ry*.11}" fill="#241B32" opacity=".1"/>`; }
  if (p.kind === 'eye') return `<ellipse cx="0" cy="0" rx="${4.8*p.scaleX}" ry="${6.3*p.scaleY}" fill="#FFF4E8" stroke="${stroke}" stroke-width="1.8"/><ellipse cx="${p.variant==='slit'?0:1}" cy="1" rx="${1.9*p.scaleX}" ry="${3.2*p.scaleY}" fill="#292333"/><circle cx="${-1.1*p.scaleX}" cy="${-1.7*p.scaleY}" r="1.2" fill="#FFFFFF"/>`;
  if (p.kind === 'mouth') return `<path d="M -8 -1 Q 0 ${p.variant==='grin'?11:7} 8 -1 Q 0 3 -8 -1" fill="#542C3A" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`;
  if (p.kind === 'wing') return `<path d="M 0 0 Q 13 -25 32 -18 Q 27 -8 36 0 Q 20 -4 18 12 Q 8 3 0 0 Z" fill="${fill}" fill-opacity="${p.opacity}" stroke="${stroke}" stroke-width="2.5"/><path d="M 4 -1 Q 16 -14 28 -14" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="2"/>`;
  if (p.kind === 'leg' || p.kind === 'arm' || p.kind === 'tentacle' || p.kind === 'tail') return `<path d="M 0 0 Q ${p.kind==='tail'?18:5} 12 ${p.kind==='tail'?25:8} 28" fill="none" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/><path d="M 0 0 Q ${p.kind==='tail'?18:5} 12 ${p.kind==='tail'?25:8} 28" fill="none" stroke="${fill}" stroke-width="7" stroke-linecap="round"/>`;
  if (p.kind === 'horn' || p.kind === 'spike' || p.kind === 'tooth') return `<path d="M -5 5 Q -2 -5 7 -14 Q 3 0 5 7 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`;
  if (p.kind === 'fin') return `<path d="M 0 0 Q 20 -18 25 8 Q 10 5 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  return `<circle r="6" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
}
export function renderMonsterSvg(monster: MonsterConfig, options: { width?: number; height?: number; background?: string } = {}): string {
  const width = options.width ?? monster.canvas.width, height = options.height ?? monster.canvas.height;
  const background = options.background ? `<rect width="100%" height="100%" fill="${esc(options.background)}"/>` : '';
  const parts = [...monster.parts].sort((a,b)=>a.zIndex-b.zIndex).map(p => `<g transform="translate(${p.x*width/100} ${p.y*height/100}) rotate(${p.rotation}) scale(${p.scaleX*(p.mirrored?-1:1)} ${p.scaleY})" opacity="${p.opacity}">${shape(p)}</g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(monster.name)}"><title>${esc(monster.name)}</title>${background}${parts}</svg>`;
}
export function monsterToJson(monster: MonsterConfig, pretty = true): string { return JSON.stringify(monster, null, pretty ? 2 : 0); }