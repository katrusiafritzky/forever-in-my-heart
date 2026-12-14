import AsyncStorage from '@react-native-async-storage/async-storage';

import { createVoiceRecordingId, persistVoiceAudioFile, recordingFileExists } from './storage';
import type {
  CreateVoiceRecordingInput,
  UpdateVoiceRecordingMetadataInput,
  VoiceRecording,
} from './types';

const STORAGE_KEY = 'fimh.voice.recordings.v1';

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

async function readRows(): Promise<VoiceRow[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  return JSON.parse(raw) as VoiceRow[];
}

async function writeRows(rows: VoiceRow[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}

/** Web metadata store (AsyncStorage) — audio files still use document directory via expo-file-system. */
export class VoiceRecordingRepository {
  async listAll(): Promise<VoiceRecording[]> {
    const rows = await readRows();
    return rows
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .map(mapRow)
      .filter((r) => recordingFileExists(r.fileUri));
  }

  async getById(id: string): Promise<VoiceRecording | null> {
    const rows = await readRows();
    const row = rows.find((r) => r.id === id);
    if (!row) return null;
    const recording = mapRow(row);
    if (!recordingFileExists(recording.fileUri)) return null;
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

    const rows = await readRows();
    rows.push({
      id,
      title: input.title,
      description: input.description ?? '',
      file_uri: fileUri,
      mime_type: input.mimeType,
      duration_ms: input.durationMs ?? null,
      file_size_bytes: fileSizeBytes,
      created_at: now,
      updated_at: now,
    });
    await writeRows(rows);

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
    const rows = await readRows();
    const index = rows.findIndex((r) => r.id === id);
    if (index < 0) {
      throw new Error('Recording not found.');
    }
    const now = new Date().toISOString();
    rows[index] = {
      ...rows[index],
      title: input.title.trim(),
      description: input.description.trim(),
      updated_at: now,
    };
    await writeRows(rows);
    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('Recording metadata updated but file is missing.');
    }
    return updated;
  }
}

export const voiceRecordingRepository = new VoiceRecordingRepository();