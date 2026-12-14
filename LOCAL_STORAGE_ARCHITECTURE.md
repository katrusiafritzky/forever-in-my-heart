# Local storage architecture — Forever in My Heart

**Status:** Phase 2A (voice) + 2B (video) + 2C (photos) implemented · expandable for later media types  
**Cost:** Local-only · $0 cloud

## Principles

1. **Memories are private by default** — no automatic uploads.
2. **Durable local storage** — app document directory, not temporary cache.
3. **Metadata in SQLite** — file paths + titles/descriptions; original media bytes stay in files.
4. **Honest status labels** — never claim cloud backup when only local.
5. **Safe saves** — stage/verify file bytes before committing metadata; avoid silent discards.
6. **Exports are originals** — metadata edits never rewrite audio/video/photo bytes.

## Layout (device)

```
<documentDirectory>/
  media/
    voice/           # Saved voice originals (Phase 2A)
    voice-drafts/    # Reserved for crash-recovery drafts
    video/           # Saved video originals (Phase 2B)
    video-thumbs/    # Generated thumbnails (Phase 2B, native)
    photos/          # Saved photo originals (Phase 2C)
    photo-thumbs/    # Browse thumbnails (Phase 2C; originals untouched)
  SQLite: fimh_local.db
```

## Database

- Engine: `expo-sqlite`
- Database name: `fimh_local.db`
- Versioning: `PRAGMA user_version`

### `voice_recordings` (v1)

| Column | Purpose |
|---|---|
| `id` | Stable UUID-like key |
| `title`, `description`, `category`, `loved_one_label` | Editable metadata |
| `duration_ms`, `mime_type`, `file_name`, `relative_path`, `byte_size` | File facts |
| `favorite` | Boolean |
| `created_at`, `updated_at` | ISO timestamps |
| `storage_status` | `saved_on_device` \| `export_completed` \| `export_failed` |

### `video_memories` (v2)

| Column | Purpose |
|---|---|
| `id` | Stable UUID-like key |
| `title`, `description`, `category`, `loved_one_label` | Editable metadata |
| `duration_ms`, `mime_type`, `file_name`, `relative_path`, `thumb_file_name`, `byte_size` | File facts |
| `favorite` | Boolean |
| `source` | `recorded` \| `imported` |
| `quality` | Optional capture quality label |
| `created_at`, `updated_at` | ISO timestamps |
| `storage_status` | `saved_on_device` \| `export_completed` \| `export_failed` |

## Voice save flow (2A)

1. Record with `expo-audio` into **document** directory (`directory: 'document'`).
2. On Save: move/copy into `media/voice/{id}{ext}`.
3. Verify `exists` and `size > 0`.
4. Insert SQLite row in a transaction.
5. If metadata insert fails, delete the new file (no orphan without a row when possible).

## Video save flow (2B)

1. Record with `expo-camera` (cache/temp) **or** import via `expo-image-picker`.
2. On Save: copy/move into `media/video/{id}{ext}`.
3. Verify `exists` and `size > 0`.
4. Best-effort thumbnail into `media/video-thumbs/{id}.jpg` (native only).
5. Insert SQLite row in a transaction; roll back file/thumb on metadata failure.

## Photo save flow (2C)

1. Capture or import via `expo-image-picker` (multi-select supported).
2. On Save: copy/move each original into `media/photos/{id}{ext}`.
3. Verify `exists` and `size > 0`.
4. Create browse thumbnail via `expo-image-manipulator` into `media/photo-thumbs/{id}.jpg`.
5. Insert SQLite row(s); optional `album_id` link; roll back files on metadata failure.

### `photo_albums` / `photo_memories` (v3)

| Table | Purpose |
|---|---|
| `photo_albums` | Title, description, timestamps |
| `photo_memories` | Original path, thumb, caption, story, a11y description, date, loved-one, album link, favorite, storage status |

## Security & limitations (honest)

| Protection | Reality |
|---|---|
| Private by default | Yes — no network upload in Phase 2 |
| Survives app restart | Yes — document dir + SQLite |
| Survives device restart | Yes (OS permitting) |
| Survives uninstall / device loss | **No** — local only |
| End-to-end encryption | **Not claimed** |
| Cloud backup | **Phase 3** |

## Platform notes

| Platform | Notes |
|---|---|
| iOS / Android | Primary path for record / play / share export |
| Web | Import + playback best-effort; download export where supported; browser storage eviction risk |

## Future (not built)

- Letter / music tables and folders under `media/`
- ZIP export + restore (Phase 2F / 3)
- Cloud sync with explicit `pending` / `uploading` / `verified` states
