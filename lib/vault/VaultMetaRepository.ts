import { getDatabase } from '@/lib/storage/db';

import type { VaultItemMeta, VaultMemoryKind } from './types';

type MetaRow = {
  memory_id: string;
  memory_kind: string;
  custom_title: string | null;
  custom_description: string | null;
  tags: string | null;
  updated_at: string;
};

function parseTags(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim())
        .filter(Boolean);
    }
  } catch {
    // fall through to comma split
  }
  return raw
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function mapRow(row: MetaRow): VaultItemMeta {
  return {
    memoryId: row.memory_id,
    memoryKind: row.memory_kind as VaultMemoryKind,
    customTitle: row.custom_title,
    customDescription: row.custom_description,
    tags: parseTags(row.tags),
    updatedAt: row.updated_at,
  };
}

export class VaultMetaRepository {
  async listAll(): Promise<VaultItemMeta[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<MetaRow>('SELECT * FROM vault_item_meta');
    return rows.map(mapRow);
  }

  async get(memoryId: string, memoryKind: VaultMemoryKind): Promise<VaultItemMeta | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<MetaRow>(
      'SELECT * FROM vault_item_meta WHERE memory_id = ? AND memory_kind = ?',
      [memoryId, memoryKind],
    );
    return row ? mapRow(row) : null;
  }

  async upsert(input: {
    memoryId: string;
    memoryKind: VaultMemoryKind;
    customTitle?: string | null;
    customDescription?: string | null;
    tags?: string[];
  }): Promise<VaultItemMeta> {
    const existing = await this.get(input.memoryId, input.memoryKind);
    const now = new Date().toISOString();
    const customTitle =
      input.customTitle !== undefined
        ? input.customTitle?.trim() || null
        : existing?.customTitle ?? null;
    const customDescription =
      input.customDescription !== undefined
        ? input.customDescription?.trim() || null
        : existing?.customDescription ?? null;
    const tags =
      input.tags !== undefined
        ? input.tags.map((t) => t.trim()).filter(Boolean)
        : existing?.tags ?? [];

    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO vault_item_meta (memory_id, memory_kind, custom_title, custom_description, tags, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(memory_id, memory_kind) DO UPDATE SET
         custom_title = excluded.custom_title,
         custom_description = excluded.custom_description,
         tags = excluded.tags,
         updated_at = excluded.updated_at`,
      [
        input.memoryId,
        input.memoryKind,
        customTitle,
        customDescription,
        JSON.stringify(tags),
        now,
      ],
    );

    const saved = await this.get(input.memoryId, input.memoryKind);
    if (!saved) throw new Error('Vault metadata could not be saved.');
    return saved;
  }
}

export const vaultMetaRepository = new VaultMetaRepository();
