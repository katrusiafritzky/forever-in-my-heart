# Testing — Phase 1

Phase 1 Foundation accepted and merged to `main` on **2026-12-14**. Retest these commands on `main` after doc updates; Phase 2 will add media acceptance tests.

## Commands run in this environment

| Command | Expected | Result |
|---|---|---|
| `npm run typecheck` | Exit 0 | **Passed** (2026-12-14, Expo SDK 58 / tsc) |
| `npm run lint` | Exit 0 | **Passed** (`expo lint`) |
| `npx expo export --platform web` | Exit 0 | **Passed** — 29 static routes exported |

## Manual smoke (local)

1. `npm run start` → open **web** (`w`).
2. Welcome shows brand, taglines, Enter local demo, Accessibility, Our Story, disabled Sign in later.
3. Home lists synthetic memories; Quick record opens voice **placeholder**.
4. Each tab opens; Memories feature directory links resolve to labeled placeholders.
5. Settings: change text size / contrast / reduced motion; reload — preferences persist on device/browser storage.
6. Confirm no network calls to billing or cloud APIs (Phase 1 has none wired).

## Platforms

| Platform | Phase 1 status |
|---|---|
| Web (Expo) | Primary smoke target in CI/agent Linux |
| Android (Expo Go) | Not exercised in this agent VM unless device available |
| iOS (Expo Go / Simulator) | Requires macOS — **untested** here |

## Not tested (out of Phase 1)

- Microphone / camera permissions
- Media save, reopen, playback, export
- Airplane-mode media durability
- Auth, cloud upload, payments
