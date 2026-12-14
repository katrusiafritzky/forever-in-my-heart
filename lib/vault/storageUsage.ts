import {
  availableDiskBytes,
  getDraftDirectory,
  getLetterDirectory,
  getLetterExportDirectory,
  getPhotoDirectory,
  getPhotoThumbDirectory,
  getSoundtrackDirectory,
  getSoundtrackExportDirectory,
  getVaultExportDirectory,
  getVideoDirectory,
  getVideoThumbDirectory,
  getVoiceDirectory,
} from '@/lib/storage/mediaPaths';
import { letterRepository } from '@/lib/letter/LetterRepository';
import { photoRepository } from '@/lib/photo/PhotoRepository';
import { soundtrackRepository } from '@/lib/soundtrack/SoundtrackRepository';
import { videoRepository } from '@/lib/video/VideoRepository';
import { voiceRepository } from '@/lib/voice/VoiceRepository';

import type { StorageUsageReport } from './types';

function directoryBytes(getter: () => { exists: boolean; size: number | null }): number {
  try {
    const dir = getter();
    if (!dir.exists) return 0;
    return typeof dir.size === 'number' ? dir.size : 0;
  } catch {
    return 0;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export async function getStorageUsageReport(): Promise<StorageUsageReport> {
  const breakdown = [
    { label: 'Voice', bytes: directoryBytes(getVoiceDirectory) + directoryBytes(getDraftDirectory) },
    {
      label: 'Video',
      bytes: directoryBytes(getVideoDirectory) + directoryBytes(getVideoThumbDirectory),
    },
    {
      label: 'Photos',
      bytes: directoryBytes(getPhotoDirectory) + directoryBytes(getPhotoThumbDirectory),
    },
    {
      label: 'Letters',
      bytes: directoryBytes(getLetterDirectory) + directoryBytes(getLetterExportDirectory),
    },
    {
      label: 'Soundtrack',
      bytes:
        directoryBytes(getSoundtrackDirectory) + directoryBytes(getSoundtrackExportDirectory),
    },
    { label: 'Vault exports', bytes: directoryBytes(getVaultExportDirectory) },
  ];

  const totalBytes = breakdown.reduce((sum, row) => sum + row.bytes, 0);
  const free = availableDiskBytes();

  const [voiceCount, videoCount, photoCount, letterCount, collectionCount, songCount] =
    await Promise.all([
      voiceRepository.count(),
      videoRepository.count(),
      photoRepository.count(),
      letterRepository.count(),
      soundtrackRepository.countCollections(),
      soundtrackRepository.countSongs(),
    ]);

  return {
    totalBytes,
    availableDiskBytes: free,
    breakdown,
    itemCounts: {
      voice: voiceCount,
      video: videoCount,
      photo: photoCount,
      letter: letterCount,
      soundtrackCollections: collectionCount,
      soundtrackSongs: songCount,
    },
    message: `About ${formatBytes(totalBytes)} of Forever in My Heart media on this device · Not backed up to cloud${
      free !== null ? ` · ~${formatBytes(free)} free on device` : ''
    }. Complete ZIP backup/restore arrives in Phase 3.`,
  };
}

export { formatBytes };
