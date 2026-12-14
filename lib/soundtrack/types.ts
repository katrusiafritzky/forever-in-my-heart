export type SoundtrackStorageStatus = 'saved_on_device' | 'export_completed' | 'export_failed';
export type MusicServiceName =
  | 'Spotify'
  | 'Apple Music'
  | 'YouTube Music'
  | 'YouTube'
  | 'Amazon Music'
  | 'Other';
export type SoundtrackAttachmentKind = 'voice' | 'video' | 'photo';

export interface SoundtrackAttachment {
  id: string;
  songId: string;
  kind: SoundtrackAttachmentKind;
  title: string | null;
  mimeType: string;
  fileName: string;
  relativePath: string;
  byteSize: number;
  createdAt: string;
  uri: string | null;
  fileMissing: boolean;
}

export interface SoundtrackSong {
  id: string;
  collectionId: string;
  title: string;
  artist: string | null;
  albumName: string | null;
  serviceName: MusicServiceName | null;
  serviceLink: string | null;
  sortOrder: number;
  favorite: boolean;
  dedicationText: string | null;
  memoryDate: string | null;
  lovedOneLabel: string | null;
  createdAt: string;
  updatedAt: string;
  attachments: SoundtrackAttachment[];
}

export interface SoundtrackCollection {
  id: string;
  title: string;
  description: string | null;
  lovedOneLabel: string | null;
  coverFileName: string | null;
  coverUri: string | null;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  storageStatus: SoundtrackStorageStatus;
  songCount: number;
  songs: SoundtrackSong[];
}

export interface CollectionInput {
  title: string;
  description?: string | null;
  lovedOneLabel?: string | null;
}

export interface SongInput {
  collectionId: string;
  title: string;
  artist?: string | null;
  albumName?: string | null;
  serviceName?: MusicServiceName | null;
  serviceLink?: string | null;
  dedicationText?: string | null;
  memoryDate?: string | null;
  lovedOneLabel?: string | null;
  favorite?: boolean;
}

export const SUGGESTED_COLLECTIONS = [
  'My Favorite Songs',
  'When You Miss Me',
  'Our Love Story',
  'Songs for My Children',
  'Songs for My Grandchildren',
  'Songs From My Childhood',
  'Songs That Got Me Through Hard Times',
  'My Favorite Christmas Music',
  'Music That Makes Me Smile',
  'My Celebration of Life',
] as const;

export const MUSIC_SERVICES: MusicServiceName[] = [
  'Spotify',
  'Apple Music',
  'YouTube Music',
  'YouTube',
  'Amazon Music',
  'Other',
];

export const SOUNDTRACK_STORAGE_STATUS_LABELS: Record<SoundtrackStorageStatus, string> = {
  saved_on_device: 'Saved on this device · Not backed up to cloud',
  export_completed: 'Export completed · Still not cloud-backed-up',
  export_failed: 'Export failed · Collection remains on this device',
};
