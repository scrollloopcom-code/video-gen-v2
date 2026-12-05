# Step 3 — Shoot a 10-Second Demo First

1. Scaffold: `npm run new -- <slug> [--style <id>]`
2. Write `projects/<slug>/script.json` → run `npm run audio -- <slug>`
3. Read `src/core/API.md` + chosen `styles/<id>/STYLE.md` and implement `projects/<slug>/scene.js` using `@core/studio.js` and `@core/realism.js`.
4. Run `npm run check -- <slug> --demo` and `npm run demo:preview -- <slug>`.

**Before showing anything, inspect `projects/<slug>/renders/contact_sheet.png` against `styles/<id>/style-sheet.png` and fix any mismatch.**
