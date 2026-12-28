import { renderMonsterSvg } from '../core/render.js';
import { renderMonsterPixels } from '../core/pixel.js';
import type { MonsterConfig } from '../core/types.js';
function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const context = canvas.getContext('2d'); if (!context) throw new Error('Could not create a 2D canvas context.');
  return { canvas, context };
}
const encode = (canvas: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed.')), 'image/png'));
/** Draws the pixel sprite centered at the largest whole-number zoom that fits, so every pixel stays square. */
function pixelPng(monster: MonsterConfig, size: number): Promise<Blob> {
  const { width, height, data } = renderMonsterPixels(monster), sprite = createCanvas(width, height), output = createCanvas(size, size);
  const image = sprite.context.createImageData(width, height); image.data.set(data); sprite.context.putImageData(image, 0, 0);
  const fit = size / Math.max(width, height), zoom = fit >= 1 ? Math.floor(fit) : fit;
  output.context.imageSmoothingEnabled = false;
  output.context.drawImage(sprite.canvas, Math.floor((size - width * zoom) / 2), Math.floor((size - height * zoom) / 2), width * zoom, height * zoom);
  return encode(output.canvas);
}
/** With `pixelated`, use a multiple of 96 (such as 96, 480 or 960) to fill the whole image. */
export async function monsterToPngBlob(monster: MonsterConfig, size = 512, options: { pixelated?: boolean } = {}): Promise<Blob> {
  if (typeof document === 'undefined') throw new Error('PNG export requires a browser canvas.');
  if (options.pixelated) return pixelPng(monster, size);
  const svg = renderMonsterSvg(monster, { width: size, height: size });
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image(); image.decoding = 'async'; image.src = url; await image.decode();
    const { canvas, context } = createCanvas(size, size);
    context.drawImage(image, 0, 0, size, size);
    return await encode(canvas);
  } finally { URL.revokeObjectURL(url); }
}
