import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function LettersPlaceholder() {
  return (
    <PlaceholderScreen
      title="Letters From My Heart"
      phase="Phase 2"
      summary="Write or dictate letters, attach handwriting photos, draft, and export — coming in Phase 2."
      plannedActions={['Write / dictate', 'Photo of handwriting', 'Recipient', 'Draft', 'Export']}
    />
  );
}
