export interface VoiceRecording {
  id: string;
  title: string;
  description: string;
  fileUri: string;
  mimeType: string;
  durationMs: number | null;
  fileSizeBytes: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVoiceRecordingInput {
  title: string;
  description?: string;
  tempFileUri: string;
  mimeType: string;
  durationMs?: number | null;
}

export interface UpdateVoiceRecordingMetadataInput {
  title: string;
  description: string;
}