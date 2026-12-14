import * as Crypto from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';

const VOICE_FOLDER = 'voice-recordings';

/** Ensures persistent voice storage under the app document directory (not cache). */
export function getVoiceRecordingsDirectory(): Directory {
  const dir = new Directory(Paths.document, VOICE_FOLDER);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

export async function createVoiceRecordingId(): Promise<string> {
  return Crypto.randomUUID();
}

/**
 * Moves the recorder output into `document/voice-recordings/{id}.m4a`.
 * Returns the final persistent file URI and byte size.
 */
export async function persistVoiceAudioFile(
  tempUri: string,
  recordingId: string,
  mimeType: string,
): Promise<{ fileUri: string; fileSizeBytes: number }> {
  const extension = mimeType.includes('webm') ? 'webm' : mimeType.includes('wav') ? 'wav' : 'm4a';
  const destDir = getVoiceRecordingsDirectory();
  const destFile = new File(destDir, `${recordingId}.${extension}`);
  const sourceFile = new File(tempUri);

  if (!sourceFile.exists) {
    throw new Error('Recording file was not found. Please try recording again.');
  }

  if (sourceFile.uri === destFile.uri) {
    const size = sourceFile.size ?? 0;
    if (size <= 0) {
      throw new Error('Recording file is empty. Please try again.');
    }
    return { fileUri: destFile.uri, fileSizeBytes: size };
  }

  await sourceFile.move(destFile);

  const size = destFile.size ?? 0;
  if (size <= 0) {
    throw new Error('Saved recording file is empty.');
  }

  return { fileUri: destFile.uri, fileSizeBytes: size };
}

export function recordingFileExists(fileUri: string): boolean {
  try {
    return new File(fileUri).exists;
  } catch {
    return false;
  }
}