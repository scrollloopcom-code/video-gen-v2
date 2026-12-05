# Video Gen v2 (Project-Isolated & Token-Optimized)

Clean engine root + isolated `projects/<slug>/` folders so generating multiple videos never mixes files with the core framework. Built for **low AI token usage** via `@core/studio.js`, compact `src/core/API.md`, and 1-command CLI pipelines.

## Structure
- `src/core/` — Shared Three.js engine (`studio.js`, `realism.js`, `human.js`, `sdf.js`, `shaders.js`, `API.md`)
- `shared_assets/` — Reusable CC0 HDRIs & PBR textures (`lythwood_room_1k.hdr`, `wood_table_001`)
- `styles/` — 7 visual style sheets (`ALL_STYLES_SHEET.png`, `CATALOG.md`, `STYLE.md` + `style-sheet.png`)
- `tools/` — Shared CLIs (`new_project.mjs`, `audio.mjs`, `check.mjs`, `render.mjs`, `qa_check.mjs`, `fetch_assets.mjs`)
- `projects/<slug>/` — Each video's self-contained folder (`script.json`, `scene.js`, `data/`, `assets/`, `refs/`, `renders/`)

## Commands
```bash
npm run new -- my-video --style zack-d-decoded --aspect 9:16
npm run audio -- my-video          # Kokoro TTS + Whisper word sync + mix -> projects/my-video/assets/audio.wav
npm run check -- my-video --demo   # Automated QA + 10s contact sheet -> projects/my-video/renders/contact_sheet.png
npm run demo:preview -- my-video   # Fast 15fps 10s preview -> projects/my-video/renders/preview.mp4
npm run check -- my-video          # Automated QA + full 16-frame contact sheet
npm run final -- my-video          # Full 1080x1920 @ 30fps MP4 -> projects/my-video/renders/final.mp4
```
