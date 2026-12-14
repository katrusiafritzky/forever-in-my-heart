import { File } from 'expo-file-system';

import { getDatabase } from '@/lib/storage/db';
import {
  LOW_STORAGE_BYTES,
  availableDiskBytes,
  ensureMediaDirectories,
  letterAttachmentFile,
} from '@/lib/storage/mediaPaths';

import { extensionFromUri, mimeFromExtension } from './format';
import type {
  Letter,
  LetterAttachment,
  LetterAttachmentKind,
  LetterInput,
  LetterStatus,
  LetterStorageStatus,
  LetterUpdate,
} from './types';

type LetterRow = {
  id: string;
  title: string;
  body_text: string;
  recipient_label: string | null;
  recipient_category: string | null;
  occasion: string | null;
  status: LetterStatus;
  favorite: number;
  created_at: string;
  updated_at: string;
  storage_status: LetterStorageStatus;
};

type AttachmentRow = {
  id: string;
  letter_id: string;
  kind: LetterAttachmentKind;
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

function mapAttachment(row: AttachmentRow): LetterAttachment {
  const file = letterAttachmentFile(row.file_name);
  const exists = (() => {
    try {
      return file.exists;
    } catch {
      return false;
    }
  })();
  return {
    id: row.id,
    letterId: row.letter_id,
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

async function loadAttachments(letterId: string): Promise<LetterAttachment[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<AttachmentRow>(
    'SELECT * FROM letter_attachments WHERE letter_id = ? ORDER BY created_at ASC',
    [letterId],
  );
  return rows.map(mapAttachment);
}

function mapLetter(row: LetterRow, attachments: LetterAttachment[]): Letter {
  return {
    id: row.id,
    title: row.title,
    bodyText: row.body_text,
    recipientLabel: row.recipient_label,
    recipientCategory: row.recipient_category,
    occasion: row.occasion,
    status: row.status,
    favorite: row.favorite === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    storageStatus: row.storage_status,
    attachments,
  };
}

async function persistAttachment(
  sourceUri: string,
  fileName: string,
): Promise<File> {
  ensureMediaDirectories();
  const destination = letterAttachmentFile(fileName);
  const source = new File(sourceUri);

  if (!source.exists) {
    throw new Error('The attachment file could not be found. Nothing was saved.');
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
    throw new Error('The attachment could not be verified on disk. Nothing was saved.');
  }

  return destination;
}

export class LetterRepository {
  async list(options?: {
    query?: string;
    favoritesOnly?: boolean;
    status?: LetterStatus | 'all';
  }): Promise<Letter[]> {
    const db = await getDatabase();
    const query = options?.query?.trim().toLowerCase();
    const favoritesOnly = options?.favoritesOnly ?? false;
    const status = options?.status ?? 'all';

    let sql = 'SELECT * FROM letters';
    const params: (string | number)[] = [];
    const where: string[] = [];

    if (favoritesOnly) where.push('favorite = 1');
    if (status !== 'all') {
      where.push('status = ?');
      params.push(status);
    }
    if (query) {
      where.push(
        `(LOWER(title) LIKE ? OR LOWER(body_text) LIKE ? OR LOWER(IFNULL(recipient_label, "")) LIKE ? OR LOWER(IFNULL(recipient_category, "")) LIKE ? OR LOWER(IFNULL(occasion, "")) LIKE ?)`,
      );
      const like = `%${query}%`;
      params.push(like, like, like, like, like);
    }
    if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
    sql += ' ORDER BY updated_at DESC';

    const rows = await db.getAllAsync<LetterRow>(sql, params);
    const letters: Letter[] = [];
    for (const row of rows) {
      letters.push(mapLetter(row, await loadAttachments(row.id)));
    }
    return letters;
  }

  async getById(id: string): Promise<Letter | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<LetterRow>('SELECT * FROM letters WHERE id = ?', [id]);
    if (!row) return null;
    return mapLetter(row, await loadAttachments(id));
  }

  async create(input: LetterInput): Promise<Letter> {
    const db = await getDatabase();
    const id = createId('letter');
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO letters (
        id, title, body_text, recipient_label, recipient_category, occasion,
        status, favorite, created_at, updated_at, storage_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'saved_on_device')`,
      [
        id,
        input.title.trim() || 'Untitled letter',
        input.bodyText ?? '',
        input.recipientLabel?.trim() || null,
        input.recipientCategory?.trim() || null,
        input.occasion?.trim() || null,
        input.status ?? 'draft',
        now,
        now,
      ],
    );
    const saved = await this.getById(id);
    if (!saved) throw new Error('Letter save appeared to succeed but could not be reloaded.');
    return saved;
  }

  async update(id: string, patch: LetterUpdate): Promise<Letter> {
    const existing = await this.getById(id);
    if (!existing) throw new Error('That letter was not found.');

    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE letters SET
        title = ?,
        body_text = ?,
        recipient_label = ?,
        recipient_category = ?,
        occasion = ?,
        status = ?,
        favorite = ?,
        updated_at = ?
      WHERE id = ?`,
      [
        patch.title !== undefined ? patch.title.trim() || existing.title : existing.title,
        patch.bodyText !== undefined ? patch.bodyText : existing.bodyText,
        patch.recipientLabel !== undefined
          ? patch.recipientLabel?.trim() || null
          : existing.recipientLabel,
        patch.recipientCategory !== undefined
          ? patch.recipientCategory?.trim() || null
          : existing.recipientCategory,
        patch.occasion !== undefined ? patch.occasion?.trim() || null : existing.occasion,
        patch.status ?? existing.status,
        patch.favorite !== undefined ? (patch.favorite ? 1 : 0) : existing.favorite ? 1 : 0,
        now,
        id,
      ],
    );

    const updated = await this.getById(id);
    if (!updated) throw new Error('Letter update failed.');
    return updated;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.getById(id);
    if (!existing) return;

    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      for (const attachment of existing.attachments) {
        const file = letterAttachmentFile(attachment.fileName);
        if (file.exists) file.delete();
      }
      await db.runAsync('DELETE FROM letter_attachments WHERE letter_id = ?', [id]);
      await db.runAsync('DELETE FROM letters WHERE id = ?', [id]);
    });
  }

  async addAttachment(input: {
    letterId: string;
    kind: LetterAttachmentKind;
    sourceUri: string;
    title?: string | null;
    mimeType?: string;
  }): Promise<LetterAttachment> {
    const letter = await this.getById(input.letterId);
    if (!letter) throw new Error('That letter was not found.');

    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      throw new Error(
        'Storage space looks very low on this device. Free some space and try attaching again.',
      );
    }

    const id = createId('latt');
    const ext = extensionFromUri(
      input.sourceUri,
      input.kind === 'voice' ? '.m4a' : input.kind === 'video' ? '.mp4' : '.jpg',
    );
    const fileName = `${id}${ext}`;
    const mimeType =
      input.mimeType || mimeFromExtension(ext, input.kind);
    const destination = await persistAttachment(input.sourceUri, fileName);
    const now = new Date().toISOString();

    const db = await getDatabase();
    try {
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO letter_attachments (
            id, letter_id, kind, title, mime_type, file_name, relative_path, byte_size, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            input.letterId,
            input.kind,
            input.title?.trim() || null,
            mimeType,
            fileName,
            `media/letters/${fileName}`,
            destination.size,
            now,
          ],
        );
        await db.runAsync('UPDATE letters SET updated_at = ? WHERE id = ?', [now, input.letterId]);
      });
    } catch (error) {
      try {
        if (destination.exists) destination.delete();
      } catch {
        // keep original
      }
      throw error;
    }

    const rows = await loadAttachments(input.letterId);
    const created = rows.find((a) => a.id === id);
    if (!created) throw new Error('Attachment save appeared to succeed but could not be reloaded.');
    return created;
  }

  async removeAttachment(letterId: string, attachmentId: string): Promise<void> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<AttachmentRow>(
      'SELECT * FROM letter_attachments WHERE id = ? AND letter_id = ?',
      [attachmentId, letterId],
    );
    if (!row) return;

    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM letter_attachments WHERE id = ?', [attachmentId]);
      await db.runAsync('UPDATE letters SET updated_at = ? WHERE id = ?', [
        new Date().toISOString(),
        letterId,
      ]);
      const file = letterAttachmentFile(row.file_name);
      if (file.exists) file.delete();
    });
  }

  async markExportStatus(id: string, status: 'export_completed' | 'export_failed'): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE letters SET storage_status = ?, updated_at = ? WHERE id = ?',
      [status, new Date().toISOString(), id],
    );
  }

  async count(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM letters');
    return row?.c ?? 0;
  }
}

export const letterRepository = new LetterRepository();
