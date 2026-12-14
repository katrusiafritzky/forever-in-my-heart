import { videoRepository } from '@/lib/video/VideoRepository';
import { voiceRepository } from '@/lib/voice/VoiceRepository';

import { SyntheticMemoryRepository } from './SyntheticMemoryRepository';
import type { BackupStatus, Memory, MemoryRepository } from './types';

/**
 * Phase 2A–2B: merges durable voice + video with synthetic fixtures for other kinds.
 * Cloud remains disconnected.
 */
export class LocalMemoryRepository implements MemoryRepository {
  private synthetic = new SyntheticMemoryRepository();

  async listRecent(limit = 10): Promise<Memory[]> {
    const [voices, videos] = await Promise.all([
      voiceRepository.list(),
      videoRepository.list(),
    ]);
    const voiceMemories: Memory[] = voices.map((v) => ({
      id: v.id,
      title: v.title,
      kind: 'voice' as const,
      summary: v.fileMissing
        ? 'File missing on device'
        : v.description ||
          `${Math.round(v.durationMs / 1000)}s · Saved on this device · Not backed up to cloud`,
      createdAt: v.createdAt,
      updatedAt: v.updatedAt,
      favorite: v.favorite,
      syncState: 'local' as const,
    }));
    const videoMemories: Memory[] = videos.map((v) => ({
      id: v.id,
      title: v.title,
      kind: 'video' as const,
      summary: v.fileMissing
        ? 'File missing on device'
        : v.description ||
          `${Math.round(v.durationMs / 1000)}s · Saved on this device · Not backed up to cloud`,
      createdAt: v.createdAt,
      updatedAt: v.updatedAt,
      favorite: v.favorite,
      syncState: 'local' as const,
    }));

    const others = (await this.synthetic.listRecent(20)).filter(
      (m) => m.kind !== 'voice' && m.kind !== 'video',
    );
    const merged = [...voiceMemories, ...videoMemories, ...others].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    return merged.slice(0, limit);
  }

  async getById(id: string): Promise<Memory | null> {
    const voice = await voiceRepository.getById(id);
    if (voice) {
      return {
        id: voice.id,
        title: voice.title,
        kind: 'voice',
        summary: voice.description || 'Voice memory',
        createdAt: voice.createdAt,
        updatedAt: voice.updatedAt,
        favorite: voice.favorite,
        syncState: 'local',
      };
    }
    const video = await videoRepository.getById(id);
    if (video) {
      return {
        id: video.id,
        title: video.title,
        kind: 'video',
        summary: video.description || 'Video memory',
        createdAt: video.createdAt,
        updatedAt: video.updatedAt,
        favorite: video.favorite,
        syncState: 'local',
      };
    }
    return this.synthetic.getById(id);
  }

  async getBackupStatus(): Promise<BackupStatus> {
    const [voiceCount, videoCount] = await Promise.all([
      voiceRepository.count(),
      videoRepository.count(),
    ]);
    const total = voiceCount + videoCount;
    return {
      mode: 'local-only',
      connected: false,
      message:
        total > 0
          ? `${total} ${total === 1 ? 'memory' : 'memories'} saved on this device (${voiceCount} voice · ${videoCount} video) · Not backed up to cloud`
          : 'Local only — cloud backup is not connected (Phase 3).',
    };
  }
}
