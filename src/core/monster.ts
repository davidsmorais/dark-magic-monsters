import type { Material, MonsterConfig, MonsterPart, MonsterPartKind } from './types.js';
import { pick, seededRandom } from './random.js';
import { bodyRadii } from './anatomy.js';
const COLORS = ['#8C15F9', '#B58BE8', '#78D6B2', '#67C5D8', '#F08A69', '#E8C65A', '#E58AB8', '#8FA7F5'] as const;
const MATERIALS: Material[] = ['opaque', 'translucent', 'gel', 'fur', 'scale', 'feather', 'stone'];
const KINDS: MonsterPartKind[] = ['eye', 'mouth', 'arm', 'leg', 'wing', 'tail', 'horn', 'tentacle', 'spike', 'fin'];
const idFor = (kind: string, index: number) => `${kind}-${index + 1}`;
// Angles are degrees clockwise from the top of the body, for the right-hand side; the left side is mirrored.
const ANCHORS: Partial<Record<MonsterPartKind, number[]>> = { horn: [28, 10, 46], spike: [62, 80, 44, 98], fin: [0, 70], wing: [66, 46], arm: [100, 122], tentacle: [138, 114, 158], tail: [130, 112], leg: [162, 143, 178] };
const EYE_SLOTS = [[-.26, -.22], [.26, -.22], [0, -.52], [-.54, -.46], [.54, -.46], [0, -.8]] as const;
function place(kind: MonsterPartKind, index: number, body: MonsterPart, canvas: MonsterConfig['canvas']) {
  const { rx, ry } = bodyRadii(body), side = index % 2 ? 1 : -1;
  const at = (dx: number, dy: number) => ({ x: body.x + dx * 100 / canvas.width, y: body.y + dy * 100 / canvas.height });
  if (kind === 'eye') { const [dx, dy] = EYE_SLOTS[index % EYE_SLOTS.length]!; return { ...at(dx * rx, dy * ry + Math.floor(index / EYE_SLOTS.length) * 7), turn: 0 }; }
  if (kind === 'mouth') return { ...at(0, ry * .32 + index * 12), turn: 0 };
  if (kind === 'tooth') return { ...at(side * (3 + Math.floor(index / 2) * 5), ry * .32 + 2), turn: 0 };
  const slots = ANCHORS[kind] ?? [90];
  const angle = slots[Math.floor(index / 2) % slots.length]! + Math.floor(index / 2 / slots.length) * 8;
  const rad = angle * Math.PI / 180;
  // Horns, spikes and fins point away from the body; limbs hang in their natural direction.
  const turn = kind === 'horn' || kind === 'spike' ? side * angle : kind === 'fin' ? side * (angle - 70) : 0;
  // Horns and spikes sit on the outline so they are not swallowed by the body.
  const reach = kind === 'horn' || kind === 'spike' ? 1.06 : .9;
  return { ...at(side * Math.sin(rad) * rx * reach, -Math.cos(rad) * ry * reach), turn };
}
function part(kind: MonsterPartKind, index: number, rng: () => number, palette: MonsterConfig['palette'], body: MonsterPart, canvas: MonsterConfig['canvas']): MonsterPart {
  const { x, y, turn } = place(kind, index, body, canvas);
  const variant = kind === 'eye' ? pick(rng, ['round', 'oval', 'slit', 'star']) : kind === 'wing' ? pick(rng, ['bat', 'feather', 'insect']) : kind === 'leg' || kind === 'arm' ? pick(rng, ['stubby', 'long', 'jointed', 'clawed']) : kind === 'tail' ? pick(rng, ['spade', 'pointed', 'club', 'fin']) : kind === 'horn' ? pick(rng, ['curved', 'straight', 'spiral']) : kind === 'tentacle' ? pick(rng, ['curl', 'sucker', 'tapered']) : 'default';
  const color = kind === 'eye' || kind === 'tooth' ? '#FFF4E8' : kind === 'mouth' ? palette.outline : kind === 'horn' || kind === 'spike' ? palette.accent : kind === 'wing' ? palette.secondary : palette.primary;
  const face = kind === 'eye' || kind === 'mouth' || kind === 'tooth';
  const scale = .8 + rng() * .45;
  return { id: idFor(kind, index), kind, variant, x, y, rotation: turn + (face ? 0 : (rng() - .5) * 16), scaleX: scale, scaleY: kind === 'eye' ? scale * (.9 + rng() * .2) : scale, color, opacity: kind === 'wing' && rng() > .45 ? .62 : 1, material: kind === 'wing' ? 'translucent' : pick(rng, MATERIALS), zIndex: kind === 'eye' ? 5 : kind === 'tooth' ? 4 : kind === 'mouth' ? 3 : 1, mirrored: !face && index % 2 === 0 };
}
export function createMonster(seed = 'muckling'): MonsterConfig {
  const rng = seededRandom(seed), primary = pick(rng, COLORS);
  const secondary = pick(rng, ['#B58BE8', '#78D6B2', '#67C5D8', '#E8C65A', '#E58AB8']);
  const accent = pick(rng, ['#8C15F9', '#E8C65A', '#F08A69', '#67C5D8']);
  const palette = { primary, secondary, accent, outline: '#292333' };
  const body: MonsterPart = { id: 'body-1', kind: 'body', variant: pick(rng, ['blob', 'pear', 'round', 'squat', 'tall', 'bean']), x: 50, y: 51, rotation: 0, scaleX: .9 + rng() * .45, scaleY: .9 + rng() * .45, color: primary, opacity: 1, material: pick(rng, ['opaque', 'gel', 'fur', 'scale'] as Material[]), zIndex: 2 };
  const parts: MonsterPart[] = [body];
  const counts: Record<MonsterPartKind, number> = { body: 1, eye: 1 + Math.floor(rng() * 6), mouth: rng() > .12 ? 1 : 0, tooth: Math.floor(rng() * 4), arm: Math.floor(rng() * 5), leg: Math.floor(rng() * 7), wing: Math.floor(rng() * 3), tail: Math.floor(rng() * 4), horn: Math.floor(rng() * 5), tentacle: Math.floor(rng() * 5), spike: Math.floor(rng() * 7), fin: Math.floor(rng() * 3), shell: 0, marking: 0, accessory: 0 };
  const canvas = { width: 256, height: 256, padding: 18 };
  for (const kind of KINDS) for (let i = 0; i < counts[kind]; i++) parts.push(part(kind, i, rng, palette, body, canvas));
  if (counts.eye === 1) parts.find(p => p.kind === 'eye')!.x = body.x;
  return { v: 1, name: pick(rng, ['Muckling', 'Gloop', 'Nibblit', 'Grumble', 'Wobblebeast', 'Snorf']), seed, canvas, palette, parts, metadata: { tags: ['procedural', 'cartoon', 'dark-magic'] } };
}
/** A bare round body with no other anatomy, ready to be built up part by part. */
export function createBlankMonster(seed = 'blank'): MonsterConfig {
  const base = createMonster(seed);
  const body = base.parts.find(p => p.kind === 'body')!;
  return { ...base, name: 'Newling', parts: [{ ...body, variant: 'round', scaleX: 1, scaleY: 1 }] };
}
/** Changes the body's shape or size and moves the other parts so they stay attached. */
export function reshapeBody(monster: MonsterConfig, patch: Partial<Pick<MonsterPart, 'variant' | 'scaleX' | 'scaleY'>>): MonsterConfig {
  const body = monster.parts.find(p => p.kind === 'body');
  if (!body) return monster;
  const next = { ...body, ...patch }, from = bodyRadii(body), to = bodyRadii(next);
  return { ...monster, parts: monster.parts.map(p => p.kind === 'body' ? next : { ...p, x: body.x + (p.x - body.x) * to.rx / from.rx, y: body.y + (p.y - body.y) * to.ry / from.ry }) };
}
export function sanitizeMonster(value: unknown): MonsterConfig | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const v = value as Partial<MonsterConfig>;
  if (v.v !== 1 || !Array.isArray(v.parts) || !v.palette || !v.canvas) return undefined;
  const valid = v.parts.filter((p): p is MonsterPart => !!p && typeof p.id === 'string' && typeof p.kind === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.scaleX) && Number.isFinite(p.scaleY) && /^#[0-9a-f]{6}$/i.test(p.color) && Number.isFinite(p.opacity));
  return { ...v, name: typeof v.name === 'string' ? v.name : 'Unnamed Monster', seed: typeof v.seed === 'string' ? v.seed : 'custom', parts: valid.map(p => ({ ...p, opacity: Math.max(0, Math.min(1, p.opacity)), scaleX: Math.max(.05, Math.min(8, p.scaleX)), scaleY: Math.max(.05, Math.min(8, p.scaleY)) })) } as MonsterConfig;
}
export function addPart(monster: MonsterConfig, kind: MonsterPartKind): MonsterConfig {
  const index = monster.parts.filter(p => p.kind === kind).length;
  const rng = seededRandom(`${monster.seed}:${kind}:${index}`);
  const body = monster.parts.find(p => p.kind === 'body') ?? { variant: 'round', x: 50, y: 51, scaleX: 1, scaleY: 1 } as MonsterPart;
  // Skip ids still in use, which happens after an earlier part of this kind was removed.
  let n = index; while (monster.parts.some(p => p.id === idFor(kind, n))) n++;
  return { ...monster, parts: [...monster.parts, part(kind, n, rng, monster.palette, body, monster.canvas)] };
}
export function removePart(monster: MonsterConfig, id: string): MonsterConfig { return { ...monster, parts: monster.parts.filter(p => p.id !== id || p.kind === 'body') }; }
export function updatePart(monster: MonsterConfig, id: string, patch: Partial<MonsterPart>): MonsterConfig { return { ...monster, parts: monster.parts.map(p => p.id === id ? { ...p, ...patch, id: p.id, kind: p.kind } : p) }; }