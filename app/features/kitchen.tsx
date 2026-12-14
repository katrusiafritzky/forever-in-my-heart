import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function KitchenPlaceholder() {
  return (
    <PlaceholderScreen
      title="From My Kitchen"
      phase="Phase 4"
      summary="Recipes with ingredients, steps, media, story, and printable output are Phase 4."
      plannedActions={['Ingredients', 'Steps', 'Photo / video', 'Story', 'Printable recipe']}
    />
  );
}
