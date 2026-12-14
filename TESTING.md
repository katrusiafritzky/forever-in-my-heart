# Testing — Forever in My Heart

## Automated (agent / CI)

| Command | Result (Phase 2 branch) |
|---|---|
| `npm run typecheck` | **Passed** |
| `npm run lint` | **Passed** |
| `npx expo export --platform web` | **Passed** (voice routes use client-only audio UI) |

## Phase 2 — Voice journal manual acceptance (founder device)

Use **Expo Go** or a development build on a physical phone. Web can smoke UI but is **not** the acceptance platform for microphone persistence.

### Setup

```bash
npm install
npm run start
```

Scan QR for Expo Go (iOS/Android) or press `i` / `a` on a machine with simulators.

### Critical path

1. **Home → Quick record** — opens My Voice Journal and starts recording (or tap Record).
2. Speak briefly → **Pause** → **Resume** → **Stop**.
3. Enter title/description → **Save to device**.
4. **Force-close** the app completely (swipe away).
5. Reopen → **Memories** or **My Voice Journal** → open the saved recording.
6. **Play** — audio plays.
7. **Export original audio** — share/save; open the file in another app (Voice Memos, Files, etc.) and confirm it plays **outside** Forever in My Heart.

### Metadata

8. Edit title/description on the recording screen → **Save details** → reopen screen — text updated; audio unchanged.

### Permissions / errors

9. Deny microphone once — app shows a clear message (no fake success).
10. **Airplane mode** — record, save, reopen, play, export while offline (no cloud required).

### Regression

11. Welcome, tabs, Settings accessibility, Our Story, and non-voice placeholders still work.
12. No sign-in, billing, or cloud upload prompts.

## Platforms

| Platform | Agent automated | Founder acceptance |
|---|---|---|
| iOS (Expo Go / device) | Not run on Linux agent | **Recommended** |
| Android (Expo Go / device) | Not run on Linux agent | **Recommended** |
| Web | UI/export fallback only | Optional smoke; mic/browser limits vary |

## Not in this milestone

- Video, letters, vault export ZIP, cloud backup
- Automated mic integration tests (use manual steps above)