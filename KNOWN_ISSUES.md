# Known issues — Phase 1

## By design / deferred

- Voice / video / photo capture not implemented (Phase 2).
- No SQLite or durable media files yet — synthetic in-memory fixtures only.
- Sign-in, account deletion, cloud backup, quotas, and payments are stubs or placeholders.
- Living Legacy Trees show no live planting status; partner adapter disabled.
- Founder personal story not included pending consent.
- Design reference images from START_HERE `design/` kit were not provided; wireframes HTML used instead.
- Default Expo placeholder app icons / splash still in use (branded assets later).

## Platform / tooling

- iOS Simulator not available on this Linux agent environment.
- EAS cloud builds intentionally unused ($0 policy).
- `expo-symbols` icons may fall back differently across iOS / Android / web.

## Do not interpret as bugs

- Disabled “Sign in later” control on Welcome.
- “Quick record” routing to a placeholder screen.
- Backup status always “local only / not connected.”
