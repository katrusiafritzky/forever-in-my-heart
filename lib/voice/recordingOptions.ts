import { RecordingPresets, type RecordingOptions } from 'expo-audio';

/** Record directly into the app document directory (not cache). */
export const VOICE_RECORDING_OPTIONS: RecordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  directory: 'document',
};

export function inferRecordingMimeType(fileUri: string | null): string {
  if (!fileUri) return 'audio/mp4';
  if (fileUri.endsWith('.webm')) return 'audio/webm';
  if (fileUri.endsWith('.wav')) return 'audio/wav';
  return 'audio/mp4';
}