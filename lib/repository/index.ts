import { SyntheticMemoryRepository } from './SyntheticMemoryRepository';
import type { MemoryRepository } from './types';

export type { BackupStatus, Memory, MemoryKind, MemoryRepository, LocalRemoteState } from './types';
export { SyntheticMemoryRepository } from './SyntheticMemoryRepository';

/** Default Phase 1 repository — synthetic local fixtures only. */
export const memoryRepository: MemoryRepository = new SyntheticMemoryRepository();
