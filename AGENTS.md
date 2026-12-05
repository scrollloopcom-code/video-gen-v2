# Video Gen v2

Follow `.agents/rules/video-workflow.md` strictly:
- Isolate every video inside `projects/<slug>/` (`npm run new -- <slug>`). Never modify root engine files per video.
- Start with `/grill-me` intake (`styles/CATALOG.md`), save tokens by reading `src/core/API.md` + only the chosen `styles/<id>/STYLE.md`.
- Pipeline: `npm run audio -- <slug>` → `npm run check -- <slug> --demo` → Critic QA → `npm run final -- <slug>`.
