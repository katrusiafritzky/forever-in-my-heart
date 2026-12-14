import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function SoundtrackPlaceholder() {
  return (
    <PlaceholderScreen
      title="Soundtrack of My Life"
      phase="Phase 2"
      summary="Collections, song metadata, HTTPS links to music services, dedications, and export. No copyrighted audio is copied."
      plannedActions={[
        'Collections & covers',
        'Title / artist / link',
        'Dedications (text/audio/video later)',
        'Open external service',
        'Export metadata',
      ]}
    />
  );
}
