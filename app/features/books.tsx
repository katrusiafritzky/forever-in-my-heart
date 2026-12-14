import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function BooksPlaceholder() {
  return (
    <PlaceholderScreen
      title="My Forever Keepsakes"
      phase="Phase 4"
      summary="Digital memory books and keepsakes — select memories, preview, and PDF layouts are planned for Phase 4. Advanced layouts are Plus-gated later."
      plannedActions={['Select memories', 'Preview', 'Basic PDF', 'Advanced layouts for Plus']}
    />
  );
}
