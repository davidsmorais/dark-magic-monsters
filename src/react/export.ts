import { renderMonsterSvg } from '../core/render.js';
import type { MonsterConfig } from '../core/types.js';
/** Side, in pixels, of the sprite grid used by 8-bit mode. */
const PIXEL_GRID = 72;
/** Snaps a sprite to a 216-color palette with hard edges. */
function quantize(context: CanvasRenderingContext2D, size: number) {
  const data = context.getImageData(0, 0, size, size), px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    for (let c = 0; c < 3; c++) px[i + c] = Math.round(px[i + c]! / 51) * 51;
    px[i + 3] = px[i + 3]! < 128 ? 0 : 255;
  }
  context.putImageData(data, 0, 0);
}
export async function monsterToPngBlob(monster: MonsterConfig, size = 512, options: { pixelated?: boolean } = {}): Promise<Blob> {
  if (typeof document === 'undefined') throw new Error('PNG export requires a browser canvas.');
  const drawSize = options.pixelated ? PIXEL_GRID : size;
  const svg = renderMonsterSvg(monster, { width: drawSize, height: drawSize });
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image(); image.decoding = 'async'; image.src = url; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
    const context = canvas.getContext('2d'); if (!context) throw new Error('Could not create a 2D canvas context.');
    if (options.pixelated) {
      const sprite = document.createElement('canvas'); sprite.width = sprite.height = PIXEL_GRID;
      const small = sprite.getContext('2d', { willReadFrequently: true }); if (!small) throw new Error('Could not create a 2D canvas context.');
      small.drawImage(image, 0, 0, PIXEL_GRID, PIXEL_GRID); quantize(small, PIXEL_GRID);
      context.imageSmoothingEnabled = false; context.drawImage(sprite, 0, 0, size, size);
    } else context.drawImage(image, 0, 0, size, size);
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed.')), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}