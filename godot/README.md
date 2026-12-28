# Godot integration

The core package serializes monsters as plain JSON and renders deterministic SVG. For Godot, store the JSON as a resource or user-data file, parse it with `JSON.parse_string()`, then use the exported transparent PNG as a `Texture2D` for runtime sprites. A small GDScript loader is provided in `monster_config.gd`.

For runtime SVG rasterization, use an SVG-capable import pipeline or pre-render PNGs during your asset build. The JSON remains the source of truth for anatomy and can be consumed by custom Godot node/rig tooling later.