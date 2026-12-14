import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function VaultPlaceholder() {
  return (
    <PlaceholderScreen
      title="Private Memory Vault"
      phase="Phase 2/3"
      summary="Search, filter, open, export, backup state, and restore arrive with core memories and cloud work. Phase 1 has no vault persistence."
      plannedActions={['Search & filter', 'Open item', 'Export item / all', 'Backup state', 'Restore']}
    />
  );
}
