import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';
import { brand } from '@/theme/tokens';

export default function TreesPlaceholder() {
  return (
    <PlaceholderScreen
      title="Living Legacy Trees"
      phase="Phase 5"
      summary={`${brand.treesTagline} Partner planting, purchases, and certificates are disabled until owner approval and contracts. No live planting claims.`}
      plannedActions={[
        'Dedication (person, pet, or occasion)',
        'Optional photo',
        'Preview certificate (clearly marked preview)',
        'Complimentary tree with Forever / Plus one-time purchases (incl. gifts) and Plus annual',
        'Optional additional trees — proposed $9.99 each',
        'Status & certificate export',
      ]}
    />
  );
}
