# Changelog

## 0.2.2 — Phase 2C Moments Together (2026-12-14)

- Take or import photographs (multi-select), create albums, captions, stories, dates, loved-one labels, and accessible descriptions.
- Durable originals in document `media/photos/` + SQLite v3 (`photo_albums` / `photo_memories`); browse thumbnails via `expo-image-manipulator`.
- Favorites, search, album filter, full-size view, original export; no social posting.
- Docs: `PHASE_2C_REPORT.md`, updated local storage architecture.

## 0.2.1 — Phase 2B My Video Memories (2026-12-14)

- Camera record (quality options, front/back) and library import for video memories.
- Durable video files in document `media/video/` + SQLite `video_memories` (DB v2); native thumbnails.
- Library: search, favorites, playback (`expo-video`), metadata edit, delete, original export.
- Honest local-only storage status; Home/Create/Memories entry points; no social posting.
- Docs: `PHASE_2B_REPORT.md`, updated local storage architecture.

## 0.2.0 — Phase 2A My Voice Journal (2026-12-14)

- Real microphone recording with pause/resume/stop, timer, and level meter.
- Durable voice files in document `media/voice/` + SQLite metadata (`expo-audio`, `expo-file-system`, `expo-sqlite`).
- Library: search, favorites, playback (seek + speed), metadata edit, delete, original export (`expo-sharing` / web download).
- Honest local-only storage status; Home recent list includes real voice memories.
- Docs: `PHASE_2_PLAN.md`, `PHASE_2A_REPORT.md`, `LOCAL_STORAGE_ARCHITECTURE.md`.

## 0.1.1 — Phase 1 audit corrections (2026-12-14)

- Fix web hydration: `app/+html.tsx` now renders SDK 58 `useServerDocumentContext()` `headNodes` / `bodyNodes` so client JS loads.
- Membership placeholder shows approved Forever / Forever Plus prices (read-only; payments still off).
- Align module names: My Forever Keepsakes, Gift a Membership, Membership and Pricing; trees entitlement copy clarified.
- Web tab icon glyph fallback; FeatureLink web underline reset.
- Docs: TESTING, KNOWN_ISSUES, DECISIONS, PHASE_1_AUDIT updates.

## 0.1.0 — Phase 1 Foundation (complete — 2026-12-14)

Merged to `main` via [PR #1](https://github.com/katrusiafritzky/forever-in-my-heart/pull/1). Next: Phase 2 voice record → save → reopen → play → export (after founder approval).

- Scaffold Expo SDK 58 (React Native) with Expo Router and TypeScript at repo root.
- Brand tokens: Signature Sage, Deep Forest, Warm Ivory, Muted Gold, Warm Charcoal; optional Dusty Rose unused in UI chrome.
- Exact copy: Forever in My Heart; Your Story Matters.; Because love never says goodbye. (no ®).
- Welcome screen with local demo, accessibility entry, Our Story link; sign-in disabled stub.
- Home with quick-record stub, synthetic recent memories, feature shortcuts, local-only backup status.
- Tabs: Home, Memories, Create, Loved Ones, Account.
- Settings: text size, high contrast, reduced motion (AsyncStorage); captions / privacy / account deletion stubs.
- Our Story mission + consented-story placeholder.
- Placeholder routes for all remaining blueprint screens.
- Modular `MemoryRepository` with `SyntheticMemoryRepository`.
- Docs: README, DEVELOPMENT_PROGRESS, CHANGELOG, DECISIONS, TESTING, KNOWN_ISSUES, `.env.example`.
- Cursor rule for non-negotiables; blueprint and wireframes copied under `docs/` and `design/`.
