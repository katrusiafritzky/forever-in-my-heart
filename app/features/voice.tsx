import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function VoicePlaceholder() {
  return (
    <PlaceholderScreen
      title="Voice journal"
      phase="Phase 2"
      summary="Real microphone capture, save, force-close/reopen, playback, and original export are the Phase 2 acceptance milestone. Nothing is recorded in Phase 1."
      plannedActions={[
        'Record / pause / stop where supported',
        'Title and save',
        'Playback after reopen',
        'Export original audio bytes',
        'Permission denial, interruption, and low-storage handling',
      ]}
    />
  );
}
