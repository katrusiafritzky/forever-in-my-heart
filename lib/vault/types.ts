export type VaultMemoryKind =
  | 'voice'
  | 'video'
  | 'photo'
  | 'letter'
  | 'song'
  | 'dedication';

/** Future kinds — shown as coming soon, never as complete. */
export const FUTURE_VAULT_KINDS = [
  { kind: 'recipe', label: 'Family recipes', phase: 'Phase 4' },
  { kind: 'life_story', label: 'Guided life stories', phase: 'Phase 4' },
  { kind: 'memory_book', label: 'Digital memory books', phase: 'Phase 4' },
  { kind: 'tree_certificate', label: 'Living Legacy Trees certificates', phase: 'Phase 5' },
  { kind: 'occasion_message', label: 'Future occasion messages', phase: 'Phase 7' },
] as const;

export type VaultStorageStatus = 'saved_on_device' | 'export_completed' | 'export_failed';

export type VaultSort = 'recent' | 'oldest' | 'title' | 'kind';

export interface VaultItem {
  id: string;
  kind: VaultMemoryKind;
  title: string;
  description: string | null;
  lovedOneLabel: string | null;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  storageStatus: VaultStorageStatus;
  byteSize: number;
  fileMissing: boolean;
  /** Deep link into the feature that owns this memory. */
  href: string;
  /** Original media URI when applicable (voice/video/photo). */
  originalUri: string | null;
  mimeType: string | null;
  sourceLabel: string;
}

export interface VaultItemMeta {
  memoryId: string;
  memoryKind: VaultMemoryKind;
  customTitle: string | null;
  customDescription: string | null;
  tags: string[];
  updatedAt: string;
}

export interface VaultListOptions {
  query?: string;
  kind?: VaultMemoryKind | 'all' | 'favorites';
  favoritesOnly?: boolean;
  lovedOne?: string | null;
  dateFrom?: string | null;
  dateTo?: string | null;
  sort?: VaultSort;
}

export interface StorageUsageBreakdown {
  label: string;
  bytes: number;
}

export interface StorageUsageReport {
  totalBytes: number;
  availableDiskBytes: number | null;
  breakdown: StorageUsageBreakdown[];
  itemCounts: Record<string, number>;
  message: string;
}

export const VAULT_KIND_LABELS: Record<VaultMemoryKind, string> = {
  voice: 'Voice recordings',
  video: 'Videos',
  photo: 'Photographs',
  letter: 'Letters',
  song: 'Music collections',
  dedication: 'Personal dedications',
};

export const VAULT_STORAGE_STATUS_LABELS: Record<VaultStorageStatus, string> = {
  saved_on_device: 'Saved on this device · Not backed up to cloud',
  export_completed: 'Export completed · Still not cloud-backed-up',
  export_failed: 'Export failed · Memory remains on this device',
};
