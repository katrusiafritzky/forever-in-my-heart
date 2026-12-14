# Decision log

## D-001 — Phase 1 before voice milestone

**Decision:** Ship accessible navigation shell first; voice record/save/play/export is Phase 2.  
**Why:** Aligns with blueprint phases and CURSOR_FIRST_PROMPT; START_HERE’s acceptance test remains the first *product* milestone after foundation.  
**Date:** 2026-12-14 (founder approved).

## D-002 — Welcome / Settings depth

**Decision:** Welcome and Settings ship local demo + accessibility only; sign-in and account deletion stay stubs.  
**Date:** 2026-12-14 (founder approved).

## D-003 — App location

**Decision:** App lives at repository root (dedicated repo).  
**Date:** 2026-12-14 (founder approved).

## D-004 — Design kit

**Decision:** Proceed without image kit; use blueprint + `design/screens.html` + palette. Written requirements override any future image errors.  
**Date:** 2026-12-14 (founder approved).

## D-005 — Expo SDK

**Decision:** Pin Expo SDK **58** (verified via `npx expo@latest --version` → 58.1.x at scaffold time). Use `npx expo install` for compatible modules.  
**Date:** 2026-12-14.

## D-006 — $0 spend

**Decision:** No EAS cloud builds, paid APIs, or store accounts for Phase 1. Local Expo Go / web only.  
**Date:** 2026-12-14 (founder approved).

## D-007 — Synthetic repository interface

**Decision:** Screens depend on `MemoryRepository`; Phase 1 uses in-memory synthetic fixtures so Phase 2 can swap SQLite + document storage without rewriting UI.  
**Date:** 2026-12-14.

## D-008 — Phase 1 complete; proceed to Phase 2

**Decision:** Founder accepted Phase 1 (“finish it off”). PR #1 merged to `main` on 2026-12-14. Next work is Phase 2 voice record → save → reopen → play → export only — **after explicit founder approval** and Phase 1 audit corrections.  
**Date:** 2026-12-14 (founder directed).

## D-009 — SDK 58 Root HTML must include document context nodes

**Decision:** Custom `app/+html.tsx` must call `useServerDocumentContext()` and render `htmlAttributes`, `bodyAttributes`, `headNodes`, and `bodyNodes`.  
**Why:** Expo Router SDK 58 injects JS bundles and styles through `bodyNodes`/`headNodes`. Omitting them produced non-interactive static HTML (Phase 1 audit P0).  
**Date:** 2026-12-14.

## D-010 — Membership shows read-only approved prices

**Decision:** Membership placeholder lists Forever / Forever Plus prices and tree entitlement notes without enabling checkout.  
**Why:** Audit required approved prices reflected on existing pricing screens while keeping payments disabled.  
**Date:** 2026-12-14.

## D-011 — Phase 2A uses expo-audio + SQLite + document directory

**Decision:** Implement voice with `expo-audio` (SDK 58), metadata in `expo-sqlite`, originals under document `media/voice/`, export via `expo-sharing`.  
**Why:** Matches blueprint local-first durable storage; avoids cache eviction; keeps cloud/billing off.  
**Date:** 2026-12-14.

## D-012 — Phase 2B uses expo-camera + expo-video + document directory

**Decision:** Implement video with `expo-camera` (record), `expo-image-picker` (import), `expo-video` (playback), `expo-video-thumbnails` (native thumbs), SQLite `video_memories` v2, originals under document `media/video/`.  
**Why:** Same local-first pattern as 2A; no cloud; no social share-to-feed features.  
**Date:** 2026-12-14.

## D-013 — Phase 2C photos use image-picker + manipulator + albums

**Decision:** Implement Moments Together with `expo-image-picker` (capture + multi-import), `expo-image-manipulator` (browse thumbs only), SQLite v3 albums/photos, originals under document `media/photos/`.  
**Why:** Preserve original image quality; keep private local-first storage; albums organize without cloud.  
**Date:** 2026-12-14.

## D-014 — Phase 2D letters are local text + attachments; no delivery

**Decision:** Letters store body text in SQLite; attachments under `media/letters/`; export via text + `expo-print` PDF; dictation via system keyboard; delivery/scheduling/legacy release stay unavailable with clear UI copy.  
**Why:** Matches ethics (private memories, no premature delivery claims) and $0 local-first policy.  
**Date:** 2026-12-14.

## D-015 — Phase 2E soundtrack stores metadata/links only for commercial music

**Decision:** Soundtrack collections store titles/artists/HTTPS service links + personal dedication media; never download or redistribute copyrighted commercial audio; no Spotify API until approved.  
**Why:** Copyright-safe, $0, private local-first music memory feature.  
**Date:** 2026-12-14.

## D-016 — Phase 2F vault aggregates locals; ZIP restore waits for Phase 3

**Decision:** Private Memory Vault reads existing Phase 2 repositories, adds optional vault meta overlays, exports index/individual originals, and documents ZIP architecture without claiming restore/backup completeness.  
**Why:** Gives a unified library now while keeping cloud/ZIP restore honest for Phase 3.  
**Date:** 2026-12-14.
