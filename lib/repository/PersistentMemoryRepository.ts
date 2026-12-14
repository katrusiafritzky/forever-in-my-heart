import { voiceRecordingRepository } from '@/lib/voice/VoiceRecordingRepository';
import type { VoiceRecording } from '@/lib/voice/types';

import type { BackupStatus, Memory, MemoryRepository } from './types';

function voiceToMemory(recording: VoiceRecording): Memory {
  return {
    id: recording.id,
    title: recording.title,
    kind: 'voice',
    summary: recording.description || 'Voice memory on this device',
    createdAt: recording.createdAt,
    updatedAt: recording.updatedAt,
    syncState: 'local',
  };
}

/**
 * Phase 2 repository: persists voice memories locally; other kinds remain placeholders elsewhere.
 */
export class PersistentMemoryRepository implements MemoryRepository {
  async listRecent(limit = 10): Promise<Memory[]> {
    const recordings = await voiceRecordingRepository.listAll();
    return recordings.slice(0, limit).map(voiceToMemory);
  }

  async getById(id: string): Promise<Memory | null> {
    const recording = await voiceRecordingRepository.getById(id);
    return recording ? voiceToMemory(recording) : null;
  }

  async getBackupStatus(): Promise<BackupStatus> {
    return {
      mode: 'local-only',
      connected: false,
      message: 'Local only — voice memories stay on this device. Cloud backup is Phase 3.',
    };
  }
}