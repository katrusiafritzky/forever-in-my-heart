# Known issues

## Phase 2 voice — limitations

- **Web recording** depends on browser `MediaRecorder` support; export uses download fallback instead of native share on some browsers. Web stores voice **metadata in AsyncStorage** (SQLite is native only). Founder acceptance should use **iOS or Android device**.
- **Expo Go** is sufficient for this milestone ($0); background recording is disabled by design.
- **Force-close / persistence** not verified in the cloud agent environment — founder must run acceptance on a physical device.
- Edge cases (phone call interruption, very low storage, failed disk write) show errors where possible but are not exhaustively automated.
- Recordings missing on disk are hidden from lists (metadata/file mismatch).
- No delete-recording UI yet (future enhancement).

## Still deferred (by design)

- Video, letters, photos, vault ZIP, cloud backup, auth, payments, trees/partners.
- Sign-in and account deletion stubs.
- Founder personal story placeholder.
- Default Expo placeholder icons/splash.

## Platform / tooling

- iOS Simulator unavailable on Linux cloud agents.
- EAS cloud builds unused ($0 policy).
- `expo-symbols` tab icons may differ per platform.

## Not bugs

- Backup status remains local-only (Phase 3 cloud).
- Non-voice features still labeled placeholders.