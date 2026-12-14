import { photoRepository } from '@/lib/photo/PhotoRepository';
import { videoRepository } from '@/lib/video/VideoRepository';
import { voiceRepository } from '@/lib/voice/VoiceRepository';

import { SyntheticMemoryRepository } from './SyntheticMemoryRepository';
import type { BackupStatus, Memory, MemoryRepository } from './types';

/**
 * Phase 2A–2C: merges durable voice + video + photos with synthetic fixtures for other kinds.
 * Cloud remains disconnected.
 */
export class LocalMemoryRepository implements MemoryRepository {
  private synthetic = new SyntheticMemoryRepository();

  async listRecent(limit = 10): Promise<Memory[]> {
    const [voices, videos, photos] = await Promise.all([
      voiceRepository.list(),
      videoRepository.list(),
      photoRepository.listPhotos(),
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
    const photoMemories: Memory[] = photos.map((p) => ({
      id: p.id,
      title: p.title,
      kind: 'photo' as const,
      summary: p.fileMissing
        ? 'File missing on device'
        : p.caption ||
          p.story ||
          'Photograph · Saved on this device · Not backed up to cloud',
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      favorite: p.favorite,
      syncState: 'local' as const,
    }));

    const others = (await this.synthetic.listRecent(20)).filter(
      (m) => m.kind !== 'voice' && m.kind !== 'video' && m.kind !== 'photo',
    );
    const merged = [...voiceMemories, ...videoMemories, ...photoMemories, ...others].sort((a, b) =>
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
    const photo = await photoRepository.getById(id);
    if (photo) {
      return {
        id: photo.id,
        title: photo.title,
        kind: 'photo',
        summary: photo.caption || photo.story || 'Photograph',
        createdAt: photo.createdAt,
        updatedAt: photo.updatedAt,
        favorite: photo.favorite,
        syncState: 'local',
      };
    }
    return this.synthetic.getById(id);
  }

  async getBackupStatus(): Promise<BackupStatus> {
    const [voiceCount, videoCount, photoCount] = await Promise.all([
      voiceRepository.count(),
      videoRepository.count(),
      photoRepository.count(),
    ]);
    const total = voiceCount + videoCount + photoCount;
    return {
      mode: 'local-only',
      connected: false,
      message:
        total > 0
          ? `${total} ${total === 1 ? 'memory' : 'memories'} saved on this device (${voiceCount} voice · ${videoCount} video · ${photoCount} photo) · Not backed up to cloud`
          : 'Local only — cloud backup is not connected (Phase 3).',
    };
  }
}
