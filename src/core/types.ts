export type Point = { x: number; y: number };
export type MonsterPartKind = 'body' | 'eye' | 'mouth' | 'tooth' | 'arm' | 'leg' | 'wing' | 'tail' | 'horn' | 'tentacle' | 'spike' | 'fin' | 'shell' | 'marking' | 'accessory';
export type Material = 'opaque' | 'translucent' | 'transparent' | 'gel' | 'fur' | 'scale' | 'feather' | 'stone' | 'metal';
export interface MonsterPart {
  id: string; kind: MonsterPartKind; variant: string; x: number; y: number; rotation: number;
  scaleX: number; scaleY: number; color: string; opacity: number; material: Material; zIndex: number;
  mirrored?: boolean; properties?: Record<string, number | string | boolean>;
}
export interface MonsterConfig {
  v: 1; name: string; seed: string; canvas: { width: number; height: number; padding: number };
  palette: { primary: string; secondary: string; accent: string; outline: string };
  parts: MonsterPart[]; metadata?: { tags?: string[]; description?: string };
}