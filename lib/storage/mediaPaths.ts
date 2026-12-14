import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

/** Durable media root under the app document directory (not cache). */
export function getVoiceDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'voice');
}

export function getDraftDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'voice-drafts');
}

export function getVideoDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'video');
}

export function getVideoThumbDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'video-thumbs');
}

function ensureDir(dir: Directory): void {
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
}

export function ensureMediaDirectories(): void {
  try {
    ensureDir(getVoiceDirectory());
    ensureDir(getDraftDirectory());
    ensureDir(getVideoDirectory());
    ensureDir(getVideoThumbDirectory());
  } catch {
    // Web / restricted environments may not support all document paths.
  }
}

export function voiceFile(fileName: string): File {
  return new File(getVoiceDirectory(), fileName);
}

export function videoFile(fileName: string): File {
  return new File(getVideoDirectory(), fileName);
}

export function videoThumbFile(fileName: string): File {
  return new File(getVideoThumbDirectory(), fileName);
}

export function availableDiskBytes(): number | null {
  try {
    const value = Paths.availableDiskSpace;
    return typeof value === 'number' ? value : null;
  } catch {
    return null;
  }
}

/** Minimum free space caution threshold (5 MB). */
export const LOW_STORAGE_BYTES = 5 * 1024 * 1024;

export const isNativeCameraSupported = Platform.OS === 'ios' || Platform.OS === 'android';
