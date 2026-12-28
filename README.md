# Dark Magic Monsters

A seedable, modular 2D procedural monster creator for games. Built with TypeScript, React and SVG, with a JSON-first data model and a Godot-friendly integration boundary.

## Preview

### Monster Creator
![Dark Magic Monsters builder preview](preview/builder-preview.svg)

### Procedural anatomy
![Monster anatomy concepts](preview/anatomy-showcase.svg)

> These are authored UI/concept previews, not screenshots captured from a running production editor. The current renderer is an early procedural primitive-shape implementation.

## Visual direction

The refreshed palette and UI take cues from [Dark Magic Avatars](https://davidmorais.com/projects/dark-magic-avatars): arcane violet **#8C15F9**, lavender, mint, cyan, coral, gold and pink accents, on deep charcoal-purple surfaces. Monsters use dark plum outlines, warm cream eyes and soft highlight details.

## Design principles

- **No fixed anatomy:** a monster is a list of parts, not a humanoid template. Add repeated eyes, limbs, wings, tails, horns or tentacles.
- **Data first:** `MonsterConfig` is plain, versioned JSON suitable for saves, modding and game pipelines.
- **Deterministic:** `createMonster(seed)` produces the same creature for the same seed.
- **Engine agnostic:** the core generator and SVG renderer have no browser dependency. React is an optional presentation layer.
- **Game pipeline:** render transparent SVG and rasterize to PNG in a build pipeline; pass JSON configuration to Godot for runtime/gameplay metadata.

## Install / develop

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

## Quick start

```ts
import { createMonster, addPart, renderMonsterSvg, monsterToJson } from '@dsmorais/dark-magic-monsters';

let monster = createMonster('cave-troll-07');
monster = addPart(monster, 'eye');
monster = addPart(monster, 'wing');

const svg = renderMonsterSvg(monster);
const json = monsterToJson(monster);
```

## Anatomy model

Each part has an id, kind, variant, normalized position, rotation, independent X/Y scale, color, opacity, material and z-order. The `parts` array can contain any number of each kind, supporting asymmetry, multiple heads/eyes/limbs and translucent components.

## API

- `createMonster(seed?)`
- `createBlankMonster(seed?)` / `reshapeBody(monster, patch)`
- `cyclePart(monster, id, step?)`
- `addPart(monster, kind)` / `removePart(monster, id)` / `updatePart(monster, id, patch)`
- `sanitizeMonster(value)`
- `renderMonsterSvg(monster, options?)`
- `renderMonsterPixels(monster)` / `renderMonsterPixelSvg(monster, options?)`
- `monsterToJson(monster, pretty?)`
- `seededRandom(seed)`

## 8-bit mode

`renderMonsterPixels(monster)` draws the same `MonsterConfig` as a 96 by 96 pixel sprite. It has its own hand-drawn art for every part style in `src/core/pixel-parts.ts` and does not use the SVG renderer.

- Colors snap to a NES-style palette. Each part gets a base, a shade and a highlight from one hue, plus a black outline.
- Sprites are never scaled or rotated freely. Angles snap to 45 or 90 degrees, limbs change length by repeating rows, and parts only zoom by whole numbers.
- There is no partial transparency. See-through parts are dithered.

```ts
import { renderMonsterPixels, renderMonsterPixelSvg } from '@dsmorais/dark-magic-monsters';

const { width, height, data } = renderMonsterPixels(monster); // RGBA, ready for ImageData or a texture
const svg = renderMonsterPixelSvg(monster, { width: 480, height: 480 });
```

In React, use `<MonsterAvatar monster={monster} pixelated />` or `monsterToPngBlob(monster, 960, { pixelated: true })`. Multiples of 96 fill the whole image. In Godot, import the 96 pixel PNG with nearest-neighbor filtering.

## Exports and Godot

- SVG rendering keeps the background transparent by default.
- The React demo includes JSON, SVG and PNG export controls.
- The JSON model is engine-neutral; see [godot/](godot/) for the GDScript adapter.

## Current limitations

This is an early starter implementation. Anatomy rendering is still primitive-shape based; attachment rules, a richer illustrated part library, full editor controls, robust PNG export tests and a native Godot importer remain future work. Dependencies and automated checks have not yet been run in this repository branch.

## License

MIT. See [LICENSE](LICENSE).
