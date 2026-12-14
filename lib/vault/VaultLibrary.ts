import { letterRepository } from '@/lib/letter/LetterRepository';
import { photoRepository } from '@/lib/photo/PhotoRepository';
import { soundtrackRepository } from '@/lib/soundtrack/SoundtrackRepository';
import { videoRepository } from '@/lib/video/VideoRepository';
import { voiceRepository } from '@/lib/voice/VoiceRepository';

import { vaultMetaRepository } from './VaultMetaRepository';
import type {
  VaultItem,
  VaultItemMeta,
  VaultListOptions,
  VaultMemoryKind,
  VaultStorageStatus,
} from './types';

function metaKey(id: string, kind: VaultMemoryKind): string {
  return `${kind}:${id}`;
}

function applyMeta(
  base: VaultItem,
  metaMap: Map<string, VaultItemMeta>,
): VaultItem {
  const meta = metaMap.get(metaKey(base.id, base.kind));
  if (!meta) return base;
  const mergedTags = Array.from(new Set([...base.tags, ...meta.tags]));
  return {
    ...base,
    title: meta.customTitle?.trim() || base.title,
    description:
      meta.customDescription !== null && meta.customDescription !== undefined
        ? meta.customDescription
        : base.description,
    tags: mergedTags,
  };
}

function deriveTags(...parts: Array<string | null | undefined>): string[] {
  return Array.from(
    new Set(
      parts
        .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        .map((p) => p.trim()),
    ),
  );
}

async function buildRawItems(): Promise<VaultItem[]> {
  const [voices, videos, photos, letters, collections] = await Promise.all([
    voiceRepository.list(),
    videoRepository.list(),
    photoRepository.listPhotos(),
    letterRepository.list(),
    soundtrackRepository.listCollections(),
  ]);

  const items: VaultItem[] = [];

  for (const v of voices) {
    items.push({
      id: v.id,
      kind: 'voice',
      title: v.title,
      description: v.description,
      lovedOneLabel: v.lovedOneLabel,
      tags: deriveTags(v.category, v.lovedOneLabel, 'voice'),
      favorite: v.favorite,
      createdAt: v.createdAt,
      updatedAt: v.updatedAt,
      storageStatus: v.storageStatus as VaultStorageStatus,
      byteSize: v.byteSize,
      fileMissing: v.fileMissing,
      href: '/features/voice',
      originalUri: v.uri,
      mimeType: v.mimeType,
      sourceLabel: 'My Voice Journal',
    });
  }

  for (const v of videos) {
    items.push({
      id: v.id,
      kind: 'video',
      title: v.title,
      description: v.description,
      lovedOneLabel: v.lovedOneLabel,
      tags: deriveTags(v.category, v.lovedOneLabel, v.source, 'video'),
      favorite: v.favorite,
      createdAt: v.createdAt,
      updatedAt: v.updatedAt,
      storageStatus: v.storageStatus as VaultStorageStatus,
      byteSize: v.byteSize,
      fileMissing: v.fileMissing,
      href: '/features/video',
      originalUri: v.uri,
      mimeType: v.mimeType,
      sourceLabel: 'My Video Memories',
    });
  }

  for (const p of photos) {
    items.push({
      id: p.id,
      kind: 'photo',
      title: p.title,
      description: p.caption || p.story,
      lovedOneLabel: p.lovedOneLabel,
      tags: deriveTags(p.albumTitle, p.lovedOneLabel, p.source, 'photo'),
      favorite: p.favorite,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      storageStatus: p.storageStatus as VaultStorageStatus,
      byteSize: p.byteSize,
      fileMissing: p.fileMissing,
      href: '/features/moments-together',
      originalUri: p.uri,
      mimeType: p.mimeType,
      sourceLabel: 'Moments Together',
    });
  }

  for (const l of letters) {
    const attachmentBytes = l.attachments.reduce((sum, a) => sum + a.byteSize, 0);
    items.push({
      id: l.id,
      kind: 'letter',
      title: l.title,
      description: l.bodyText.slice(0, 160) || null,
      lovedOneLabel: l.recipientLabel,
      tags: deriveTags(l.recipientCategory, l.occasion, l.status, 'letter'),
      favorite: l.favorite,
      createdAt: l.createdAt,
      updatedAt: l.updatedAt,
      storageStatus: l.storageStatus as VaultStorageStatus,
      byteSize: attachmentBytes,
      fileMissing: l.attachments.some((a) => a.fileMissing),
      href: '/features/letters',
      originalUri: null,
      mimeType: 'text/plain',
      sourceLabel: 'Letters From My Heart',
    });
  }

  for (const c of collections) {
    const dedicationCount = c.songs.reduce((n, s) => n + s.attachments.length, 0);
    items.push({
      id: c.id,
      kind: 'song',
      title: c.title,
      description: c.description,
      lovedOneLabel: c.lovedOneLabel,
      tags: deriveTags(c.lovedOneLabel, 'soundtrack', 'music'),
      favorite: c.favorite,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      storageStatus: c.storageStatus as VaultStorageStatus,
      byteSize: 0,
      fileMissing: false,
      href: '/features/soundtrack',
      originalUri: c.coverUri,
      mimeType: null,
      sourceLabel: 'The Soundtrack of My Life',
    });

    for (const song of c.songs) {
      for (const attachment of song.attachments) {
        items.push({
          id: attachment.id,
          kind: 'dedication',
          title: `${song.title} · ${attachment.kind}`,
          description: song.dedicationText || attachment.title,
          lovedOneLabel: song.lovedOneLabel || c.lovedOneLabel,
          tags: deriveTags('dedication', attachment.kind, song.lovedOneLabel, c.title),
          favorite: song.favorite,
          createdAt: attachment.createdAt,
          updatedAt: attachment.createdAt,
          storageStatus: 'saved_on_device',
          byteSize: attachment.byteSize,
          fileMissing: attachment.fileMissing,
          href: '/features/soundtrack',
          originalUri: attachment.uri,
          mimeType: attachment.mimeType,
          sourceLabel: 'Personal dedication',
        });
      }
      if (dedicationCount === 0 && song.dedicationText) {
        // Written dedications without media still appear as searchable text via song collection.
      }
    }
  }

  return items;
}

function withinDate(iso: string, from?: string | null, to?: string | null): boolean {
  if (!from && !to) return true;
  const day = iso.slice(0, 10);
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

export class VaultLibrary {
  async list(options: VaultListOptions = {}): Promise<VaultItem[]> {
    const [raw, metaRows] = await Promise.all([buildRawItems(), vaultMetaRepository.listAll()]);
    const metaMap = new Map(metaRows.map((m) => [metaKey(m.memoryId, m.memoryKind), m]));
    let items = raw.map((item) => applyMeta(item, metaMap));

    const query = options.query?.trim().toLowerCase();
    const favoritesOnly = options.favoritesOnly || options.kind === 'favorites';
    const kind = options.kind && options.kind !== 'all' && options.kind !== 'favorites'
      ? options.kind
      : null;
    const lovedOne = options.lovedOne?.trim().toLowerCase() || null;

    if (favoritesOnly) items = items.filter((i) => i.favorite);
    if (kind) items = items.filter((i) => i.kind === kind);
    if (lovedOne) {
      items = items.filter((i) => i.lovedOneLabel?.toLowerCase().includes(lovedOne));
    }
    if (query) {
      items = items.filter((i) => {
        const hay = [
          i.title,
          i.description,
          i.lovedOneLabel,
          i.sourceLabel,
          i.kind,
          ...i.tags,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(query);
      });
    }
    items = items.filter((i) => withinDate(i.createdAt, options.dateFrom, options.dateTo));

    const sort = options.sort ?? 'recent';
    items.sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return a.createdAt.localeCompare(b.createdAt);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'kind':
          return a.kind.localeCompare(b.kind) || b.updatedAt.localeCompare(a.updatedAt);
        case 'recent':
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });

    return items;
  }

  async listLovedOnes(): Promise<string[]> {
    const items = await this.list({});
    return Array.from(
      new Set(
        items
          .map((i) => i.lovedOneLabel?.trim())
          .filter((v): v is string => Boolean(v)),
      ),
    ).sort((a, b) => a.localeCompare(b));
  }

  async updateMeta(
    memoryId: string,
    memoryKind: VaultMemoryKind,
    patch: { customTitle?: string | null; customDescription?: string | null; tags?: string[] },
  ): Promise<void> {
    await vaultMetaRepository.upsert({
      memoryId,
      memoryKind,
      ...patch,
    });
  }
}

export const vaultLibrary = new VaultLibrary();
