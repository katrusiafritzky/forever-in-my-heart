import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';

import { recordingFileExists } from './storage';
import type { VoiceRecording } from './types';

export async function exportVoiceRecording(recording: VoiceRecording): Promise<void> {
  if (!recordingFileExists(recording.fileUri)) {
    throw new Error('Original audio file is missing on this device.');
  }

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const anchor = document.createElement('a');
      anchor.href = recording.fileUri;
      anchor.download = `${recording.title.replace(/[^\w.-]+/g, '_') || 'voice-memory'}.m4a`;
      anchor.rel = 'noopener';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      return;
    }
    throw new Error('Sharing is not available on this device.');
  }

  await Sharing.shareAsync(recording.fileUri, {
    mimeType: recording.mimeType,
    dialogTitle: 'Export original voice memory',
    UTI: recording.mimeType,
  });
}