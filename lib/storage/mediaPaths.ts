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

export function getPhotoDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'photos');
}

export function getPhotoThumbDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'photo-thumbs');
}

export function getLetterDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'letters');
}

export function getLetterExportDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'letter-exports');
}

export function getSoundtrackDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'soundtrack');
}

export function getSoundtrackExportDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'soundtrack-exports');
}

export function getVaultExportDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'vault-exports');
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
    ensureDir(getPhotoDirectory());
    ensureDir(getPhotoThumbDirectory());
    ensureDir(getLetterDirectory());
    ensureDir(getLetterExportDirectory());
    ensureDir(getSoundtrackDirectory());
    ensureDir(getSoundtrackExportDirectory());
    ensureDir(getVaultExportDirectory());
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

export function photoFile(fileName: string): File {
  return new File(getPhotoDirectory(), fileName);
}

export function photoThumbFile(fileName: string): File {
  return new File(getPhotoThumbDirectory(), fileName);
}

export function letterAttachmentFile(fileName: string): File {
  return new File(getLetterDirectory(), fileName);
}

export function letterExportFile(fileName: string): File {
  return new File(getLetterExportDirectory(), fileName);
}

export function soundtrackFile(fileName: string): File {
  return new File(getSoundtrackDirectory(), fileName);
}

export function soundtrackExportFile(fileName: string): File {
  return new File(getSoundtrackExportDirectory(), fileName);
}

export function vaultExportFile(fileName: string): File {
  return new File(getVaultExportDirectory(), fileName);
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
