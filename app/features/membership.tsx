import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function MembershipPlaceholder() {
  return (
    <PlaceholderScreen
      title="Membership"
      phase="Phase 5"
      summary="Monthly, annual, one-time, trial, restore purchases, and subscription management are disabled. No payment processing until owner-approved sandbox review."
      plannedActions={[
        'Monthly / annual / one-time',
        'Trial (no auto-charge)',
        'Terms',
        'Restore purchases',
        'Manage subscription',
      ]}
    />
  );
}
