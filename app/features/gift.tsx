import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function GiftPlaceholder() {
  return (
    <PlaceholderScreen
      title="Gift a Membership"
      phase="Phase 5"
      summary="Gift Forever or Forever Plus one-time memberships at approved prices. Messages and redemption are commerce features. No payments or gift tokens in Phase 1."
      plannedActions={[
        'Tier (Forever / Forever Plus one-time)',
        'Message',
        'Printable / digital gift',
        'Recipient redemption',
        'Activation (cloud year begins at activation)',
      ]}
    />
  );
}
