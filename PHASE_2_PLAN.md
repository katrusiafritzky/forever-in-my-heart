# Phase 2 Plan — Forever in My Heart

**Created:** 2026-12-14  
**Authority:** `docs/BLUEPRINT.md` + founder Phase 2 brief  
**Cost policy:** $0 additional spend (no EAS cloud, paid APIs, payments, or partners)

## Phase 1 readiness gate

| Check | Result |
|---|---|
| Foundation shell, branding, navigation | **PASS** |
| Phase 1 audit P0 web hydration fix (`+html.tsx` bodyNodes) | **PASS** (in working tree → checkpoint before 2A) |
| Membership prices read-only; payments off | **PASS** |
| Uncommitted Phase 1.1 corrections | Present — **Git checkpoint required before 2A code** |
| Critical blockers for starting 2A | **None** |
| Founder device smoke (iOS/Android) | **NOT TESTED** — not a code blocker; required for final 2A acceptance sign-off |

**Verdict (original):** Proceed with **Phase 2A** first. Stop for approval before each later milestone.  
**Status (2026-12-14):** 2A–2E proceeded · 2F implemented — **stop for founder approval before 2G**.

## Milestone sequence (stop after each)

| ID | Milestone | Gate |
|---|---|---|
| **2A** | My Voice Journal — record, save, reopen, play, export original | **Accepted** |
| **2B** | My Video Memories | **Accepted (proceeded)** |
| **2C** | Moments Together (photos) | **Accepted (proceeded)** |
| **2D** | Letters From My Heart | **Accepted (proceeded)** |
| **2E** | The Soundtrack of My Life | **Accepted (proceeded)** |
| **2F** | My Private Memory Vault | **Implemented — awaiting founder approval** |
| **2G** | Phase 2 audit | Founder approval before Phase 3 |

## Phase 2A technical approach

### Dependencies (Expo SDK 58, via `npx expo install`)

| Package | Purpose |
|---|---|
| `expo-audio` | Microphone record / pause / play |
| `expo-file-system` | Durable document-directory storage; verify bytes |
| `expo-sqlite` | Local metadata database |
| `expo-sharing` | Export original audio via system share sheet |

### Architecture

- Persist audio under app **document** directory (not cache): `.../media/voice/{uuid}.{ext}`
- Metadata in SQLite (`voice_recordings` table): id, title, description, category, lovedOneLabel, durationMs, mimeType, fileName, byteSize, favorite, createdAt, updatedAt, storageStatus
- Staged save: write/move file → verify exists/size → insert metadata; recover orphan drafts on launch
- Repository interface extended for voice CRUD without activating cloud
- Home “recent memories” prefers real voice rows when present; keep synthetic fixtures for other kinds until later milestones
- Accurate status copy: **Saved on this device** / **Not backed up to cloud**

### Platform notes

| Platform | Recording | Playback | Export | Notes |
|---|---|---|---|---|
| iOS / Android (Expo Go) | Primary | Primary | Share sheet | Full 2A acceptance target |
| Web | Feature-detect | Where supported | Download where supported | Document limitations; no fake success |

### Non-goals for 2A

- Cloud sync, auth, payments, transcription claims, letters/music beyond current milestones, vault ZIP archives

## Documentation deliverables for 2A

- `PHASE_2A_REPORT.md`
- `LOCAL_STORAGE_ARCHITECTURE.md` (voice-first; expandable)
- Updates: `DEVELOPMENT_PROGRESS.md`, `CHANGELOG.md`, `DECISIONS.md`, `TESTING.md`, `KNOWN_ISSUES.md`, `README.md`

## Acceptance (2A)

User can: open app → Voice Journal → record → save → force-close → reopen → find → play → export original → open outside app. Also exercise permission denial, interruption, and failure messaging honestly.
