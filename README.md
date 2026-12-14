# Forever in My Heart

Private home for authentic memories. **Your Story Matters.** / **Because love never says goodbye.**

This repository is the **Phase 1 Foundation** shell: Expo + Router + TypeScript, brand tokens, accessible navigation, Welcome / Home / Our Story, local accessibility settings, and clearly labeled placeholders for later phases. **No cloud, billing, or real media capture.**

Planning authority: [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md). Wireframes: [`design/screens.html`](design/screens.html).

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

Do **not** run EAS cloud builds or paid services for Phase 1.

## What’s in Phase 1

| Area | Status |
|---|---|
| Welcome (brand, local demo, accessibility entry) | Built — sign-in stub disabled |
| Home (shortcuts, synthetic recent memories, backup placeholder) | Built — quick record is a stub |
| Tabs: Home · Memories · Create · Loved Ones · Account | Built |
| Our Story & Inspiration | Built — consented founder story still placeholder |
| Settings (text size, contrast, reduced motion) | Built locally — captions / deletion stubs |
| Phase 2+ feature screens | Reachable placeholders only |
| Voice record / save / play / export | **Not built** (Phase 2) |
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
