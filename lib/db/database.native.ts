import * as SQLite from 'expo-sqlite';

import { migrateDatabase } from './migrations';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('fimh-local.db').then(async (db) => {
      await db.execAsync('PRAGMA foreign_keys = ON;');
      await migrateDatabase(db);
      return db;
    });
  }
  return databasePromise;
}