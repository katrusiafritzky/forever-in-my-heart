import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';

import { voiceRepository } from './VoiceRepository';
import type { VoiceRecording } from './types';

export type ExportResult =
  | { ok: true; method: 'share' | 'download' }
  | { ok: false; reason: string };

/**
 * Export the original audio bytes without modifying the stored file.
 * Native: system share sheet. Web: browser download when possible.
 */
export async function exportOriginalAudio(recording: VoiceRecording): Promise<ExportResult> {
  if (!recording.uri || recording.fileMissing) {
    return {
      ok: false,
      reason: 'The original audio file is missing on this device. It cannot be exported.',
    };
  }

  try {
    if (Platform.OS === 'web') {
      if (typeof document === 'undefined') {
        return { ok: false, reason: 'Browser download is not available in this environment.' };
      }
      // Web Share with local files is unreliable; trigger a download instead.
      const response = await fetch(recording.uri);
      if (!response.ok) {
        throw new Error('Could not read the audio file for download.');
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = recording.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      await voiceRepository.markExportStatus(recording.id, 'export_completed');
      return { ok: true, method: 'download' };
    }

    const available = await Sharing.isAvailableAsync();
    if (!available) {
      await voiceRepository.markExportStatus(recording.id, 'export_failed');
      return {
        ok: false,
        reason: 'Sharing is not available on this device right now.',
      };
    }

    await Sharing.shareAsync(recording.uri, {
      mimeType: recording.mimeType,
      dialogTitle: `Export “${recording.title}”`,
      UTI: 'public.audio',
    });
    await voiceRepository.markExportStatus(recording.id, 'export_completed');
    return { ok: true, method: 'share' };
  } catch (error) {
    await voiceRepository.markExportStatus(recording.id, 'export_failed');
    const message = error instanceof Error ? error.message : 'Export failed.';
    return { ok: false, reason: message };
  }
}
