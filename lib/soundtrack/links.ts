import type { MusicServiceName } from './types';

const SERVICE_HOST_HINTS: Record<Exclude<MusicServiceName, 'Other'>, string[]> = {
  Spotify: ['spotify.com', 'open.spotify.com'],
  'Apple Music': ['music.apple.com', 'itunes.apple.com'],
  'YouTube Music': ['music.youtube.com'],
  YouTube: ['youtube.com', 'youtu.be', 'www.youtube.com', 'm.youtube.com'],
  'Amazon Music': ['music.amazon.com', 'amazon.com'],
};

export type LinkValidation =
  | { ok: true; normalized: string; detectedService: MusicServiceName | null }
  | { ok: false; reason: string };

/** Validate that a music link is HTTPS and looks like a URL. Never downloads audio. */
export function validateMusicLink(
  raw: string,
  preferredService?: MusicServiceName | null,
): LinkValidation {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, reason: 'Enter a music link, or leave the link blank.' };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return {
      ok: false,
      reason: 'That does not look like a valid link. Use a full https:// address from a music service.',
    };
  }

  if (url.protocol !== 'https:') {
    return {
      ok: false,
      reason: 'Only secure https:// music links are allowed. http:// and other schemes are blocked.',
    };
  }

  if (!url.hostname || url.hostname.length < 3) {
    return { ok: false, reason: 'The link is missing a website name.' };
  }

  const host = url.hostname.toLowerCase();
  let detected: MusicServiceName | null = null;
  for (const [service, hosts] of Object.entries(SERVICE_HOST_HINTS) as [
    Exclude<MusicServiceName, 'Other'>,
    string[],
  ][]) {
    if (hosts.some((h) => host === h || host.endsWith(`.${h}`))) {
      detected = service;
      break;
    }
  }

  if (preferredService && preferredService !== 'Other' && detected && detected !== preferredService) {
    return {
      ok: false,
      reason: `This link looks like ${detected}, but ${preferredService} was selected. Choose the matching service or Other.`,
    };
  }

  if (preferredService && preferredService !== 'Other' && !detected) {
    return {
      ok: false,
      reason: `This link does not look like a ${preferredService} address. Double-check the URL, or choose Other.`,
    };
  }

  return {
    ok: true,
    normalized: url.toString(),
    detectedService: detected ?? preferredService ?? 'Other',
  };
}

export function detectServiceFromLink(raw: string): MusicServiceName | null {
  const result = validateMusicLink(raw);
  return result.ok ? result.detectedService : null;
}
