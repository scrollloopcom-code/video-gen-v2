# Core API Cheat Sheet (Read this instead of full `src/core/*.js` files)

Import via `@core/...` in `projects/<slug>/scene.js`:

- **`@core/studio.js`**
  - `loadProjectTiming()` → `{ lines, duration, words }`
  - `createStudio({ width, height, fps, durationSeconds, scenes, shots, words, highlightWords })` → handles WebGL, Bloom, Captions, Pills, `VIDEO_CONFIG`, `renderFrame`
  - Each shot: `{ id, start, end, world, pill?: { text, warn }, draw(lt, dur, t, studio) }`
  - Math: `ease(t)`, `lerp(a, b, t)`, `lerpVec([x,y,z], [x2,y2,z2], t)`
- **`@core/realism.js`**
  - `applyEnvironment(renderer, scene, { hdrPath: '/shared_assets/hdri/lythwood_room_1k.hdr', intensity })` (falls back to `RoomEnvironment`)
  - `loadPBRMaterial({ map, normalMap, roughnessMap, roughness, repeat })`
  - `loadGLBModel(url, { targetHeight, groundY })`
  - `groundObject(mesh, targetY)` — snaps bounding-box bottom to `targetY`
- **`@core/human.js`**
  - `new Human({ skin, shirt, pants, shoes, hair, iris, face, scale })`
  - `.pose({ spine, head, shL, elL, shR, elR, hipL, knL, hipR, knR, lid, look })`, `.walk(phase)`, `.setBodyMaterial(mat)`, `.setAllMaterial(mat)`
- **`@core/sdf.js`**
  - `sphere`, `ellipsoid`, `capsule`, `rbox`, `torus`, `smin`, `smax`, `ssub`, `noise3`, `mesh(sdf, bounds, step, colorFn)`, `rgb('#hex')`
- **`@core/shaders.js`**
  - `makeXrayMaterial(color, strength, opacity)` · `makeCanvasTexture(w, h, drawFn, repeat)` · `makeGlowDotTexture()`
