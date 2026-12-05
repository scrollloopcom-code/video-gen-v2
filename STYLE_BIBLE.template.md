# Style Bible (Template)

> Decode 2–3 top-performing reference videos into this file once. Every future video reuses this asset.

## 1. Tech Stack & Format
- **Engine:** `three.js` r170+ (`renderFrame(frame)` deterministic pipeline)
- **Aspect / Resolution:** `1080x1920` (9:16 Shorts/Reels) or `1920x1080` (16:9 Documentary)
- **Frame Rate:** `30 fps` final (`15 fps` half-size for preview)
- **Seeded PRNG:** Deterministic per shot

## 2. Lighting Presets
| Preset | Key Light (Hex / Intensity) | Fill / Ambient | Atmosphere |
|---|---|---|---|
| `example-warm` | `#ffd38a` · 1.6 | Warm spot / soft fill | Dust motes / light rays |
| `example-cool` | `#6f86ff` · 1.2 | Cool directional | Amber rim / contrast |

## 3. Materials, Textures & Assets
- **Surface Style:** (e.g., flat 2D ink characters + painted 3D / PBR Poly Haven textures / voxel blocks)
- **External Free CC0 Assets (log every URL in `assets/CREDITS.md`):**
  - HDRIs: Poly Haven (`dl.polyhaven.org`)
  - PBR Textures: ambientCG / Poly Haven
  - Public-domain maps/imagery: NASA SVS / Blue Marble

## 4. Camera Rules (via `shot-director`)
- Movement per shot: (e.g., slow push-in, never orbit > 25°, low angle for reveals)
- Lens / FOV: (e.g., `42°` PerspectiveCamera)

## 5. Pacing & Shot Length
- Average shot duration: (e.g., `1.8–2.6 s`, or cut on beat at `120 BPM`)
- Transitions: (e.g., hard cuts, no dissolves)

## 6. Captions & Overlays
- Style: (e.g., 1 word at a time, weight 900, white fill, 8 px black stroke, pop `1.15 -> 1.0` over 4 frames)
- Safe zone: Keep props clear of caption zone

## 7. Script & Audio Structure
- Hook (0–3 s):
- Escalation / Twist:
- Loop ending:
- Voice / BGM / SFX rules:
