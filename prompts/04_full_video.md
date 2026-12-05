# Production — Full Video From `projects/<slug>/`

1. Expand `projects/<slug>/scene.js` to full `duration` from `loadProjectTiming()`.
2. Run `npm run check -- <slug>` and inspect `projects/<slug>/renders/contact_sheet.png` (+ Critic QA).
3. Once `0 CRITICAL ISSUES`, run `npm run final -- <slug>` → `projects/<slug>/renders/final.mp4`.
