import { File } from 'expo-file-system';

import { getDatabase } from '@/lib/storage/db';
import {
  LOW_STORAGE_BYTES,
  availableDiskBytes,
  ensureMediaDirectories,
  soundtrackFile,
} from '@/lib/storage/mediaPaths';

import { validateMusicLink } from './links';
import type {
  CollectionInput,
  MusicServiceName,
  SongInput,
  SoundtrackAttachment,
  SoundtrackAttachmentKind,
  SoundtrackCollection,
  SoundtrackSong,
  SoundtrackStorageStatus,
} from './types';

type CollectionRow = {
  id: string;
  title: string;
  description: string | null;
  loved_one_label: string | null;
  cover_file_name: string | null;
  favorite: number;
  created_at: string;
  updated_at: string;
  storage_status: SoundtrackStorageStatus;
  song_count?: number;
};

type SongRow = {
  id: string;
  collection_id: string;
  title: string;
  artist: string | null;
  album_name: string | null;
  service_name: string | null;
  service_link: string | null;
  sort_order: number;
  favorite: number;
  dedication_text: string | null;
  memory_date: string | null;
  loved_one_label: string | null;
  created_at: string;
  updated_at: string;
};

type AttachmentRow = {
  id: string;
  song_id: string;
  kind: SoundtrackAttachmentKind;
  title: string | null;
  mime_type: string;
  file_name: string;
  relative_path: string;
  byte_size: number;
  created_at: string;
};

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function extensionFromUri(uri: string, fallback: string): string {
  const clean = uri.split('?')[0] ?? uri;
  const match = clean.match(/(\.[a-z0-9]+)$/i);
  return match?.[1]?.toLowerCase() ?? fallback;
}

function mapAttachment(row: AttachmentRow): SoundtrackAttachment {
  const file = soundtrackFile(row.file_name);
  const exists = (() => {
    try {
      return file.exists;
    } catch {
      return false;
    }
  })();
  return {
    id: row.id,
    songId: row.song_id,
    kind: row.kind,
    title: row.title,
    mimeType: row.mime_type,
    fileName: row.file_name,
    relativePath: row.relative_path,
    byteSize: row.byte_size,
    createdAt: row.created_at,
    uri: exists ? file.uri : null,
    fileMissing: !exists,
  };
}

async function loadAttachments(songId: string): Promise<SoundtrackAttachment[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<AttachmentRow>(
    'SELECT * FROM soundtrack_attachments WHERE song_id = ? ORDER BY created_at ASC',
    [songId],
  );
  return rows.map(mapAttachment);
}

function mapSong(row: SongRow, attachments: SoundtrackAttachment[]): SoundtrackSong {
  return {
    id: row.id,
    collectionId: row.collection_id,
    title: row.title,
    artist: row.artist,
    albumName: row.album_name,
    serviceName: (row.service_name as MusicServiceName | null) ?? null,
    serviceLink: row.service_link,
    sortOrder: row.sort_order,
    favorite: row.favorite === 1,
    dedicationText: row.dedication_text,
    memoryDate: row.memory_date,
    lovedOneLabel: row.loved_one_label,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    attachments,
  };
}

async function loadSongs(collectionId: string): Promise<SoundtrackSong[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SongRow>(
    'SELECT * FROM soundtrack_songs WHERE collection_id = ? ORDER BY sort_order ASC, created_at ASC',
    [collectionId],
  );
  const songs: SoundtrackSong[] = [];
  for (const row of rows) {
    songs.push(mapSong(row, await loadAttachments(row.id)));
  }
  return songs;
}

function mapCollection(
  row: CollectionRow,
  songs: SoundtrackSong[],
): SoundtrackCollection {
  let coverUri: string | null = null;
  if (row.cover_file_name) {
    try {
      const cover = soundtrackFile(row.cover_file_name);
      if (cover.exists) coverUri = cover.uri;
    } catch {
      coverUri = null;
    }
  }
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    lovedOneLabel: row.loved_one_label,
    coverFileName: row.cover_file_name,
    coverUri,
    favorite: row.favorite === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    storageStatus: row.storage_status,
    songCount: row.song_count ?? songs.length,
    songs,
  };
}

async function persistMedia(sourceUri: string, fileName: string): Promise<File> {
  ensureMediaDirectories();
  const destination = soundtrackFile(fileName);
  const source = new File(sourceUri);
  if (!source.exists) {
    throw new Error('The media file could not be found. Nothing was saved.');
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
    throw new Error('The media file could not be verified on disk. Nothing was saved.');
  }
  return destination;
}

function normalizeSongLink(
  serviceLink?: string | null,
  serviceName?: MusicServiceName | null,
): { serviceLink: string | null; serviceName: MusicServiceName | null } {
  const raw = serviceLink?.trim() || '';
  if (!raw) {
    return { serviceLink: null, serviceName: serviceName ?? null };
  }
  const validated = validateMusicLink(raw, serviceName);
  if (!validated.ok) {
    throw new Error(validated.reason);
  }
  return {
    serviceLink: validated.normalized,
    serviceName: (serviceName ?? validated.detectedService) as MusicServiceName | null,
  };
}

export class SoundtrackRepository {
  async listCollections(options?: { query?: string; favoritesOnly?: boolean }): Promise<
    SoundtrackCollection[]
  > {
    const db = await getDatabase();
    const query = options?.query?.trim().toLowerCase();
    const favoritesOnly = options?.favoritesOnly ?? false;

    let sql = `SELECT c.*,
      (SELECT COUNT(*) FROM soundtrack_songs s WHERE s.collection_id = c.id) AS song_count
      FROM soundtrack_collections c`;
    const params: (string | number)[] = [];
    const where: string[] = [];
    if (favoritesOnly) where.push('c.favorite = 1');
    if (query) {
      where.push(
        `(LOWER(c.title) LIKE ? OR LOWER(IFNULL(c.description, "")) LIKE ? OR LOWER(IFNULL(c.loved_one_label, "")) LIKE ?)`,
      );
      const like = `%${query}%`;
      params.push(like, like, like);
    }
    if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
    sql += ' ORDER BY c.updated_at DESC';

    const rows = await db.getAllAsync<CollectionRow>(sql, params);
    const collections: SoundtrackCollection[] = [];
    for (const row of rows) {
      collections.push(mapCollection(row, await loadSongs(row.id)));
    }
    return collections;
  }

  async getCollection(id: string): Promise<SoundtrackCollection | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<CollectionRow>(
      `SELECT c.*,
        (SELECT COUNT(*) FROM soundtrack_songs s WHERE s.collection_id = c.id) AS song_count
       FROM soundtrack_collections c WHERE c.id = ?`,
      [id],
    );
    if (!row) return null;
    return mapCollection(row, await loadSongs(id));
  }

  async createCollection(input: CollectionInput): Promise<SoundtrackCollection> {
    const db = await getDatabase();
    const id = createId('stc');
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO soundtrack_collections (
        id, title, description, loved_one_label, cover_file_name, favorite,
        created_at, updated_at, storage_status
      ) VALUES (?, ?, ?, ?, NULL, 0, ?, ?, 'saved_on_device')`,
      [
        id,
        input.title.trim() || 'Untitled collection',
        input.description?.trim() || null,
        input.lovedOneLabel?.trim() || null,
        now,
        now,
      ],
    );
    const saved = await this.getCollection(id);
    if (!saved) throw new Error('Collection save appeared to succeed but could not be reloaded.');
    return saved;
  }

  async updateCollection(
    id: string,
    patch: Partial<CollectionInput> & { favorite?: boolean },
  ): Promise<SoundtrackCollection> {
    const existing = await this.getCollection(id);
    if (!existing) throw new Error('That collection was not found.');
    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE soundtrack_collections SET
        title = ?, description = ?, loved_one_label = ?, favorite = ?, updated_at = ?
       WHERE id = ?`,
      [
        patch.title !== undefined ? patch.title.trim() || existing.title : existing.title,
        patch.description !== undefined
          ? patch.description?.trim() || null
          : existing.description,
        patch.lovedOneLabel !== undefined
          ? patch.lovedOneLabel?.trim() || null
          : existing.lovedOneLabel,
        patch.favorite !== undefined ? (patch.favorite ? 1 : 0) : existing.favorite ? 1 : 0,
        now,
        id,
      ],
    );
    const updated = await this.getCollection(id);
    if (!updated) throw new Error('Collection update failed.');
    return updated;
  }

  async setCover(collectionId: string, sourceUri: string): Promise<SoundtrackCollection> {
    const existing = await this.getCollection(collectionId);
    if (!existing) throw new Error('That collection was not found.');

    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      throw new Error('Storage space looks very low. Free some space and try again.');
    }

    const ext = extensionFromUri(sourceUri, '.jpg');
    const fileName = `${collectionId}_cover${ext}`;
    // Replace previous cover file if present
    if (existing.coverFileName) {
      try {
        const old = soundtrackFile(existing.coverFileName);
        if (old.exists) old.delete();
      } catch {
        // continue
      }
    }
    // If same name exists leftover, delete
    try {
      const dest = soundtrackFile(fileName);
      if (dest.exists) dest.delete();
    } catch {
      // continue
    }
    await persistMedia(sourceUri, fileName);

    const db = await getDatabase();
    await db.runAsync(
      'UPDATE soundtrack_collections SET cover_file_name = ?, updated_at = ? WHERE id = ?',
      [fileName, new Date().toISOString(), collectionId],
    );
    const updated = await this.getCollection(collectionId);
    if (!updated) throw new Error('Cover save failed.');
    return updated;
  }

  async deleteCollection(id: string): Promise<void> {
    const existing = await this.getCollection(id);
    if (!existing) return;
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      for (const song of existing.songs) {
        for (const attachment of song.attachments) {
          const file = soundtrackFile(attachment.fileName);
          if (file.exists) file.delete();
        }
      }
      if (existing.coverFileName) {
        const cover = soundtrackFile(existing.coverFileName);
        if (cover.exists) cover.delete();
      }
      await db.runAsync(
        'DELETE FROM soundtrack_attachments WHERE song_id IN (SELECT id FROM soundtrack_songs WHERE collection_id = ?)',
        [id],
      );
      await db.runAsync('DELETE FROM soundtrack_songs WHERE collection_id = ?', [id]);
      await db.runAsync('DELETE FROM soundtrack_collections WHERE id = ?', [id]);
    });
  }

  async addSong(input: SongInput): Promise<SoundtrackSong> {
    const collection = await this.getCollection(input.collectionId);
    if (!collection) throw new Error('That collection was not found.');

    const link = normalizeSongLink(input.serviceLink, input.serviceName);
    const db = await getDatabase();
    const id = createId('sts');
    const now = new Date().toISOString();
    const sortOrder = collection.songs.length;

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO soundtrack_songs (
          id, collection_id, title, artist, album_name, service_name, service_link,
          sort_order, favorite, dedication_text, memory_date, loved_one_label, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          input.collectionId,
          input.title.trim() || 'Untitled song',
          input.artist?.trim() || null,
          input.albumName?.trim() || null,
          link.serviceName,
          link.serviceLink,
          sortOrder,
          input.favorite ? 1 : 0,
          input.dedicationText?.trim() || null,
          input.memoryDate?.trim() || null,
          input.lovedOneLabel?.trim() || null,
          now,
          now,
        ],
      );
      await db.runAsync(
        'UPDATE soundtrack_collections SET updated_at = ? WHERE id = ?',
        [now, input.collectionId],
      );
    });

    const songs = await loadSongs(input.collectionId);
    const created = songs.find((s) => s.id === id);
    if (!created) throw new Error('Song save appeared to succeed but could not be reloaded.');
    return created;
  }

  async updateSong(
    songId: string,
    patch: Partial<Omit<SongInput, 'collectionId'>> & { favorite?: boolean },
  ): Promise<SoundtrackSong> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<SongRow>('SELECT * FROM soundtrack_songs WHERE id = ?', [
      songId,
    ]);
    if (!row) throw new Error('That song was not found.');

    const nextLink =
      patch.serviceLink !== undefined || patch.serviceName !== undefined
        ? normalizeSongLink(
            patch.serviceLink !== undefined ? patch.serviceLink : row.service_link,
            patch.serviceName !== undefined
              ? patch.serviceName
              : ((row.service_name as MusicServiceName | null) ?? null),
          )
        : {
            serviceLink: row.service_link,
            serviceName: (row.service_name as MusicServiceName | null) ?? null,
          };

    const now = new Date().toISOString();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `UPDATE soundtrack_songs SET
          title = ?, artist = ?, album_name = ?, service_name = ?, service_link = ?,
          favorite = ?, dedication_text = ?, memory_date = ?, loved_one_label = ?, updated_at = ?
         WHERE id = ?`,
        [
          patch.title !== undefined ? patch.title.trim() || row.title : row.title,
          patch.artist !== undefined ? patch.artist?.trim() || null : row.artist,
          patch.albumName !== undefined ? patch.albumName?.trim() || null : row.album_name,
          nextLink.serviceName,
          nextLink.serviceLink,
          patch.favorite !== undefined ? (patch.favorite ? 1 : 0) : row.favorite,
          patch.dedicationText !== undefined
            ? patch.dedicationText?.trim() || null
            : row.dedication_text,
          patch.memoryDate !== undefined ? patch.memoryDate?.trim() || null : row.memory_date,
          patch.lovedOneLabel !== undefined
            ? patch.lovedOneLabel?.trim() || null
            : row.loved_one_label,
          now,
          songId,
        ],
      );
      await db.runAsync(
        'UPDATE soundtrack_collections SET updated_at = ? WHERE id = ?',
        [now, row.collection_id],
      );
    });

    const songs = await loadSongs(row.collection_id);
    const updated = songs.find((s) => s.id === songId);
    if (!updated) throw new Error('Song update failed.');
    return updated;
  }

  async deleteSong(songId: string): Promise<void> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<SongRow>('SELECT * FROM soundtrack_songs WHERE id = ?', [
      songId,
    ]);
    if (!row) return;
    const attachments = await loadAttachments(songId);
    await db.withTransactionAsync(async () => {
      for (const attachment of attachments) {
        const file = soundtrackFile(attachment.fileName);
        if (file.exists) file.delete();
      }
      await db.runAsync('DELETE FROM soundtrack_attachments WHERE song_id = ?', [songId]);
      await db.runAsync('DELETE FROM soundtrack_songs WHERE id = ?', [songId]);
      await db.runAsync(
        'UPDATE soundtrack_collections SET updated_at = ? WHERE id = ?',
        [new Date().toISOString(), row.collection_id],
      );
    });
    // Re-pack sort orders
    const songs = await loadSongs(row.collection_id);
    for (let i = 0; i < songs.length; i += 1) {
      await db.runAsync('UPDATE soundtrack_songs SET sort_order = ? WHERE id = ?', [
        i,
        songs[i].id,
      ]);
    }
  }

  async moveSong(songId: string, direction: 'up' | 'down'): Promise<void> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<SongRow>('SELECT * FROM soundtrack_songs WHERE id = ?', [
      songId,
    ]);
    if (!row) return;
    const songs = await loadSongs(row.collection_id);
    const index = songs.findIndex((s) => s.id === songId);
    if (index < 0) return;
    const swapWith = direction === 'up' ? index - 1 : index + 1;
    if (swapWith < 0 || swapWith >= songs.length) return;

    const a = songs[index];
    const b = songs[swapWith];
    await db.withTransactionAsync(async () => {
      await db.runAsync('UPDATE soundtrack_songs SET sort_order = ? WHERE id = ?', [
        b.sortOrder,
        a.id,
      ]);
      await db.runAsync('UPDATE soundtrack_songs SET sort_order = ? WHERE id = ?', [
        a.sortOrder,
        b.id,
      ]);
      await db.runAsync(
        'UPDATE soundtrack_collections SET updated_at = ? WHERE id = ?',
        [new Date().toISOString(), row.collection_id],
      );
    });
  }

  async addAttachment(input: {
    songId: string;
    kind: SoundtrackAttachmentKind;
    sourceUri: string;
    title?: string | null;
    mimeType?: string;
  }): Promise<SoundtrackAttachment> {
    const db = await getDatabase();
    const song = await db.getFirstAsync<SongRow>('SELECT * FROM soundtrack_songs WHERE id = ?', [
      input.songId,
    ]);
    if (!song) throw new Error('That song was not found.');

    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      throw new Error('Storage space looks very low. Free some space and try again.');
    }

    const id = createId('sta');
    const ext = extensionFromUri(
      input.sourceUri,
      input.kind === 'voice' ? '.m4a' : input.kind === 'video' ? '.mp4' : '.jpg',
    );
    const fileName = `${id}${ext}`;
    const destination = await persistMedia(input.sourceUri, fileName);
    const mimeType =
      input.mimeType ||
      (input.kind === 'voice'
        ? 'audio/mpeg'
        : input.kind === 'video'
          ? 'video/mp4'
          : 'image/jpeg');
    const now = new Date().toISOString();

    try {
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO soundtrack_attachments (
            id, song_id, kind, title, mime_type, file_name, relative_path, byte_size, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            input.songId,
            input.kind,
            input.title?.trim() || null,
            mimeType,
            fileName,
            `media/soundtrack/${fileName}`,
            destination.size,
            now,
          ],
        );
        await db.runAsync('UPDATE soundtrack_songs SET updated_at = ? WHERE id = ?', [
          now,
          input.songId,
        ]);
        await db.runAsync(
          'UPDATE soundtrack_collections SET updated_at = ? WHERE id = ?',
          [now, song.collection_id],
        );
      });
    } catch (error) {
      try {
        if (destination.exists) destination.delete();
      } catch {
        // keep
      }
      throw error;
    }

    const attachments = await loadAttachments(input.songId);
    const created = attachments.find((a) => a.id === id);
    if (!created) throw new Error('Attachment save appeared to succeed but could not be reloaded.');
    return created;
  }

  async removeAttachment(songId: string, attachmentId: string): Promise<void> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<AttachmentRow>(
      'SELECT * FROM soundtrack_attachments WHERE id = ? AND song_id = ?',
      [attachmentId, songId],
    );
    if (!row) return;
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM soundtrack_attachments WHERE id = ?', [attachmentId]);
      const file = soundtrackFile(row.file_name);
      if (file.exists) file.delete();
    });
  }

  async markExportStatus(
    collectionId: string,
    status: 'export_completed' | 'export_failed',
  ): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE soundtrack_collections SET storage_status = ?, updated_at = ? WHERE id = ?',
      [status, new Date().toISOString(), collectionId],
    );
  }

  async countCollections(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ c: number }>(
      'SELECT COUNT(*) as c FROM soundtrack_collections',
    );
    return row?.c ?? 0;
  }

  async countSongs(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM soundtrack_songs');
    return row?.c ?? 0;
  }
}

export const soundtrackRepository = new SoundtrackRepository();
