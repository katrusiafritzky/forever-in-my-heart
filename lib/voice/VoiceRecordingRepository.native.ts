import { getDatabase } from '@/lib/db/database';

import { createVoiceRecordingId, persistVoiceAudioFile, recordingFileExists } from './storage';
import type {
  CreateVoiceRecordingInput,
  UpdateVoiceRecordingMetadataInput,
  VoiceRecording,
} from './types';

type VoiceRow = {
  id: string;
  title: string;
  description: string;
  file_uri: string;
  mime_type: string;
  duration_ms: number | null;
  file_size_bytes: number | null;
  created_at: string;
  updated_at: string;
};

function mapRow(row: VoiceRow): VoiceRecording {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    fileUri: row.file_uri,
    mimeType: row.mime_type,
    durationMs: row.duration_ms,
    fileSizeBytes: row.file_size_bytes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class VoiceRecordingRepository {
  async listAll(): Promise<VoiceRecording[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<VoiceRow>(
      'SELECT * FROM voice_recordings ORDER BY datetime(created_at) DESC',
    );
    return rows.map(mapRow).filter((r) => recordingFileExists(r.fileUri));
  }

  async getById(id: string): Promise<VoiceRecording | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<VoiceRow>(
      'SELECT * FROM voice_recordings WHERE id = ?',
      id,
    );
    if (!row) return null;
    const recording = mapRow(row);
    if (!recordingFileExists(recording.fileUri)) {
      return null;
    }
    return recording;
  }

  async createFromTempFile(input: CreateVoiceRecordingInput): Promise<VoiceRecording> {
    const id = await createVoiceRecordingId();
    const now = new Date().toISOString();
    const { fileUri, fileSizeBytes } = await persistVoiceAudioFile(
      input.tempFileUri,
      id,
      input.mimeType,
    );

    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO voice_recordings (
        id, title, description, file_uri, mime_type, duration_ms, file_size_bytes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.title,
      input.description ?? '',
      fileUri,
      input.mimeType,
      input.durationMs ?? null,
      fileSizeBytes,
      now,
      now,
    );

    const saved = await this.getById(id);
    if (!saved) {
      throw new Error('Recording saved but could not be loaded.');
    }
    return saved;
  }

  async updateMetadata(
    id: string,
    input: UpdateVoiceRecordingMetadataInput,
  ): Promise<VoiceRecording> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const result = await db.runAsync(
      `UPDATE voice_recordings SET title = ?, description = ?, updated_at = ? WHERE id = ?`,
      input.title.trim(),
      input.description.trim(),
      now,
      id,
    );
    if (result.changes === 0) {
      throw new Error('Recording not found.');
    }
    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('Recording metadata updated but file is missing.');
    }
    return updated;
  }
}

export const voiceRecordingRepository = new VoiceRecordingRepository();