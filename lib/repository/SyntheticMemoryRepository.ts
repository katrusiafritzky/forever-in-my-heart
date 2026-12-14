import type { BackupStatus, Memory, MemoryRepository } from './types';

const SYNTHETIC_MEMORIES: Memory[] = [
  {
    id: 'mem-001',
    title: 'Sunday kitchen stories',
    kind: 'voice',
    summary: 'Synthetic demo — a warm recollection about cooking together.',
    createdAt: '2026-12-01T14:20:00.000Z',
    updatedAt: '2026-12-01T14:20:00.000Z',
    favorite: true,
    syncState: 'local',
  },
  {
    id: 'mem-002',
    title: 'Letter I never mailed',
    kind: 'letter',
    summary: 'Synthetic demo — draft letter text only; no media file.',
    createdAt: '2026-11-22T09:05:00.000Z',
    updatedAt: '2026-11-22T09:05:00.000Z',
    syncState: 'local',
  },
  {
    id: 'mem-003',
    title: 'Garden walk photos',
    kind: 'photo',
    summary: 'Synthetic demo — placeholder album of shared moments.',
    createdAt: '2026-11-10T16:40:00.000Z',
    updatedAt: '2026-11-10T16:40:00.000Z',
    syncState: 'local',
  },
  {
    id: 'mem-004',
    title: 'Her favorite song',
    kind: 'song',
    summary: 'Synthetic demo — metadata + link only; no audio copied.',
    createdAt: '2026-10-28T11:15:00.000Z',
    updatedAt: '2026-10-28T11:15:00.000Z',
    syncState: 'local',
  },
];

/**
 * In-memory repository for Phase 1 local demo.
 * Swap implementation later without rewriting screens.
 */
export class SyntheticMemoryRepository implements MemoryRepository {
  async listRecent(limit = 10): Promise<Memory[]> {
    return SYNTHETIC_MEMORIES.slice(0, limit);
  }

  async getById(id: string): Promise<Memory | null> {
    return SYNTHETIC_MEMORIES.find((m) => m.id === id) ?? null;
  }

  async getBackupStatus(): Promise<BackupStatus> {
    return {
      mode: 'local-only',
      connected: false,
      message: 'Local only — cloud backup is not connected (Phase 3).',
    };
  }
}
