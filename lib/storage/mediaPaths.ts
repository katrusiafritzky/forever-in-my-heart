import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

/** Durable media root under the app document directory (not cache). */
export function getVoiceDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'voice');
}

export function getDraftDirectory(): Directory {
  return new Directory(Paths.document, 'media', 'voice-drafts');
}

export function ensureMediaDirectories(): void {
  if (Platform.OS === 'web') {
    // Document directory APIs differ on web; create best-effort.
    try {
      const voice = getVoiceDirectory();
      if (!voice.exists) voice.create({ intermediates: true, idempotent: true });
      const drafts = getDraftDirectory();
      if (!drafts.exists) drafts.create({ intermediates: true, idempotent: true });
    } catch {
      // Web may not support document paths the same way; callers handle failures.
    }
    return;
  }

  const voice = getVoiceDirectory();
  if (!voice.exists) {
    voice.create({ intermediates: true, idempotent: true });
  }
  const drafts = getDraftDirectory();
  if (!drafts.exists) {
    drafts.create({ intermediates: true, idempotent: true });
  }
}

export function voiceFile(fileName: string): File {
  return new File(getVoiceDirectory(), fileName);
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
