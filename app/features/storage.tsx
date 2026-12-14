import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function StoragePlaceholder() {
  return (
    <PlaceholderScreen
      title="Storage & downloads"
      phase="Phase 2/3"
      summary="Usage, quota, backup/restore, and ZIP export are not connected. Phase 1 remains local-only with synthetic data."
      plannedActions={['Usage & quota', 'Backup / restore', 'Export ZIP', 'Help']}
    />
  );
}
