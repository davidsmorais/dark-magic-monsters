import { renderMonsterSvg } from '../core/render.js';
import type { MonsterConfig } from '../core/types.js';
export async function monsterToPngBlob(monster: MonsterConfig, size = 512): Promise<Blob> {
  if (typeof document === 'undefined') throw new Error('PNG export requires a browser canvas.');
  const svg = renderMonsterSvg(monster, { width: size, height: size });
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image(); image.decoding = 'async'; image.src = url; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
    const context = canvas.getContext('2d'); if (!context) throw new Error('Could not create a 2D canvas context.');
    context.clearRect(0, 0, size, size); context.drawImage(image, 0, 0, size, size);
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed.')), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}