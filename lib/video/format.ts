import { formatDuration } from '@/lib/voice/format';

export { formatDuration };

export function defaultVideoTitle(date = new Date()): string {
  const datePart = date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `Video memory · ${datePart} · ${timePart}`;
}

export function extensionFromUri(uri: string, fallback = '.mp4'): string {
  const clean = uri.split('?')[0] ?? uri;
  const match = clean.match(/(\.[a-z0-9]+)$/i);
  return match?.[1]?.toLowerCase() ?? fallback;
}

export function videoMimeFromExtension(ext: string): string {
  switch (ext.toLowerCase()) {
    case '.mov':
      return 'video/quicktime';
    case '.webm':
      return 'video/webm';
    case '.m4v':
      return 'video/x-m4v';
    case '.mp4':
    default:
      return 'video/mp4';
  }
}
