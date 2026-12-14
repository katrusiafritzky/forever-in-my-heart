export type PhotoStorageStatus = 'saved_on_device' | 'export_completed' | 'export_failed';
export type PhotoSourceKind = 'captured' | 'imported';

export interface PhotoAlbum {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  photoCount: number;
}

export interface PhotoMemory {
  id: string;
  albumId: string | null;
  albumTitle: string | null;
  title: string;
  caption: string | null;
  story: string | null;
  accessibilityDescription: string | null;
  lovedOneLabel: string | null;
  memoryDate: string | null;
  mimeType: string;
  fileName: string;
  relativePath: string;
  thumbFileName: string | null;
  byteSize: number;
  width: number | null;
  height: number | null;
  favorite: boolean;
  source: PhotoSourceKind;
  createdAt: string;
  updatedAt: string;
  storageStatus: PhotoStorageStatus;
  uri: string | null;
  thumbUri: string | null;
  fileMissing: boolean;
}

export interface PhotoMemoryInput {
  title: string;
  caption?: string | null;
  story?: string | null;
  accessibilityDescription?: string | null;
  lovedOneLabel?: string | null;
  memoryDate?: string | null;
  albumId?: string | null;
  mimeType: string;
  sourceUri: string;
  source: PhotoSourceKind;
  width?: number | null;
  height?: number | null;
}

export interface PhotoMemoryUpdate {
  title?: string;
  caption?: string | null;
  story?: string | null;
  accessibilityDescription?: string | null;
  lovedOneLabel?: string | null;
  memoryDate?: string | null;
  albumId?: string | null;
  favorite?: boolean;
}

export interface PhotoAlbumInput {
  title: string;
  description?: string | null;
}

export const PHOTO_STORAGE_STATUS_LABELS: Record<PhotoStorageStatus, string> = {
  saved_on_device: 'Saved on this device · Not backed up to cloud',
  export_completed: 'Export completed · Still not cloud-backed-up',
  export_failed: 'Export failed · Photo remains on this device',
};
