# Forever in My Heart

Private home for authentic memories. **Your Story Matters.** / **Because love never says goodbye.**

**Phase 1 Foundation is complete** (merged 2026-12-14; audit corrections **0.1.1**). This repo is an Expo + Router + TypeScript shell with brand tokens, accessible navigation, Welcome / Home / Our Story, local accessibility settings, and clearly labeled placeholders. **No cloud, billing, or real media capture yet** — Phase 2 starts with the voice record → export milestone only after explicit founder approval. See `PHASE_1_AUDIT.md`.

Planning authority: [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md). Wireframes: [`design/screens.html`](design/screens.html). Progress: [`DEVELOPMENT_PROGRESS.md`](DEVELOPMENT_PROGRESS.md).

## Requirements

- Node.js LTS (tested with Node 22)
- npm
- Git
- Expo Go (optional, for device preview) or a browser for web

## Run locally ($0)

```bash
npm install
npm run start          # Expo dev server — then press w / i / a
npm run web            # web only
npm run typecheck      # TypeScript
npm run lint           # ESLint via expo lint
```

Do **not** run EAS cloud builds or paid services unless the founder approves spend.

## What’s shipped (Phase 1 complete)

| Area | Status |
|---|---|
| Welcome (brand, local demo, accessibility entry) | Complete — sign-in stub disabled |
| Home (shortcuts, synthetic recent memories, backup placeholder) | Complete — quick record is a stub |
| Tabs: Home · Memories · Create · Loved Ones · Account | Complete |
| Our Story & Inspiration | Complete — consented founder story still placeholder |
| Settings (text size, contrast, reduced motion) | Complete locally — captions / deletion stubs |
| Phase 2+ feature screens | Reachable placeholders only |
| Voice record / save / play / export | **Next (Phase 2)** |
| Auth, cloud backup, payments | **Not built** |

## Docs

- [`DEVELOPMENT_PROGRESS.md`](DEVELOPMENT_PROGRESS.md)
- [`CHANGELOG.md`](CHANGELOG.md)
- [`DECISIONS.md`](DECISIONS.md)
- [`TESTING.md`](TESTING.md)
- [`KNOWN_ISSUES.md`](KNOWN_ISSUES.md)
- [`.env.example`](.env.example)

## License

See [`LICENSE`](LICENSE). Product naming and trademark review remain owner actions per the blueprint.
