# Known issues

## Phase 2B

- Full video acceptance (force-close / export outside app) needs founder Expo Go testing.
- Web video capture is not primary; import/playback/export are best-effort on web.
- Thumbnails are native-only (skipped on web).
- Pause-while-recording depends on platform; Stop is always available.
- Loved-one field is free text until Loved Ones collections ship.
- Default Expo icons/splash still in use.

## Phase 2A

- Web recording/export is best-effort; prefer iOS/Android for reliability.
- Level meter is metering-based, not a full waveform.

## By design / deferred

- Photos, letters, music soundtrack, vault ZIP — later Phase 2 milestones.
- Sign-in, cloud backup, quotas, payments — Phase 3+.
- Living Legacy Trees planting — Phase 5 / partner approval.
- Founder personal story — pending consent.

## Resolved

- Web non-interactive HTML (SDK 58 `+html.tsx` missing `bodyNodes`) — fixed in 0.1.1.
- Phase 2B Video Memories placeholder — replaced in 0.2.1.

## Do not interpret as bugs

- “Not backed up to cloud” on saved voice/video memories (accurate until Phase 3).
- Membership prices visible without checkout.
- Later Phase 2 screens remain placeholders until approved.
