import { File } from 'expo-file-system';

import { getDatabase } from '@/lib/storage/db';
import {
  LOW_STORAGE_BYTES,
  availableDiskBytes,
  ensureMediaDirectories,
  voiceFile,
} from '@/lib/storage/mediaPaths';

import { extensionFromUri, mimeFromExtension } from './format';
import type {
  VoiceRecording,
  VoiceRecordingInput,
  VoiceRecordingUpdate,
  VoiceStorageStatus,
} from './types';

type VoiceRow = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  loved_one_label: string | null;
  duration_ms: number;
  mime_type: string;
  file_name: string;
  relative_path: string;
  byte_size: number;
  favorite: number;
  created_at: string;
  updated_at: string;
  storage_status: VoiceStorageStatus;
};

function createId(): string {
  return `voice_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function mapRow(row: VoiceRow): VoiceRecording {
  const file = voiceFile(row.file_name);
  const exists = (() => {
    try {
      return file.exists;
    } catch {
      return false;
    }
  })();

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    lovedOneLabel: row.loved_one_label,
    durationMs: row.duration_ms,
    mimeType: row.mime_type,
    fileName: row.file_name,
    relativePath: row.relative_path,
    byteSize: row.byte_size,
    favorite: row.favorite === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    storageStatus: row.storage_status,
    uri: exists ? file.uri : null,
    fileMissing: !exists,
  };
}

async function persistSourceToVoiceFile(sourceUri: string, fileName: string): Promise<File> {
  ensureMediaDirectories();
  const destination = voiceFile(fileName);
  const source = new File(sourceUri);

  if (!source.exists) {
    throw new Error('The recording file could not be found after stop. Nothing was saved.');
  }

  if (destination.exists) {
    throw new Error('A file with this name already exists. Save cancelled to protect memories.');
  }

  // Prefer move into durable organized folder; fall back to copy.
  try {
    await source.move(destination);
  } catch {
    await source.copy(destination);
  }

  if (!destination.exists || destination.size <= 0) {
    try {
      if (destination.exists) destination.delete();
    } catch {
      // ignore cleanup failure
    }
    throw new Error('The recording could not be verified on disk. Nothing was saved.');
  }

  return destination;
}

export class VoiceRepository {
  async list(options?: { query?: string; favoritesOnly?: boolean }): Promise<VoiceRecording[]> {
    const db = await getDatabase();
    const query = options?.query?.trim().toLowerCase();
    const favoritesOnly = options?.favoritesOnly ?? false;

    let sql = 'SELECT * FROM voice_recordings';
    const params: (string | number)[] = [];
    const where: string[] = [];

    if (favoritesOnly) {
      where.push('favorite = 1');
    }
    if (query) {
      where.push(
        '(LOWER(title) LIKE ? OR LOWER(IFNULL(description, "")) LIKE ? OR LOWER(IFNULL(category, "")) LIKE ? OR LOWER(IFNULL(loved_one_label, "")) LIKE ?)',
      );
      const like = `%${query}%`;
      params.push(like, like, like, like);
    }
    if (where.length) {
      sql += ` WHERE ${where.join(' AND ')}`;
    }
    sql += ' ORDER BY created_at DESC';

    const rows = await db.getAllAsync<VoiceRow>(sql, params);
    return rows.map(mapRow);
  }

  async getById(id: string): Promise<VoiceRecording | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<VoiceRow>('SELECT * FROM voice_recordings WHERE id = ?', [
      id,
    ]);
    return row ? mapRow(row) : null;
  }

  async saveNew(input: VoiceRecordingInput): Promise<VoiceRecording> {
    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      throw new Error(
        'Storage space looks very low on this device. Free some space and try saving again.',
      );
    }

    const id = createId();
    const ext = extensionFromUri(input.sourceUri);
    const fileName = `${id}${ext}`;
    const mimeType = input.mimeType || mimeFromExtension(ext);
    const now = new Date().toISOString();

    const destination = await persistSourceToVoiceFile(input.sourceUri, fileName);

    const db = await getDatabase();
    try {
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO voice_recordings (
            id, title, description, category, loved_one_label, duration_ms, mime_type,
            file_name, relative_path, byte_size, favorite, created_at, updated_at, storage_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'saved_on_device')`,
          [
            id,
            input.title.trim() || 'Untitled voice memory',
            input.description?.trim() || null,
            input.category?.trim() || null,
            input.lovedOneLabel?.trim() || null,
            Math.max(0, Math.round(input.durationMs)),
            mimeType,
            fileName,
            `media/voice/${fileName}`,
            destination.size,
            now,
            now,
          ],
        );
      });
    } catch (error) {
      try {
        if (destination.exists) destination.delete();
      } catch {
        // keep original error
      }
      throw error;
    }

    const saved = await this.getById(id);
    if (!saved) {
      throw new Error('Save appeared to succeed but the recording could not be reloaded.');
    }
    return saved;
  }

  async update(id: string, patch: VoiceRecordingUpdate): Promise<VoiceRecording> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('That recording was not found.');
    }

    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE voice_recordings SET
        title = ?,
        description = ?,
        category = ?,
        loved_one_label = ?,
        favorite = ?,
        updated_at = ?
      WHERE id = ?`,
      [
        patch.title !== undefined ? patch.title.trim() || existing.title : existing.title,
        patch.description !== undefined
          ? patch.description?.trim() || null
          : existing.description,
        patch.category !== undefined ? patch.category?.trim() || null : existing.category,
        patch.lovedOneLabel !== undefined
          ? patch.lovedOneLabel?.trim() || null
          : existing.lovedOneLabel,
        patch.favorite !== undefined ? (patch.favorite ? 1 : 0) : existing.favorite ? 1 : 0,
        now,
        id,
      ],
    );

    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('Update failed.');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.getById(id);
    if (!existing) return;

    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM voice_recordings WHERE id = ?', [id]);
      const file = voiceFile(existing.fileName);
      if (file.exists) {
        file.delete();
      }
    });
  }

  async markExportStatus(id: string, status: 'export_completed' | 'export_failed'): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE voice_recordings SET storage_status = ?, updated_at = ? WHERE id = ?',
      [status, new Date().toISOString(), id],
    );
  }

  async count(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM voice_recordings');
    return row?.c ?? 0;
  }
}

export const voiceRepository = new VoiceRepository();
