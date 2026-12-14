export function defaultLetterTitle(date = new Date()): string {
  const datePart = date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `Letter · ${datePart}`;
}

export function extensionFromUri(uri: string, fallback = '.bin'): string {
  const clean = uri.split('?')[0] ?? uri;
  const match = clean.match(/(\.[a-z0-9]+)$/i);
  return match?.[1]?.toLowerCase() ?? fallback;
}

export function mimeFromExtension(ext: string, kindHint?: string): string {
  switch (ext.toLowerCase()) {
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.heic':
    case '.heif':
      return 'image/heic';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.mp4':
      return 'video/mp4';
    case '.mov':
      return 'video/quicktime';
    case '.m4a':
      return 'audio/mp4';
    case '.mp3':
      return 'audio/mpeg';
    case '.wav':
      return 'audio/wav';
    case '.caf':
      return 'audio/x-caf';
    case '.txt':
      return 'text/plain';
    case '.pdf':
      return 'application/pdf';
    default:
      if (kindHint === 'voice') return 'audio/mpeg';
      if (kindHint === 'video') return 'video/mp4';
      if (kindHint === 'photo' || kindHint === 'handwriting_photo') return 'image/jpeg';
      return 'application/octet-stream';
  }
}

export function sanitizeFileStem(value: string): string {
  return value
    .trim()
    .replace(/[^\w\-]+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 48) || 'letter';
}
