# Known issues — Phase 1

## By design / deferred

- Voice / video / photo capture not implemented (Phase 2).
- No SQLite or durable media files yet — synthetic in-memory fixtures only.
- Sign-in, account deletion, cloud backup, quotas, and payments are stubs or placeholders.
- Membership screen lists approved prices as **read-only**; checkout remains disabled.
- Living Legacy Trees show no live planting status; partner adapter disabled.
- Founder personal story not included pending consent.
- Design reference images from START_HERE `design/` kit were not provided; wireframes HTML used instead.
- Default Expo placeholder app icons / splash still in use (branded assets later).

## Resolved (2026-12-14 audit corrections)

- **Web non-interactive / missing JS:** custom `app/+html.tsx` omitted SDK 58 `useServerDocumentContext()` `bodyNodes` (and `headNodes`). Pages SSR’d without client bundles. Fixed by rendering document context nodes per Expo Router docs.

## Platform / tooling

- iOS Simulator / Android Emulator may be unavailable depending on local tooling; use Expo Go on a physical device when possible.
- EAS cloud builds intentionally unused ($0 policy).
- Tab icons use `expo-symbols` on native and a simple glyph fallback on web.
- GitHub repository visibility may be public; blueprint prefers private — owner action to confirm.

## Do not interpret as bugs

- Disabled “Sign in later” control on Welcome.
- “Quick record” routing to a placeholder screen.
- Backup status always “local only / not connected.”
- Membership prices visible without a working pay button.
