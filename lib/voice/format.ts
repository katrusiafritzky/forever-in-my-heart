/** Format milliseconds as m:ss or h:mm:ss. */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** Default title from local date/time — no title required before recording. */
export function defaultVoiceTitle(date = new Date()): string {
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
  return `Voice memory · ${datePart} · ${timePart}`;
}

export function extensionFromUri(uri: string, fallback = '.m4a'): string {
  const clean = uri.split('?')[0] ?? uri;
  const match = clean.match(/(\.[a-z0-9]+)$/i);
  return match?.[1]?.toLowerCase() ?? fallback;
}

export function mimeFromExtension(ext: string): string {
  switch (ext.toLowerCase()) {
    case '.wav':
      return 'audio/wav';
    case '.mp3':
      return 'audio/mpeg';
    case '.caf':
      return 'audio/x-caf';
    case '.webm':
      return 'audio/webm';
    case '.m4a':
    case '.mp4':
    default:
      return 'audio/mp4';
  }
}
