import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function GiftPlaceholder() {
  return (
    <PlaceholderScreen
      title="Gift membership"
      phase="Phase 5"
      summary="Gift tiers, messages, and redemption are commerce features. No payments or gift tokens in Phase 1."
      plannedActions={['Tier', 'Message', 'Printable / digital gift', 'Recipient redemption', 'Activation']}
    />
  );
}
