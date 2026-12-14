import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function GuardianPlaceholder() {
  return (
    <PlaceholderScreen
      title="Trusted legacy guardian"
      phase="Phase 7"
      summary="Invite, consent, revoke, verification, and audit. No live legacy release until legal and security review."
      plannedActions={['Invite', 'Consent', 'Revoke', 'Verification', 'Audit — no live release until reviewed']}
    />
  );
}
