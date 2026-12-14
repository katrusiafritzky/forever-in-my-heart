# Known issues

## Phase 2D

- Full letter acceptance (draft recovery / PDF export outside app) needs founder Expo Go testing.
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

- Music soundtrack, vault ZIP — later Phase 2 milestones.
- Letter email / scheduled / legacy delivery — later (security + legal).
- Sign-in, cloud backup, quotas, payments — Phase 3+.
- Living Legacy Trees planting — Phase 5 / partner approval.
- Founder personal story — pending consent.

## Resolved

- Web non-interactive HTML (SDK 58 `+html.tsx` missing `bodyNodes`) — fixed in 0.1.1.
- Phase 2B Video Memories placeholder — replaced in 0.2.1.
- Phase 2C Moments Together placeholder — replaced in 0.2.2.
- Phase 2D Letters placeholder — replaced in 0.2.3.

## Do not interpret as bugs

- “Not backed up to cloud” on saved voice/video/photo/letter memories (accurate until Phase 3).
- “Delivery not available yet” on Letters (accurate until Phase 7+).
- Membership prices visible without checkout.
- Later Phase 2 screens remain placeholders until approved.
