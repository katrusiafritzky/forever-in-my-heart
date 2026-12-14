import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function VideoPlaceholder() {
  return (
    <PlaceholderScreen
      title="Video memories"
      phase="Phase 2"
      summary="Video record/import, thumbnails, playback, favorites, and original export are not built yet."
      plannedActions={['Record or import', 'Thumbnails', 'Playback', 'Title & favorites', 'Original export']}
    />
  );
}
