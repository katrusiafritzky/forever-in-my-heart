import { letterRepository } from '@/lib/letter/LetterRepository';
import { photoRepository } from '@/lib/photo/PhotoRepository';
import { soundtrackRepository } from '@/lib/soundtrack/SoundtrackRepository';
import { videoRepository } from '@/lib/video/VideoRepository';
import { voiceRepository } from '@/lib/voice/VoiceRepository';

import { SyntheticMemoryRepository } from './SyntheticMemoryRepository';
import type { BackupStatus, Memory, MemoryRepository } from './types';

/**
 * Phase 2A–2E: merges durable voice + video + photos + letters + soundtrack with synthetic fixtures.
 * Cloud remains disconnected.
 */
export class LocalMemoryRepository implements MemoryRepository {
  private synthetic = new SyntheticMemoryRepository();

  async listRecent(limit = 10): Promise<Memory[]> {
    const [voices, videos, photos, letters, collections] = await Promise.all([
      voiceRepository.list(),
      videoRepository.list(),
      photoRepository.listPhotos(),
      letterRepository.list(),
      soundtrackRepository.listCollections(),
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
    const letterMemories: Memory[] = letters.map((l) => ({
      id: l.id,
      title: l.title,
      kind: 'letter' as const,
      summary:
        l.recipientLabel ||
        l.occasion ||
        `${l.status === 'draft' ? 'Draft' : 'Complete'} · Saved on this device · Not backed up to cloud`,
      createdAt: l.createdAt,
      updatedAt: l.updatedAt,
      favorite: l.favorite,
      syncState: 'local' as const,
    }));
    const songMemories: Memory[] = collections.map((c) => ({
      id: c.id,
      title: c.title,
      kind: 'song' as const,
      summary:
        c.description ||
        `${c.songCount} song${c.songCount === 1 ? '' : 's'} · Saved on this device · Not backed up to cloud`,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      favorite: c.favorite,
      syncState: 'local' as const,
    }));

    const others = (await this.synthetic.listRecent(20)).filter(
      (m) =>
        m.kind !== 'voice' &&
        m.kind !== 'video' &&
        m.kind !== 'photo' &&
        m.kind !== 'letter' &&
        m.kind !== 'song',
    );
    const merged = [
      ...voiceMemories,
      ...videoMemories,
      ...photoMemories,
      ...letterMemories,
      ...songMemories,
      ...others,
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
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
    const letter = await letterRepository.getById(id);
    if (letter) {
      return {
        id: letter.id,
        title: letter.title,
        kind: 'letter',
        summary: letter.recipientLabel || letter.occasion || 'Letter',
        createdAt: letter.createdAt,
        updatedAt: letter.updatedAt,
        favorite: letter.favorite,
        syncState: 'local',
      };
    }
    const collection = await soundtrackRepository.getCollection(id);
    if (collection) {
      return {
        id: collection.id,
        title: collection.title,
        kind: 'song',
        summary: collection.description || 'Music collection',
        createdAt: collection.createdAt,
        updatedAt: collection.updatedAt,
        favorite: collection.favorite,
        syncState: 'local',
      };
    }
    return this.synthetic.getById(id);
  }

  async getBackupStatus(): Promise<BackupStatus> {
    const [voiceCount, videoCount, photoCount, letterCount, collectionCount, songCount] =
      await Promise.all([
        voiceRepository.count(),
        videoRepository.count(),
        photoRepository.count(),
        letterRepository.count(),
        soundtrackRepository.countCollections(),
        soundtrackRepository.countSongs(),
      ]);
    const total = voiceCount + videoCount + photoCount + letterCount + collectionCount;
    return {
      mode: 'local-only',
      connected: false,
      message:
        total > 0
          ? `${total} ${total === 1 ? 'item' : 'items'} saved on this device (${voiceCount} voice · ${videoCount} video · ${photoCount} photo · ${letterCount} letter · ${collectionCount} soundtrack / ${songCount} songs) · Not backed up to cloud`
          : 'Local only — cloud backup is not connected (Phase 3).',
    };
  }
}
