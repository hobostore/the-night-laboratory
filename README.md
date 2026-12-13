# The Night Laboratory
A two-shift preview of a first-person mystery at the Office of Residual Conditions.

[Play the preview](https://hobostore.github.io/the-night-laboratory/)

Open the crate, test what comes out of it, record your own observations, and choose a shelf. There is no deadline. Some consequences don't appear until the next shift. Turn on sound for the full experience. The Hi8 captures discrete frames and sound cues in this prototype, not continuous video. Tests draft observations automatically. Keep the useful ones in the notebook before ending the shift. Progress stays in this browser. When WebGL 2 isn't available, the illustrated bench and all desk controls remain usable.

## Run locally
From the repository root, run `python3 -m http.server 4173` and open `http://127.0.0.1:4173/`.
Run the rule tests with `node --test *.test.mjs`.

The game has no backend or telemetry. Source and original game assets are provided under MIT. The concept-art background is generated for this project. Three.js r178 is vendored and retains its own MIT notice in LICENSE-Three.txt.

## Visual pass 0.1.2
Original procedural oak, tarnished brass, chipped enamel and wet concrete maps; two-dimensional weather stays cosmetic. The live 3D uses one cached desk-lamp shadow, a small room reflection cache, and instanced archive shelving. Artwork stays in the scene; controls, notes, and existing saves are unchanged.

## Lighting and notebook update
The bench is framed closer to the concept still with a dimmer amber key and quieter flash lighting. Paper is rendered on separate thin solid page blocks; no page decal shares the geometry depth.
