import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function SpecialMomentsPlaceholder() {
  return (
    <PlaceholderScreen
      title="Special Moments"
      phase="Phase 4/7"
      summary="Occasion drafts are planned later. Delivery stays disabled until verified — never auto-sent from this shell."
      plannedActions={['Occasion', 'Custom date', 'Recipient', 'Draft', 'Timezone; delivery disabled until verified']}
    />
  );
}
