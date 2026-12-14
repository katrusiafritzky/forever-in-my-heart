export type VideoStorageStatus = 'saved_on_device' | 'export_completed' | 'export_failed';
export type VideoSourceKind = 'recorded' | 'imported';
export type VideoQualityOption = '720p' | '1080p' | '480p';

export interface VideoMemory {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  lovedOneLabel: string | null;
  durationMs: number;
  mimeType: string;
  fileName: string;
  relativePath: string;
  thumbFileName: string | null;
  byteSize: number;
  favorite: boolean;
  source: VideoSourceKind;
  quality: string | null;
  createdAt: string;
  updatedAt: string;
  storageStatus: VideoStorageStatus;
  uri: string | null;
  thumbUri: string | null;
  fileMissing: boolean;
}

export interface VideoMemoryInput {
  title: string;
  description?: string | null;
  category?: string | null;
  lovedOneLabel?: string | null;
  durationMs: number;
  mimeType: string;
  sourceUri: string;
  source: VideoSourceKind;
  quality?: string | null;
}

export interface VideoMemoryUpdate {
  title?: string;
  description?: string | null;
  category?: string | null;
  lovedOneLabel?: string | null;
  favorite?: boolean;
}

export const VIDEO_CATEGORIES = [
  'Family',
  'Love',
  'Everyday',
  'Celebration',
  'Reflection',
  'Other',
] as const;

export const VIDEO_QUALITY_OPTIONS: VideoQualityOption[] = ['1080p', '720p', '480p'];

export const VIDEO_STORAGE_STATUS_LABELS: Record<VideoStorageStatus, string> = {
  saved_on_device: 'Saved on this device · Not backed up to cloud',
  export_completed: 'Export completed · Still not cloud-backed-up',
  export_failed: 'Export failed · Video remains on this device',
};
