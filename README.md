# Dark Magic Monsters

A seedable, modular 2D monster creator for games. Built with TypeScript, React and SVG, with a JSON-first data model and a Godot-friendly integration boundary.

## Preview

### Monster Creator

![Dark Magic Monsters builder preview](preview/builder-preview.svg)

### Procedural anatomy

![Monster anatomy examples: multiple eyes, many limbs, translucent wings and gel-like bodies](preview/anatomy-showcase.svg)

> These are UI/concept previews of the current prototype, not screenshots of a production-ready editor. The anatomy artwork illustrates the intended customization range; the current renderer is still an early primitive-shape implementation.

## Design principles

- **No fixed anatomy:** a monster is a list of parts, not a humanoid template. Add as many eyes, limbs, wings, tails, horns or tentacles as desired.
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

const svg = renderMonsterSvg(monster); // transparent background by default
const json = monsterToJson(monster);
```

## Anatomy model

Each part has an id, kind, variant, normalized position, rotation, independent X/Y scale, color, opacity, material and z-order. The `parts` array can contain any number of each kind. This supports asymmetry, multiple heads/eyes/limbs and translucent components without special-case creature classes.

## API

- `createMonster(seed?)`
- `addPart(monster, kind)` / `removePart(monster, id)` / `updatePart(monster, id, patch)`
- `sanitizeMonster(value)`
- `renderMonsterSvg(monster, options?)`
- `monsterToJson(monster, pretty?)`
- `seededRandom(seed)`

## Exports and game integration

- SVG rendering keeps the background transparent by default.
- The React demo includes JSON, SVG and PNG export controls.
- The JSON model is engine-neutral; see [godot/](godot/) for the GDScript adapter.
- PNG export is intended for transparent game sprites and tooling pipelines.

## Roadmap

1. Expand the hand-drawn cartoon part library and attachment rules.
2. Add full per-part controls, layer ordering, randomize and JSON import/export to the builder.
3. Harden deterministic PNG export and fixture tests.
4. Add a Godot importer/plugin and animation-friendly attachment metadata.
5. Add optional creature archetypes as starting presets, never as anatomy constraints.

## License

MIT. See [LICENSE](LICENSE).
