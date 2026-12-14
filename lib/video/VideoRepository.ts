import { File } from 'expo-file-system';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { Platform } from 'react-native';

import { getDatabase } from '@/lib/storage/db';
import {
  LOW_STORAGE_BYTES,
  availableDiskBytes,
  ensureMediaDirectories,
  videoFile,
  videoThumbFile,
} from '@/lib/storage/mediaPaths';

import { extensionFromUri, videoMimeFromExtension } from './format';
import type {
  VideoMemory,
  VideoMemoryInput,
  VideoMemoryUpdate,
  VideoSourceKind,
  VideoStorageStatus,
} from './types';

type VideoRow = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  loved_one_label: string | null;
  duration_ms: number;
  mime_type: string;
  file_name: string;
  relative_path: string;
  thumb_file_name: string | null;
  byte_size: number;
  favorite: number;
  source: VideoSourceKind;
  quality: string | null;
  created_at: string;
  updated_at: string;
  storage_status: VideoStorageStatus;
};

function createId(): string {
  return `video_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function mapRow(row: VideoRow): VideoMemory {
  const file = videoFile(row.file_name);
  const exists = (() => {
    try {
      return file.exists;
    } catch {
      return false;
    }
  })();
  const thumb =
    row.thumb_file_name != null
      ? (() => {
          try {
            const t = videoThumbFile(row.thumb_file_name);
            return t.exists ? t.uri : null;
          } catch {
            return null;
          }
        })()
      : null;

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
    thumbFileName: row.thumb_file_name,
    byteSize: row.byte_size,
    favorite: row.favorite === 1,
    source: row.source,
    quality: row.quality,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    storageStatus: row.storage_status,
    uri: exists ? file.uri : null,
    thumbUri: thumb,
    fileMissing: !exists,
  };
}

async function persistSourceToVideoFile(sourceUri: string, fileName: string): Promise<File> {
  ensureMediaDirectories();
  const destination = videoFile(fileName);
  const source = new File(sourceUri);

  if (!source.exists) {
    throw new Error('The video file could not be found. Nothing was saved.');
  }
  if (destination.exists) {
    throw new Error('A file with this name already exists. Save cancelled to protect memories.');
  }

  try {
    await source.copy(destination);
  } catch {
    // Some platforms only allow move from cache
    await source.move(destination);
  }

  if (!destination.exists || destination.size <= 0) {
    try {
      if (destination.exists) destination.delete();
    } catch {
      // ignore
    }
    throw new Error('The video could not be verified on disk. Nothing was saved.');
  }

  return destination;
}

async function makeThumbnail(videoUri: string, id: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  try {
    ensureMediaDirectories();
    const result = await VideoThumbnails.getThumbnailAsync(videoUri, { time: 500, quality: 0.7 });
    const thumbName = `${id}.jpg`;
    const dest = videoThumbFile(thumbName);
    const source = new File(result.uri);
    if (dest.exists) dest.delete();
    await source.copy(dest);
    return dest.exists ? thumbName : null;
  } catch {
    return null;
  }
}

export class VideoRepository {
  async list(options?: { query?: string; favoritesOnly?: boolean }): Promise<VideoMemory[]> {
    const db = await getDatabase();
    const query = options?.query?.trim().toLowerCase();
    const favoritesOnly = options?.favoritesOnly ?? false;

    let sql = 'SELECT * FROM video_memories';
    const params: (string | number)[] = [];
    const where: string[] = [];

    if (favoritesOnly) where.push('favorite = 1');
    if (query) {
      where.push(
        '(LOWER(title) LIKE ? OR LOWER(IFNULL(description, "")) LIKE ? OR LOWER(IFNULL(category, "")) LIKE ? OR LOWER(IFNULL(loved_one_label, "")) LIKE ?)',
      );
      const like = `%${query}%`;
      params.push(like, like, like, like);
    }
    if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
    sql += ' ORDER BY created_at DESC';

    const rows = await db.getAllAsync<VideoRow>(sql, params);
    return rows.map(mapRow);
  }

  async getById(id: string): Promise<VideoMemory | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<VideoRow>('SELECT * FROM video_memories WHERE id = ?', [id]);
    return row ? mapRow(row) : null;
  }

  async saveNew(input: VideoMemoryInput): Promise<VideoMemory> {
    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      throw new Error(
        'Storage space looks very low on this device. Free some space and try saving again.',
      );
    }

    const id = createId();
    const ext = extensionFromUri(input.sourceUri, '.mp4');
    const fileName = `${id}${ext}`;
    const mimeType = input.mimeType || videoMimeFromExtension(ext);
    const now = new Date().toISOString();

    const destination = await persistSourceToVideoFile(input.sourceUri, fileName);
    const thumbFileName = await makeThumbnail(destination.uri, id);

    const db = await getDatabase();
    try {
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO video_memories (
            id, title, description, category, loved_one_label, duration_ms, mime_type,
            file_name, relative_path, thumb_file_name, byte_size, favorite, source, quality,
            created_at, updated_at, storage_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 'saved_on_device')`,
          [
            id,
            input.title.trim() || 'Untitled video memory',
            input.description?.trim() || null,
            input.category?.trim() || null,
            input.lovedOneLabel?.trim() || null,
            Math.max(0, Math.round(input.durationMs)),
            mimeType,
            fileName,
            `media/video/${fileName}`,
            thumbFileName,
            destination.size,
            input.source,
            input.quality ?? null,
            now,
            now,
          ],
        );
      });
    } catch (error) {
      try {
        if (destination.exists) destination.delete();
        if (thumbFileName) {
          const t = videoThumbFile(thumbFileName);
          if (t.exists) t.delete();
        }
      } catch {
        // keep original error
      }
      throw error;
    }

    const saved = await this.getById(id);
    if (!saved) throw new Error('Save appeared to succeed but the video could not be reloaded.');
    return saved;
  }

  async update(id: string, patch: VideoMemoryUpdate): Promise<VideoMemory> {
    const existing = await this.getById(id);
    if (!existing) throw new Error('That video was not found.');

    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE video_memories SET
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
    if (!updated) throw new Error('Update failed.');
    return updated;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.getById(id);
    if (!existing) return;

    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM video_memories WHERE id = ?', [id]);
      const file = videoFile(existing.fileName);
      if (file.exists) file.delete();
      if (existing.thumbFileName) {
        const thumb = videoThumbFile(existing.thumbFileName);
        if (thumb.exists) thumb.delete();
      }
    });
  }

  async markExportStatus(id: string, status: 'export_completed' | 'export_failed'): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE video_memories SET storage_status = ?, updated_at = ? WHERE id = ?',
      [status, new Date().toISOString(), id],
    );
  }

  async count(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM video_memories');
    return row?.c ?? 0;
  }
}

export const videoRepository = new VideoRepository();
