# Testing — Phase 1

Phase 1 Foundation accepted and merged to `main` on **2026-12-14**. Audit corrections for web hydration and pricing clarity applied **2026-12-14** (post-audit). Phase 2 will add media acceptance tests.

## Commands run in this environment

| Command | Expected | Result |
|---|---|---|
| `npm run typecheck` | Exit 0 | **Passed** (2026-12-14, Expo SDK 58 / tsc) |
| `npm run lint` | Exit 0 | **Passed** (`expo lint`) |
| `npx expo-doctor` | 20/20 | **Passed** (2026-12-14 audit + retest after `+html.tsx` fix) |
| `npx expo export --platform web` | Exit 0 | **Passed** (0.1.1) — 29 routes; HTML includes `/_expo/static/js/web/*.js` via `bodyNodes` |
| Web interactive smoke (localhost) | Hydrate + navigate | **Passed** (2026-12-14) — Enter local demo → Home; synthetic memories + local backup; Membership prices visible |

## Critical web note (SDK 58)

Custom `app/+html.tsx` **must** render `useServerDocumentContext()` `headNodes` and `bodyNodes`. Omitting `bodyNodes` ships HTML with **no client JS** — CTAs and synthetic data never hydrate. Fixed 2026-12-14.

## Manual smoke (local)

1. `npm run start` → open **web** (`w`).
2. Welcome shows brand, taglines, Enter local demo, Accessibility, Our Story, disabled Sign in later.
3. **Enter local demo** navigates to Home (requires client hydration).
4. Home lists synthetic memories; backup status shows local-only message; Quick record opens voice **placeholder**.
5. Each tab opens; Memories feature directory links resolve to labeled placeholders.
6. Membership shows **read-only** approved prices with payments disabled.
7. Settings: change text size / contrast / reduced motion; reload — preferences persist on device/browser storage.
8. Confirm no network calls to billing or cloud APIs (Phase 1 has none wired).

## Platforms

| Platform | Phase 1 status |
|---|---|
| Web (Expo) | Smoke target — retest after `+html.tsx` hydration fix |
| Android (Expo Go) | **Requires founder device** — not claimed passed here |
| iOS (Expo Go / Simulator) | **Requires founder device / Xcode** — not claimed passed here |

## Not tested (out of Phase 1)

- Microphone / camera permissions
- Media save, reopen, playback, export
- Airplane-mode media durability
- Auth, cloud upload, payments
