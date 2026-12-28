import React from 'react';
import type { MonsterConfig } from '../core/types.js';
import { renderMonsterSvg } from '../core/render.js';
export interface MonsterAvatarProps { monster: MonsterConfig; size?: number | string; title?: string; className?: string; background?: string; }
export function MonsterAvatar({ monster, size = 256, title, className, background }: MonsterAvatarProps) {
  const svg = renderMonsterSvg(monster, { width: typeof size === 'number' ? size : undefined, height: typeof size === 'number' ? size : undefined, background });
  return <span className={['dmm-avatar', className].filter(Boolean).join(' ')} title={title ?? monster.name} dangerouslySetInnerHTML={{ __html: svg }} />;
}