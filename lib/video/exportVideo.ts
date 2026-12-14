import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';

import { videoRepository } from './VideoRepository';
import type { VideoMemory } from './types';

export type ExportResult =
  | { ok: true; method: 'share' | 'download' }
  | { ok: false; reason: string };

/** Export the original video bytes without modifying the stored file. */
export async function exportOriginalVideo(memory: VideoMemory): Promise<ExportResult> {
  if (!memory.uri || memory.fileMissing) {
    return {
      ok: false,
      reason: 'The original video file is missing on this device. It cannot be exported.',
    };
  }

  try {
    if (Platform.OS === 'web') {
      if (typeof document === 'undefined') {
        return { ok: false, reason: 'Browser download is not available in this environment.' };
      }
      const response = await fetch(memory.uri);
      if (!response.ok) throw new Error('Could not read the video file for download.');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = memory.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      await videoRepository.markExportStatus(memory.id, 'export_completed');
      return { ok: true, method: 'download' };
    }

    const available = await Sharing.isAvailableAsync();
    if (!available) {
      await videoRepository.markExportStatus(memory.id, 'export_failed');
      return { ok: false, reason: 'Sharing is not available on this device right now.' };
    }

    await Sharing.shareAsync(memory.uri, {
      mimeType: memory.mimeType,
      dialogTitle: `Export “${memory.title}”`,
      UTI: 'public.movie',
    });
    await videoRepository.markExportStatus(memory.id, 'export_completed');
    return { ok: true, method: 'share' };
  } catch (error) {
    await videoRepository.markExportStatus(memory.id, 'export_failed');
    const message = error instanceof Error ? error.message : 'Export failed.';
    return { ok: false, reason: message };
  }
}
