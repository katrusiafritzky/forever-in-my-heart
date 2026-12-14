import { PersistentMemoryRepository } from './PersistentMemoryRepository';
import type { MemoryRepository } from './types';

export type { BackupStatus, Memory, MemoryKind, MemoryRepository, LocalRemoteState } from './types';
export { PersistentMemoryRepository } from './PersistentMemoryRepository';
export { SyntheticMemoryRepository } from './SyntheticMemoryRepository';

/** Local-first repository — voice recordings persisted on device; other features use their own routes. */
export const memoryRepository: MemoryRepository = new PersistentMemoryRepository();

export { voiceRecordingRepository } from '@/lib/voice/VoiceRecordingRepository';
export type { VoiceRecording } from '@/lib/voice/types';