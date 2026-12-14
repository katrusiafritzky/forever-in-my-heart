import * as SQLite from 'expo-sqlite';

const DB_NAME = 'fimh_local.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrate(db: SQLite.SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS voice_recordings (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT,
        loved_one_label TEXT,
        duration_ms INTEGER NOT NULL DEFAULT 0,
        mime_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        relative_path TEXT NOT NULL,
        byte_size INTEGER NOT NULL DEFAULT 0,
        favorite INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        storage_status TEXT NOT NULL DEFAULT 'saved_on_device'
      );
      CREATE INDEX IF NOT EXISTS idx_voice_created ON voice_recordings(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_voice_favorite ON voice_recordings(favorite);
      PRAGMA user_version = 1;
    `);
  }

  const afterV1 = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const v = afterV1?.user_version ?? 0;

  if (v < 2) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS video_memories (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT,
        loved_one_label TEXT,
        duration_ms INTEGER NOT NULL DEFAULT 0,
        mime_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        relative_path TEXT NOT NULL,
        thumb_file_name TEXT,
        byte_size INTEGER NOT NULL DEFAULT 0,
        favorite INTEGER NOT NULL DEFAULT 0,
        source TEXT NOT NULL DEFAULT 'recorded',
        quality TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        storage_status TEXT NOT NULL DEFAULT 'saved_on_device'
      );
      CREATE INDEX IF NOT EXISTS idx_video_created ON video_memories(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_video_favorite ON video_memories(favorite);
      PRAGMA user_version = 2;
    `);
  }

  const afterV2 = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const v2 = afterV2?.user_version ?? 0;

  if (v2 < 3) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS photo_albums (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS photo_memories (
        id TEXT PRIMARY KEY NOT NULL,
        album_id TEXT,
        title TEXT NOT NULL,
        caption TEXT,
        story TEXT,
        accessibility_description TEXT,
        loved_one_label TEXT,
        memory_date TEXT,
        mime_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        relative_path TEXT NOT NULL,
        thumb_file_name TEXT,
        byte_size INTEGER NOT NULL DEFAULT 0,
        width INTEGER,
        height INTEGER,
        favorite INTEGER NOT NULL DEFAULT 0,
        source TEXT NOT NULL DEFAULT 'imported',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        storage_status TEXT NOT NULL DEFAULT 'saved_on_device',
        FOREIGN KEY (album_id) REFERENCES photo_albums(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS idx_photo_created ON photo_memories(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_photo_favorite ON photo_memories(favorite);
      CREATE INDEX IF NOT EXISTS idx_photo_album ON photo_memories(album_id);
      CREATE INDEX IF NOT EXISTS idx_album_created ON photo_albums(created_at DESC);
      PRAGMA user_version = 3;
    `);
  }

  const afterV3 = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const v3 = afterV3?.user_version ?? 0;

  if (v3 < 4) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS letters (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        body_text TEXT NOT NULL DEFAULT '',
        recipient_label TEXT,
        recipient_category TEXT,
        occasion TEXT,
        status TEXT NOT NULL DEFAULT 'draft',
        favorite INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        storage_status TEXT NOT NULL DEFAULT 'saved_on_device'
      );
      CREATE TABLE IF NOT EXISTS letter_attachments (
        id TEXT PRIMARY KEY NOT NULL,
        letter_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        title TEXT,
        mime_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        relative_path TEXT NOT NULL,
        byte_size INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (letter_id) REFERENCES letters(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_letter_updated ON letters(updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_letter_status ON letters(status);
      CREATE INDEX IF NOT EXISTS idx_letter_favorite ON letters(favorite);
      CREATE INDEX IF NOT EXISTS idx_letter_attach ON letter_attachments(letter_id);
      PRAGMA user_version = 4;
    `);
  }

  const afterV4 = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const v4 = afterV4?.user_version ?? 0;

  if (v4 < 5) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS soundtrack_collections (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        loved_one_label TEXT,
        cover_file_name TEXT,
        favorite INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        storage_status TEXT NOT NULL DEFAULT 'saved_on_device'
      );
      CREATE TABLE IF NOT EXISTS soundtrack_songs (
        id TEXT PRIMARY KEY NOT NULL,
        collection_id TEXT NOT NULL,
        title TEXT NOT NULL,
        artist TEXT,
        album_name TEXT,
        service_name TEXT,
        service_link TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        favorite INTEGER NOT NULL DEFAULT 0,
        dedication_text TEXT,
        memory_date TEXT,
        loved_one_label TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (collection_id) REFERENCES soundtrack_collections(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS soundtrack_attachments (
        id TEXT PRIMARY KEY NOT NULL,
        song_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        title TEXT,
        mime_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        relative_path TEXT NOT NULL,
        byte_size INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (song_id) REFERENCES soundtrack_songs(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_st_coll_updated ON soundtrack_collections(updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_st_song_coll ON soundtrack_songs(collection_id, sort_order);
      CREATE INDEX IF NOT EXISTS idx_st_song_fav ON soundtrack_songs(favorite);
      CREATE INDEX IF NOT EXISTS idx_st_attach_song ON soundtrack_attachments(song_id);
      PRAGMA user_version = 5;
    `);
  }

  const afterV5 = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const v5 = afterV5?.user_version ?? 0;

  if (v5 < 6) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS vault_item_meta (
        memory_id TEXT NOT NULL,
        memory_kind TEXT NOT NULL,
        custom_title TEXT,
        custom_description TEXT,
        tags TEXT,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (memory_id, memory_kind)
      );
      CREATE INDEX IF NOT EXISTS idx_vault_meta_kind ON vault_item_meta(memory_kind);
      PRAGMA user_version = 6;
    `);
  }
}

/** Opens the local SQLite database (singleton). */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await migrate(db);
      return db;
    })();
  }
  return dbPromise;
}
