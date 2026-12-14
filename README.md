# Forever in My Heart

Private home for authentic memories. **Your Story Matters.** / **Because love never says goodbye.**

**Phase 2F — Private Memory Vault** is implemented locally (**0.2.5**): unified local library, search/filters, storage usage, index + item exports. Phases 2A–2E are also live. **No cloud, no paid essential exports, no ZIP restore yet (Phase 3).** Please complete the device checklist in `PHASE_2F_REPORT.md` before approving Phase 2G. Plan: `PHASE_2_PLAN.md`.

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
| Home (shortcuts, recent memories, backup status) | Complete — voice + video entry points live |
| Tabs: Home · Memories · Create · Loved Ones · Account | Complete |
| Our Story & Inspiration | Complete — consented founder story still placeholder |
| Settings (text size, contrast, reduced motion) | Complete locally — captions / deletion stubs |
| My Voice Journal (2A) | Complete — local record / save / play / export |
| My Video Memories (2B) | Complete — local record / import / play / export |
| Moments Together (2C) | Complete — local take / import / albums / export |
| Letters From My Heart (2D) | Complete — local write / draft / attach / export |
| The Soundtrack of My Life (2E) | Complete — collections / links / dedications / export |
| Private Memory Vault (2F) | Complete — local library / search / export index |
| Later Phase 2+ feature screens | Reachable placeholders |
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
