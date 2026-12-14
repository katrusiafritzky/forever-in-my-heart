import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function MomentsTogetherPlaceholder() {
  return (
    <PlaceholderScreen
      title="Moments Together"
      phase="Phase 2"
      summary="Photo import, captions, albums, and original export are deferred to Phase 2."
      plannedActions={['Photo import', 'Caption', 'Albums', 'Original export']}
    />
  );
}
