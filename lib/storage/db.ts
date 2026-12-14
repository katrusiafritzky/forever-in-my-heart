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
