export type VoiceStorageStatus = 'saved_on_device' | 'export_completed' | 'export_failed';

export interface VoiceRecording {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  lovedOneLabel: string | null;
  durationMs: number;
  mimeType: string;
  fileName: string;
  /** Path relative to document media/voice — never store secrets. */
  relativePath: string;
  byteSize: number;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  storageStatus: VoiceStorageStatus;
  /** Absolute file URI for playback/export when the file exists. */
  uri: string | null;
  fileMissing: boolean;
}

export interface VoiceRecordingInput {
  title: string;
  description?: string | null;
  category?: string | null;
  lovedOneLabel?: string | null;
  durationMs: number;
  mimeType: string;
  sourceUri: string;
}

export interface VoiceRecordingUpdate {
  title?: string;
  description?: string | null;
  category?: string | null;
  lovedOneLabel?: string | null;
  favorite?: boolean;
}

export const VOICE_CATEGORIES = [
  'Family',
  'Love',
  'Everyday',
  'Celebration',
  'Reflection',
  'Other',
] as const;

export const VOICE_PROMPTS = [
  'What made you smile today?',
  'Who are you thinking of right now?',
  'What do you want someone to remember about you?',
  'Tell a story from your kitchen table.',
  'What song is in your heart today?',
] as const;

export const STORAGE_STATUS_LABELS: Record<VoiceStorageStatus, string> = {
  saved_on_device: 'Saved on this device · Not backed up to cloud',
  export_completed: 'Export completed · Still not cloud-backed-up',
  export_failed: 'Export failed · Recording remains on this device',
};
