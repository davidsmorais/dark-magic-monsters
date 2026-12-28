import type { Material, MonsterConfig, MonsterPart, MonsterPartKind } from './types.js';
import { pick, seededRandom } from './random.js';
const COLORS = ['#8C15F9', '#B58BE8', '#78D6B2', '#67C5D8', '#F08A69', '#E8C65A', '#E58AB8', '#8FA7F5'] as const;
const MATERIALS: Material[] = ['opaque', 'translucent', 'gel', 'fur', 'scale', 'feather', 'stone'];
const KINDS: MonsterPartKind[] = ['eye', 'mouth', 'arm', 'leg', 'wing', 'tail', 'horn', 'tentacle', 'spike', 'fin'];
const idFor = (kind: string, index: number) => `${kind}-${index + 1}`;
function part(kind: MonsterPartKind, index: number, rng: () => number, palette: MonsterConfig['palette']): MonsterPart {
  const side = index % 2 ? 1 : -1;
  const center = kind === 'eye' ? { x: 50 + (index - 1) * 10, y: 38 } : kind === 'mouth' ? { x: 50, y: 56 } : { x: 50 + side * (18 + rng() * 12), y: 52 + rng() * 18 };
  const variant = kind === 'eye' ? pick(rng, ['round', 'oval', 'slit', 'star']) : kind === 'wing' ? pick(rng, ['bat', 'feather', 'insect']) : kind === 'leg' || kind === 'arm' ? pick(rng, ['stubby', 'long', 'jointed', 'clawed']) : kind === 'tail' ? pick(rng, ['spade', 'pointed', 'club', 'fin']) : kind === 'horn' ? pick(rng, ['curved', 'straight', 'spiral']) : kind === 'tentacle' ? pick(rng, ['curl', 'sucker', 'tapered']) : 'default';
  const color = kind === 'eye' ? '#FFF4E8' : kind === 'mouth' || kind === 'tooth' ? palette.outline : kind === 'horn' || kind === 'spike' ? palette.accent : kind === 'wing' ? palette.secondary : palette.primary;
  return { id: idFor(kind, index), kind, variant, x: center.x, y: center.y, rotation: (rng() - .5) * 28, scaleX: .55 + rng() * .9, scaleY: .55 + rng() * .9, color, opacity: kind === 'wing' && rng() > .45 ? .62 : 1, material: kind === 'wing' ? 'translucent' : pick(rng, MATERIALS), zIndex: kind === 'body' ? 0 : kind === 'leg' || kind === 'tail' || kind === 'wing' ? 1 : 3, mirrored: index % 2 === 1 };
}
export function createMonster(seed = 'muckling'): MonsterConfig {
  const rng = seededRandom(seed), primary = pick(rng, COLORS);
  const secondary = pick(rng, ['#B58BE8', '#78D6B2', '#67C5D8', '#E8C65A', '#E58AB8']);
  const accent = pick(rng, ['#8C15F9', '#E8C65A', '#F08A69', '#67C5D8']);
  const palette = { primary, secondary, accent, outline: '#292333' };
  const body: MonsterPart = { id: 'body-1', kind: 'body', variant: pick(rng, ['blob', 'pear', 'round', 'squat', 'tall', 'bean']), x: 50, y: 51, rotation: 0, scaleX: .9 + rng() * .45, scaleY: .9 + rng() * .45, color: primary, opacity: 1, material: pick(rng, ['opaque', 'gel', 'fur', 'scale'] as Material[]), zIndex: 2 };
  const parts: MonsterPart[] = [body];
  const counts: Record<MonsterPartKind, number> = { body: 1, eye: 1 + Math.floor(rng() * 6), mouth: rng() > .12 ? 1 : 0, tooth: Math.floor(rng() * 4), arm: Math.floor(rng() * 5), leg: Math.floor(rng() * 7), wing: Math.floor(rng() * 3), tail: Math.floor(rng() * 4), horn: Math.floor(rng() * 5), tentacle: Math.floor(rng() * 5), spike: Math.floor(rng() * 7), fin: Math.floor(rng() * 3), shell: 0, marking: 0, accessory: 0 };
  for (const kind of KINDS) for (let i = 0; i < counts[kind]; i++) parts.push(part(kind, i, rng, palette));
  return { v: 1, name: pick(rng, ['Muckling', 'Gloop', 'Nibblit', 'Grumble', 'Wobblebeast', 'Snorf']), seed, canvas: { width: 256, height: 256, padding: 18 }, palette, parts, metadata: { tags: ['procedural', 'cartoon', 'dark-magic'] } };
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
  return { ...monster, parts: [...monster.parts, part(kind, index, rng, monster.palette)] };
}
export function removePart(monster: MonsterConfig, id: string): MonsterConfig { return { ...monster, parts: monster.parts.filter(p => p.id !== id || p.kind === 'body') }; }
export function updatePart(monster: MonsterConfig, id: string, patch: Partial<MonsterPart>): MonsterConfig { return { ...monster, parts: monster.parts.map(p => p.id === id ? { ...p, ...patch, id: p.id, kind: p.kind } : p) }; }