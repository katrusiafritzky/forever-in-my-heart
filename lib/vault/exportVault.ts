import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';

import { exportLetterAsText } from '@/lib/letter/exportLetter';
import { letterRepository } from '@/lib/letter/LetterRepository';
import { exportOriginalPhoto } from '@/lib/photo/exportPhoto';
import { photoRepository } from '@/lib/photo/PhotoRepository';
import {
  exportCollectionMetadata,
  exportSoundtrackAttachment,
} from '@/lib/soundtrack/exportSoundtrack';
import { soundtrackRepository } from '@/lib/soundtrack/SoundtrackRepository';
import {
  ensureMediaDirectories,
  vaultExportFile,
} from '@/lib/storage/mediaPaths';
import { exportOriginalVideo } from '@/lib/video/exportVideo';
import { videoRepository } from '@/lib/video/VideoRepository';
import { exportOriginalAudio } from '@/lib/voice/exportAudio';
import { voiceRepository } from '@/lib/voice/VoiceRepository';
import { brand } from '@/theme/tokens';

import { vaultLibrary } from './VaultLibrary';
import type { VaultItem } from './types';

export type ExportResult =
  | { ok: true; method: 'share' | 'download' | 'print' }
  | { ok: false; reason: string };

async function shareOrDownload(
  uri: string,
  fileName: string,
  mimeType: string,
): Promise<ExportResult> {
  try {
    if (Platform.OS === 'web') {
      if (typeof document === 'undefined') {
        return { ok: false, reason: 'Browser download is not available in this environment.' };
      }
      const response = await fetch(uri);
      if (!response.ok) throw new Error('Could not read the export file.');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      return { ok: true, method: 'download' };
    }

    const available = await Sharing.isAvailableAsync();
    if (!available) {
      return { ok: false, reason: 'Sharing is not available on this device right now.' };
    }
    await Sharing.shareAsync(uri, {
      mimeType,
      dialogTitle: `Export “${fileName}”`,
      UTI: mimeType.startsWith('text/') || mimeType.includes('json')
        ? 'public.plain-text'
        : 'public.data',
    });
    return { ok: true, method: 'share' };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Export failed.',
    };
  }
}

/** Export a readable vault index of all matching memories (metadata only). */
export async function exportVaultIndex(items: VaultItem[]): Promise<ExportResult> {
  try {
    ensureMediaDirectories();
    const lines = [
      brand.name,
      brand.tagline,
      'Private Memory Vault — export index',
      '',
      `Exported ${new Date().toISOString()}`,
      `Items: ${items.length}`,
      'Status: Saved on this device · Not backed up to cloud',
      'ZIP archive backup/restore: Phase 3 (not available yet)',
      'Essential exports are never paywalled.',
      '',
      ...items.map((item, index) => {
        return [
          `${index + 1}. [${item.kind}] ${item.title}`,
          item.description ? `   ${item.description}` : null,
          item.lovedOneLabel ? `   Loved one: ${item.lovedOneLabel}` : null,
          item.tags.length ? `   Tags: ${item.tags.join(', ')}` : null,
          `   Updated: ${item.updatedAt}`,
          `   Source: ${item.sourceLabel}`,
          `   Status: ${item.storageStatus}`,
          item.fileMissing ? '   Warning: original file missing on device' : null,
          '',
        ]
          .filter(Boolean)
          .join('\n');
      }),
    ];

    const fileName = `vault_index_${Date.now().toString(36)}.txt`;
    const file = vaultExportFile(fileName);
    if (!file.exists) file.create();
    await file.write(lines.join('\n'));
    return shareOrDownload(file.uri, fileName, 'text/plain');
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Vault index export failed.',
    };
  }
}

/** Export one vault item using the owning feature’s original-export path when possible. */
export async function exportVaultItem(item: VaultItem): Promise<ExportResult> {
  try {
    switch (item.kind) {
      case 'voice': {
        const voice = await voiceRepository.getById(item.id);
        if (!voice) return { ok: false, reason: 'Voice memory not found.' };
        return exportOriginalAudio(voice);
      }
      case 'video': {
        const video = await videoRepository.getById(item.id);
        if (!video) return { ok: false, reason: 'Video memory not found.' };
        return exportOriginalVideo(video);
      }
      case 'photo': {
        const photo = await photoRepository.getById(item.id);
        if (!photo) return { ok: false, reason: 'Photograph not found.' };
        return exportOriginalPhoto(photo);
      }
      case 'letter': {
        const letter = await letterRepository.getById(item.id);
        if (!letter) return { ok: false, reason: 'Letter not found.' };
        return exportLetterAsText(letter);
      }
      case 'song': {
        const collection = await soundtrackRepository.getCollection(item.id);
        if (!collection) return { ok: false, reason: 'Music collection not found.' };
        return exportCollectionMetadata(collection);
      }
      case 'dedication': {
        const collections = await soundtrackRepository.listCollections();
        for (const collection of collections) {
          for (const song of collection.songs) {
            const attachment = song.attachments.find((a) => a.id === item.id);
            if (attachment) {
              return exportSoundtrackAttachment(collection.id, attachment);
            }
          }
        }
        return { ok: false, reason: 'Dedication attachment not found.' };
      }
      default:
        return { ok: false, reason: 'This memory type cannot be exported yet.' };
    }
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Export failed.',
    };
  }
}

/** Architecture note for Phase 3 ZIP — does not create a restoreable archive yet. */
export async function exportZipArchitectureNote(): Promise<ExportResult> {
  ensureMediaDirectories();
  const fileName = `vault_zip_phase3_note_${Date.now().toString(36)}.txt`;
  const file = vaultExportFile(fileName);
  if (!file.exists) file.create();
  await file.write(
    [
      brand.name,
      'Private Memory Vault — ZIP architecture note',
      '',
      'Complete organized ZIP archives and backup restoration are planned for Phase 3.',
      'Phase 2F supports individual original exports and a vault metadata index only.',
      '',
      'Planned ZIP contents (future):',
      '- media/voice, media/video, media/photos, media/letters, media/soundtrack',
      '- SQLite metadata export / schema version',
      '- manifest.json with unique IDs and relative paths',
      '',
      'This note is not a backup. Do not treat it as cloud backup or restore.',
      'Essential memory exports remain free — never paywalled.',
    ].join('\n'),
  );
  return shareOrDownload(file.uri, fileName, 'text/plain');
}

export async function exportCurrentVaultIndex(
  options?: Parameters<typeof vaultLibrary.list>[0],
): Promise<ExportResult> {
  const items = await vaultLibrary.list(options ?? {});
  return exportVaultIndex(items);
}
