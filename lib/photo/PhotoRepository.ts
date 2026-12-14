import { File } from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';

import { getDatabase } from '@/lib/storage/db';
import {
  LOW_STORAGE_BYTES,
  availableDiskBytes,
  ensureMediaDirectories,
  photoFile,
  photoThumbFile,
} from '@/lib/storage/mediaPaths';

import { extensionFromUri, photoMimeFromExtension } from './format';
import type {
  PhotoAlbum,
  PhotoAlbumInput,
  PhotoMemory,
  PhotoMemoryInput,
  PhotoMemoryUpdate,
  PhotoSourceKind,
  PhotoStorageStatus,
} from './types';

type AlbumRow = {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  photo_count?: number;
};

type PhotoRow = {
  id: string;
  album_id: string | null;
  album_title: string | null;
  title: string;
  caption: string | null;
  story: string | null;
  accessibility_description: string | null;
  loved_one_label: string | null;
  memory_date: string | null;
  mime_type: string;
  file_name: string;
  relative_path: string;
  thumb_file_name: string | null;
  byte_size: number;
  width: number | null;
  height: number | null;
  favorite: number;
  source: PhotoSourceKind;
  created_at: string;
  updated_at: string;
  storage_status: PhotoStorageStatus;
};

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function mapAlbum(row: AlbumRow): PhotoAlbum {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    photoCount: row.photo_count ?? 0,
  };
}

function mapPhoto(row: PhotoRow): PhotoMemory {
  const file = photoFile(row.file_name);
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
            const t = photoThumbFile(row.thumb_file_name);
            return t.exists ? t.uri : null;
          } catch {
            return null;
          }
        })()
      : null;

  return {
    id: row.id,
    albumId: row.album_id,
    albumTitle: row.album_title,
    title: row.title,
    caption: row.caption,
    story: row.story,
    accessibilityDescription: row.accessibility_description,
    lovedOneLabel: row.loved_one_label,
    memoryDate: row.memory_date,
    mimeType: row.mime_type,
    fileName: row.file_name,
    relativePath: row.relative_path,
    thumbFileName: row.thumb_file_name,
    byteSize: row.byte_size,
    width: row.width,
    height: row.height,
    favorite: row.favorite === 1,
    source: row.source,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    storageStatus: row.storage_status,
    uri: exists ? file.uri : null,
    thumbUri: thumb ?? (exists ? file.uri : null),
    fileMissing: !exists,
  };
}

async function persistSourceToPhotoFile(sourceUri: string, fileName: string): Promise<File> {
  ensureMediaDirectories();
  const destination = photoFile(fileName);
  const source = new File(sourceUri);

  if (!source.exists) {
    throw new Error('The photo file could not be found. Nothing was saved.');
  }
  if (destination.exists) {
    throw new Error('A file with this name already exists. Save cancelled to protect memories.');
  }

  try {
    await source.copy(destination);
  } catch {
    await source.move(destination);
  }

  if (!destination.exists || destination.size <= 0) {
    try {
      if (destination.exists) destination.delete();
    } catch {
      // ignore
    }
    throw new Error('The photo could not be verified on disk. Nothing was saved.');
  }

  return destination;
}

async function makeThumbnail(photoUri: string, id: string): Promise<string | null> {
  try {
    ensureMediaDirectories();
    const result = await manipulateAsync(
      photoUri,
      [{ resize: { width: 480 } }],
      { compress: 0.7, format: SaveFormat.JPEG },
    );
    const thumbName = `${id}.jpg`;
    const dest = photoThumbFile(thumbName);
    const source = new File(result.uri);
    if (dest.exists) dest.delete();
    await source.copy(dest);
    return dest.exists ? thumbName : null;
  } catch {
    if (Platform.OS === 'web') return null;
    return null;
  }
}

export class PhotoRepository {
  async listAlbums(): Promise<PhotoAlbum[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<AlbumRow>(
      `SELECT a.*,
        (SELECT COUNT(*) FROM photo_memories p WHERE p.album_id = a.id) AS photo_count
       FROM photo_albums a
       ORDER BY a.created_at DESC`,
    );
    return rows.map(mapAlbum);
  }

  async createAlbum(input: PhotoAlbumInput): Promise<PhotoAlbum> {
    const db = await getDatabase();
    const id = createId('album');
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO photo_albums (id, title, description, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [id, input.title.trim() || 'Untitled album', input.description?.trim() || null, now, now],
    );
    const album = await this.getAlbumById(id);
    if (!album) throw new Error('Album save appeared to succeed but could not be reloaded.');
    return album;
  }

  async getAlbumById(id: string): Promise<PhotoAlbum | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<AlbumRow>(
      `SELECT a.*,
        (SELECT COUNT(*) FROM photo_memories p WHERE p.album_id = a.id) AS photo_count
       FROM photo_albums a WHERE a.id = ?`,
      [id],
    );
    return row ? mapAlbum(row) : null;
  }

  async updateAlbum(id: string, patch: PhotoAlbumInput): Promise<PhotoAlbum> {
    const existing = await this.getAlbumById(id);
    if (!existing) throw new Error('That album was not found.');
    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE photo_albums SET title = ?, description = ?, updated_at = ? WHERE id = ?`,
      [
        patch.title.trim() || existing.title,
        patch.description !== undefined ? patch.description?.trim() || null : existing.description,
        now,
        id,
      ],
    );
    const updated = await this.getAlbumById(id);
    if (!updated) throw new Error('Album update failed.');
    return updated;
  }

  async deleteAlbum(id: string): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync('UPDATE photo_memories SET album_id = NULL, updated_at = ? WHERE album_id = ?', [
        new Date().toISOString(),
        id,
      ]);
      await db.runAsync('DELETE FROM photo_albums WHERE id = ?', [id]);
    });
  }

  async listPhotos(options?: {
    query?: string;
    favoritesOnly?: boolean;
    albumId?: string | null;
  }): Promise<PhotoMemory[]> {
    const db = await getDatabase();
    const query = options?.query?.trim().toLowerCase();
    const favoritesOnly = options?.favoritesOnly ?? false;
    const albumId = options?.albumId;

    let sql = `
      SELECT p.*, a.title AS album_title
      FROM photo_memories p
      LEFT JOIN photo_albums a ON a.id = p.album_id`;
    const params: (string | number)[] = [];
    const where: string[] = [];

    if (favoritesOnly) where.push('p.favorite = 1');
    if (albumId === null) {
      where.push('p.album_id IS NULL');
    } else if (albumId) {
      where.push('p.album_id = ?');
      params.push(albumId);
    }
    if (query) {
      where.push(
        `(LOWER(p.title) LIKE ? OR LOWER(IFNULL(p.caption, "")) LIKE ? OR LOWER(IFNULL(p.story, "")) LIKE ? OR LOWER(IFNULL(p.loved_one_label, "")) LIKE ? OR LOWER(IFNULL(p.accessibility_description, "")) LIKE ? OR LOWER(IFNULL(a.title, "")) LIKE ?)`,
      );
      const like = `%${query}%`;
      params.push(like, like, like, like, like, like);
    }
    if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
    sql += ' ORDER BY p.created_at DESC';

    const rows = await db.getAllAsync<PhotoRow>(sql, params);
    return rows.map(mapPhoto);
  }

  async getById(id: string): Promise<PhotoMemory | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<PhotoRow>(
      `SELECT p.*, a.title AS album_title
       FROM photo_memories p
       LEFT JOIN photo_albums a ON a.id = p.album_id
       WHERE p.id = ?`,
      [id],
    );
    return row ? mapPhoto(row) : null;
  }

  async saveNew(input: PhotoMemoryInput): Promise<PhotoMemory> {
    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      throw new Error(
        'Storage space looks very low on this device. Free some space and try saving again.',
      );
    }

    const id = createId('photo');
    const ext = extensionFromUri(input.sourceUri, '.jpg');
    const fileName = `${id}${ext}`;
    const mimeType = input.mimeType || photoMimeFromExtension(ext);
    const now = new Date().toISOString();

    const destination = await persistSourceToPhotoFile(input.sourceUri, fileName);
    const thumbFileName = await makeThumbnail(destination.uri, id);

    const db = await getDatabase();
    try {
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO photo_memories (
            id, album_id, title, caption, story, accessibility_description, loved_one_label,
            memory_date, mime_type, file_name, relative_path, thumb_file_name, byte_size,
            width, height, favorite, source, created_at, updated_at, storage_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 'saved_on_device')`,
          [
            id,
            input.albumId ?? null,
            input.title.trim() || 'Untitled moment',
            input.caption?.trim() || null,
            input.story?.trim() || null,
            input.accessibilityDescription?.trim() || null,
            input.lovedOneLabel?.trim() || null,
            input.memoryDate?.trim() || null,
            mimeType,
            fileName,
            `media/photos/${fileName}`,
            thumbFileName,
            destination.size,
            input.width ?? null,
            input.height ?? null,
            input.source,
            now,
            now,
          ],
        );
      });
    } catch (error) {
      try {
        if (destination.exists) destination.delete();
        if (thumbFileName) {
          const t = photoThumbFile(thumbFileName);
          if (t.exists) t.delete();
        }
      } catch {
        // keep original error
      }
      throw error;
    }

    const saved = await this.getById(id);
    if (!saved) throw new Error('Save appeared to succeed but the photo could not be reloaded.');
    return saved;
  }

  async update(id: string, patch: PhotoMemoryUpdate): Promise<PhotoMemory> {
    const existing = await this.getById(id);
    if (!existing) throw new Error('That photo was not found.');

    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE photo_memories SET
        title = ?,
        caption = ?,
        story = ?,
        accessibility_description = ?,
        loved_one_label = ?,
        memory_date = ?,
        album_id = ?,
        favorite = ?,
        updated_at = ?
      WHERE id = ?`,
      [
        patch.title !== undefined ? patch.title.trim() || existing.title : existing.title,
        patch.caption !== undefined ? patch.caption?.trim() || null : existing.caption,
        patch.story !== undefined ? patch.story?.trim() || null : existing.story,
        patch.accessibilityDescription !== undefined
          ? patch.accessibilityDescription?.trim() || null
          : existing.accessibilityDescription,
        patch.lovedOneLabel !== undefined
          ? patch.lovedOneLabel?.trim() || null
          : existing.lovedOneLabel,
        patch.memoryDate !== undefined ? patch.memoryDate?.trim() || null : existing.memoryDate,
        patch.albumId !== undefined ? patch.albumId : existing.albumId,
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
      await db.runAsync('DELETE FROM photo_memories WHERE id = ?', [id]);
      const file = photoFile(existing.fileName);
      if (file.exists) file.delete();
      if (existing.thumbFileName) {
        const thumb = photoThumbFile(existing.thumbFileName);
        if (thumb.exists) thumb.delete();
      }
    });
  }

  async markExportStatus(id: string, status: 'export_completed' | 'export_failed'): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE photo_memories SET storage_status = ?, updated_at = ? WHERE id = ?',
      [status, new Date().toISOString(), id],
    );
  }

  async count(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM photo_memories');
    return row?.c ?? 0;
  }
}

export const photoRepository = new PhotoRepository();
