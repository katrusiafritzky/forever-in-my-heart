# Known issues

## Phase 2F

- Full vault acceptance needs founder Expo Go testing.
- Complete ZIP backup/restore is intentionally not available (Phase 3).
- Vault labels are overlays; feature screens remain the place for deep edits.
- Storage directory sizes may be approximate on some platforms/web.

## Phase 2E

- Spotify playlist sync / API is intentionally unavailable.
- Opening music links depends on device apps/browser availability.
- Voice dedication uses a file picker (not an inline recorder).

## Phase 2D

- Voice attach uses a file picker (does not open Voice Journal recorder inline).
- Web print/PDF and document pick are best-effort.
- Delivery features are intentionally unavailable (not a bug).

## Phase 2C

- Web camera/import is best-effort; prefer iOS/Android.
- Memory date is free-text `YYYY-MM-DD` (no calendar picker yet).
- Loved-one field is free text until Loved Ones collections ship.
- Default Expo icons/splash still in use.

## Phase 2B

- Web video capture is not primary; import/playback/export are best-effort on web.
- Video thumbnails are native-only (skipped on web).
- Pause-while-recording depends on platform; Stop is always available.

## Phase 2A

- Web recording/export is best-effort; prefer iOS/Android for reliability.
- Level meter is metering-based, not a full waveform.

## By design / deferred

- Complete ZIP backup/restore + cloud sync — Phase 3.
- Spotify API playlist sync — future provider approval.
- Letter email / scheduled / legacy delivery — later (security + legal).
- Sign-in, quotas, payments — Phase 3+.
- Living Legacy Trees planting — Phase 5 / partner approval.
- Founder personal story — pending consent.

## Resolved

- Web non-interactive HTML (SDK 58 `+html.tsx` missing `bodyNodes`) — fixed in 0.1.1.
- Phase 2B Video Memories placeholder — replaced in 0.2.1.
- Phase 2C Moments Together placeholder — replaced in 0.2.2.
- Phase 2D Letters placeholder — replaced in 0.2.3.
- Phase 2E Soundtrack placeholder — replaced in 0.2.4.
- Phase 2F Vault/Storage placeholders — replaced in 0.2.5.

## Do not interpret as bugs

- “Not backed up to cloud” on saved memories (accurate until Phase 3).
- “Delivery not available yet” on Letters (accurate until Phase 7+).
- No commercial music files inside the app (by design / copyright).
- Membership prices visible without checkout.
- Later Phase 2 screens remain placeholders until approved.
