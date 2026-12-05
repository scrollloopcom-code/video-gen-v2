---
trigger: always_on
---

# Video Gen v2 — Project-Isolated & Low-Token Rules

## 1. Strict Workspace Isolation
- **NEVER edit root `src/core/`, `tools/`, `styles/`, or `index.html` when creating a video.**
- Every video lives exclusively inside **`projects/<slug>/`** (`script.json`, `scene.js`, `data/`, `assets/`, `refs/`, `renders/`).

## 2. Token-Saving Rules (Mandatory)
- Read `styles/CATALOG.md` (table only) + `src/core/API.md` (30 lines). Do **NOT** read all 7 `styles/*/STYLE.md` files or `src/core/*.js` sources.
- Read ONLY the single chosen `styles/<id>/STYLE.md` and its `style-sheet.png`.
- Use `createStudio()` from `@core/studio.js` so `projects/<slug>/scene.js` stays short.
- Inspect ONE `projects/<slug>/renders/contact_sheet.png` via `npm run check -- <slug>` instead of reading many frames.

## 3. Startup: `/grill-me` Intake First
Before creating files or editing `script.json`/`scene.js`, ask the user one concise `/grill-me` interview:
1. **Style** (`zack-d-decoded`, `deep-dive`, `night-file`, `inside-out`, `stick-story`, `paper-atlas`, `tall-tale`, or `custom-decode` from `refs/`).
2. **Topic** (user's idea OR research 3 viral Threads/trends first).
3. **Format/Length** (`9:16` 1080×1920 30s–45s or `16:9` 1920×1080).
4. **Voice** (`am_michael` / `af_heart` / `bm_george` Kokoro local $0, own recording, or captions-only).
5. **Music/SFX & Branding** (procedural bed+SFX or silent/custom; handle/CTA if any).

After answers: fact-check if needed, show a **1-screen Plan** (Title, Script + `*captions`, Shot list, Sources), and confirm **"Build 10s demo?"**.

## 4. Build & Judge Pipeline
1. `npm run new -- <slug> [--style <id>] [--aspect 9:16|16:9]`
2. If `custom-decode`: put 2–3 refs in `projects/<slug>/refs/`, decode with `watch`/`rea-video`/`shot-director` into `projects/<slug>/STYLE_BIBLE.md`.
3. Write `projects/<slug>/script.json` → run `npm run audio -- <slug>`.
4. Write `projects/<slug>/scene.js` using `@core/studio.js` + `@core/realism.js` (`applyEnvironment`, `loadPBRMaterial`, `groundObject`) + `/shared_assets/`. Fetch new CC0 assets via `npm run fetch -- --tex <id>`.
5. Run `npm run check -- <slug> --demo` → inspect `projects/<slug>/renders/contact_sheet.png` + run read-only Critic (`prompts/03_critic.md`) → fix until `0 CRITICAL ISSUES`.
6. Expand to full duration → `npm run check -- <slug>` → Critic check → `npm run final -- <slug>` → deliver `projects/<slug>/renders/final.mp4` + title/caption/hashtags.
