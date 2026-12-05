# Zack D. Films — Decoded Style Bible

Decoded from top 3 `@zackdfilms` Shorts (`refs/ref_01.mp4` 54M views, `refs/ref_02.mp4` 33M views, `refs/ref_03.mp4` 30M views) using `rea-video` and `shot-director`.

---

## 1. Tech Stack & Format
- **Engine:** `three.js` r170+, deterministic `renderFrame(frame, fps)`
- **Resolution & Aspect:** `1080×1920` (9:16 vertical Shorts/Reels)
- **Frame Rate:** `30 fps` final (`15 fps` half-size `540×960` for fast preview checks)
- **Total Duration:** `30–37 s` (`11–17` shots; average shot duration `1.8–2.5 s`, ranging `0.6 s`–`4.0 s`)

## 2. Three Visual Worlds & Color Palette
Every medical/body explainer moves cleanly across three worlds:
1. **World A — Real World (Surface Scene):**
   - Warm key light (`#ffd9ae`, intensity `1.8–2.2`) + soft cool room fill (`#7fa8d8`, intensity `0.6–0.8`) + soft contact shadows (`PCFSoftShadowMap`).
   - Stylized smooth 3D character with readable calm/reactive face, clean clothes, simple matte/satin PBR materials (`roughness 0.55–0.75`).
2. **World B — X-Ray Cutaway:**
   - Void background: `#050b16` → `#0a1628` radial depth.
   - Body shell: custom **Fresnel cyan X-ray shader** (`#4fd1e8` rim, `transparent: true`, additive/depthWrite false) revealing glowing pale-blue/white bones (`#bceeff`) and solid hero organs (`#ff5a76` brain/heart, `#d92638` arteries).
   - Transition trick seen in `ref_02` (#4, #11): circular X-ray lens fade or rapid match-cut from exterior character into X-ray skeleton.
3. **World C — Macro Inside the Body:**
   - Camera flies *inside* the cranial cavity / vessel / tissue space.
   - Deep anatomical background (`#081426` for CSF/neural or `#2b0710` for vascular), emissive particles (`#4fd1e8` cyan CSF waves, `#ff9f43` metabolic waste / `#c82838` red cells), exponential fog + ACES Filmic tone mapping.

## 3. Lighting Presets
| Preset | Key Light | Fill / Rim | Atmosphere |
|---|---|---|---|
| `room-late-night` | `#ffd9ae` (warm desk lamp, `2.0`) | `#5a86d6` (cool moonlight rim, `1.1`) | Soft exponential fog `#0d1322` |
| `clinical-day` | `#fff2dc` (soft overhead, `2.1`) | `#8ecae6` (cyan-blue studio bounce, `0.9`) | Clean crisp shadows |
| `xray-stage` | `#bceeff` (subtle top directional, `1.0`) | `#4fd1e8` Fresnel rim shader | Dark void `#050b16`, emissive organs |
| `macro-brain` | `#7ef9ff` (pulsing fluid point light, `2.4`) | `#ff6b8b` warm tissue bounce (`0.9`) | Deep `#061120` fog + glowing particles |

## 4. Camera Rules (`shot-director`)
- **Never static:** Every single shot continuously pushes in (`dolly +10–25%`), smoothly orbits (`≤ 20°`), or glides along a spline (`macro fly-through`).
- **Framing for 9:16:** Keep hero subject centered in upper-middle `20%–68%` Y so top UI & bottom captions (`72%–82%` Y) never collide with faces or key props.
- **Hard cuts only:** Cut cleanly right before each spoken clause; shrink shot duration (`0.8–1.6 s`) at the climax, hold slightly longer (`2.5–3.2 s`) on key X-ray reveals.
- **Frame 0 is the thumbnail:** Open immediately on a visually intriguing, well-lit composition.

## 5. Captions & On-Screen Packaging (Measured from `ref_01–03`)
- **Subtitles:** Lower-center (`~74%` height), `1–3` words per beat (sentence case or punchy highlight), bold `800–900` weight sans-serif, pure white `#ffffff` with thick black outline (`6–8 px` stroke + soft drop shadow), highlighted key word in `#ffd43b` yellow.
- **Callout Labels:** Small dark pills (`rgba(10,16,28,0.85)`, crisp border) only for short scientific terms/counters (`CSF WAVE`, `FOCUS DROP`), never overlapping the face.
- **No Gore:** Represent danger, waste, or shutdown using glowing red/amber pulses, constricting pupils, or X-ray overlays — never wounds.

## 6. Script & Audio Rules
- **Loudness target:** `-12.5 dBFS` mastered stereo audio (`44.1 kHz` / `48 kHz`).
- **Narration:** Brisk, conversational US male TTS (`am_michael` via Kokoro), ~`80–100` words for `32–36 s` (~`70–75%` voice occupancy).
- **Narrative Arc:**
  1. **Hook (0–3.5 s):** Immediate shocking physical consequence (*"If you skip sleep, your brain literally tries to wash itself while you're still awake."*).
  2. **Mechanism (3.5–14 s):** Normal night cleaning — CSF waves flush waste during deep sleep.
  3. **The Twist / Climax (14–26 s):** Sleep deprivation triggers emergency CSF waves *mid-day* during micro-lapses — pupils shrink, heart slows, focus blacks out as fluid pushes out.
  4. **Recovery & Loop (26–34 s):** Focus snaps back and fluid rushes back in — looping back to why zoning out happens.
- **Music & SFX:** Low atmospheric tension pulse bed (`-22 dBFS` under voice) + subtle soft transition whooshes, low thumps on X-ray reveals, and soft pops on callouts.
