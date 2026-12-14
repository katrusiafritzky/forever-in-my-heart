import { LocalMemoryRepository } from './LocalMemoryRepository';
import type { MemoryRepository } from './types';

export type { BackupStatus, Memory, MemoryKind, MemoryRepository, LocalRemoteState } from './types';
export { SyntheticMemoryRepository } from './SyntheticMemoryRepository';
export { LocalMemoryRepository } from './LocalMemoryRepository';

/** Default repository — durable voice + synthetic fixtures for other kinds. */
export const memoryRepository: MemoryRepository = new LocalMemoryRepository();
