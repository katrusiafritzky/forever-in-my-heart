import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';
import { brand } from '@/theme/tokens';

export default function TreesPlaceholder() {
  return (
    <PlaceholderScreen
      title="Living Legacy Trees"
      phase="Phase 5"
      summary={`${brand.treesTagline} Partner planting, purchases, and certificates are disabled until owner approval and contracts. No live planting claims.`}
      plannedActions={[
        'Dedication',
        'Optional photo',
        'Preview (clearly marked)',
        'Entitlement / optional purchase',
        'Status & certificate export',
      ]}
    />
  );
}
