export function formatDurationMs(durationMs: number | null | undefined): string {
  if (durationMs == null || Number.isNaN(durationMs)) return '—';
  const totalSeconds = Math.max(0, Math.round(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function defaultVoiceTitle(date = new Date()): string {
  return `Voice memory · ${date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}