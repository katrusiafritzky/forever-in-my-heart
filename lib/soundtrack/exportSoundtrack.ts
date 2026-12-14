import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';

import {
  ensureMediaDirectories,
  soundtrackExportFile,
} from '@/lib/storage/mediaPaths';
import { brand } from '@/theme/tokens';

import { soundtrackRepository } from './SoundtrackRepository';
import type { SoundtrackAttachment, SoundtrackCollection } from './types';

export type ExportResult =
  | { ok: true; method: 'share' | 'download' }
  | { ok: false; reason: string };

function sanitizeStem(value: string): string {
  return (
    value
      .trim()
      .replace(/[^\w\-]+/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 48) || 'soundtrack'
  );
}

function buildMetadataText(collection: SoundtrackCollection): string {
  const lines: (string | null)[] = [
    brand.name,
    brand.tagline,
    'The Soundtrack of My Life',
    'Every song holds a memory.',
    '',
    `Collection: ${collection.title}`,
    collection.description ? `Description: ${collection.description}` : null,
    collection.lovedOneLabel ? `Loved one: ${collection.lovedOneLabel}` : null,
    '',
    'Songs (metadata + links only — commercial music files are never copied):',
    '',
  ];

  if (collection.songs.length === 0) {
    lines.push('(No songs in this collection yet.)');
  } else {
    collection.songs.forEach((song, index) => {
      lines.push(`${index + 1}. ${song.title}`);
      if (song.artist) lines.push(`   Artist: ${song.artist}`);
      if (song.albumName) lines.push(`   Album: ${song.albumName}`);
      if (song.serviceName) lines.push(`   Service: ${song.serviceName}`);
      if (song.serviceLink) lines.push(`   Link: ${song.serviceLink}`);
      if (song.dedicationText) lines.push(`   Dedication: ${song.dedicationText}`);
      if (song.memoryDate) lines.push(`   Date: ${song.memoryDate}`);
      if (song.lovedOneLabel) lines.push(`   Reminds me of: ${song.lovedOneLabel}`);
      if (song.attachments.length) {
        lines.push(
          `   Personal attachments: ${song.attachments.map((a) => a.kind).join(', ')} (export originals separately)`,
        );
      }
      lines.push('');
    });
  }

  lines.push(
    '—',
    'Saved privately on this device. Not backed up to cloud.',
    'This export contains your metadata and links only.',
    'Copyrighted commercial music is never downloaded or redistributed by Forever in My Heart.',
    'Spotify playlist sync / API creation is not available yet.',
  );

  return lines.filter((line) => line !== null).join('\n');
}

async function shareOrDownload(
  uri: string,
  fileName: string,
  mimeType: string,
  collectionId: string,
): Promise<ExportResult> {
  try {
    if (Platform.OS === 'web') {
      if (typeof document === 'undefined') {
        return { ok: false, reason: 'Browser download is not available in this environment.' };
      }
      const response = await fetch(uri);
      if (!response.ok) throw new Error('Could not read the export file for download.');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      await soundtrackRepository.markExportStatus(collectionId, 'export_completed');
      return { ok: true, method: 'download' };
    }

    const available = await Sharing.isAvailableAsync();
    if (!available) {
      await soundtrackRepository.markExportStatus(collectionId, 'export_failed');
      return { ok: false, reason: 'Sharing is not available on this device right now.' };
    }

    await Sharing.shareAsync(uri, {
      mimeType,
      dialogTitle: `Export “${fileName}”`,
      UTI: mimeType.startsWith('text/') ? 'public.plain-text' : 'public.data',
    });
    await soundtrackRepository.markExportStatus(collectionId, 'export_completed');
    return { ok: true, method: 'share' };
  } catch (error) {
    await soundtrackRepository.markExportStatus(collectionId, 'export_failed');
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Export failed.',
    };
  }
}

/** Export collection metadata + song links + written dedications (never commercial audio). */
export async function exportCollectionMetadata(
  collection: SoundtrackCollection,
): Promise<ExportResult> {
  try {
    ensureMediaDirectories();
    const stem = sanitizeStem(collection.title);
    const fileName = `${stem}_${collection.id.slice(-6)}.txt`;
    const file = soundtrackExportFile(fileName);
    if (!file.exists) file.create();
    await file.write(buildMetadataText(collection));
    return shareOrDownload(file.uri, fileName, 'text/plain', collection.id);
  } catch (error) {
    await soundtrackRepository.markExportStatus(collection.id, 'export_failed');
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Metadata export failed.',
    };
  }
}

/** Export a personal dedication attachment original (photo/voice/video you added). */
export async function exportSoundtrackAttachment(
  collectionId: string,
  attachment: SoundtrackAttachment,
): Promise<ExportResult> {
  if (!attachment.uri || attachment.fileMissing) {
    return {
      ok: false,
      reason: 'The original personal attachment is missing on this device.',
    };
  }
  return shareOrDownload(
    attachment.uri,
    attachment.fileName,
    attachment.mimeType,
    collectionId,
  );
}
