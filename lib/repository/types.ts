/**
 * Local-first domain types. Phase 1 uses synthetic fixtures.
 * Phase 2+ will persist via SQLite + document directory behind the same interface.
 */

export type MemoryKind =
  | 'voice'
  | 'video'
  | 'letter'
  | 'photo'
  | 'song'
  | 'note';

export type LocalRemoteState = 'local' | 'pending' | 'uploading' | 'verified' | 'failed';

export interface Memory {
  id: string;
  title: string;
  kind: MemoryKind;
  summary: string;
  createdAt: string;
  updatedAt: string;
  favorite?: boolean;
  /** Phase 1: always local; no cloud sync. */
  syncState: LocalRemoteState;
}

export interface BackupStatus {
  mode: 'local-only';
  connected: false;
  message: string;
}

export interface MemoryRepository {
  listRecent(limit?: number): Promise<Memory[]>;
  getById(id: string): Promise<Memory | null>;
  getBackupStatus(): Promise<BackupStatus>;
}
