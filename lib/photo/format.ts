export function defaultPhotoTitle(date = new Date()): string {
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
  return `Moment · ${datePart} · ${timePart}`;
}

export function extensionFromUri(uri: string, fallback = '.jpg'): string {
  const clean = uri.split('?')[0] ?? uri;
  const match = clean.match(/(\.[a-z0-9]+)$/i);
  return match?.[1]?.toLowerCase() ?? fallback;
}

export function photoMimeFromExtension(ext: string): string {
  switch (ext.toLowerCase()) {
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.heic':
    case '.heif':
      return 'image/heic';
    case '.gif':
      return 'image/gif';
    case '.jpg':
    case '.jpeg':
    default:
      return 'image/jpeg';
  }
}

export function formatMemoryDateLabel(isoDate: string | null): string {
  if (!isoDate) return 'No date set';
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}
