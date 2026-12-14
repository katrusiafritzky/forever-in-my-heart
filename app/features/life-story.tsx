import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function LifeStoryPlaceholder() {
  return (
    <PlaceholderScreen
      title="My Life Story"
      phase="Phase 4"
      summary="Optional prompts, multi-format responses, chapters, and opt-in reminders are planned for Phase 4."
      plannedActions={['Optional prompts', 'Skip', 'Text / voice / video response', 'Chapters', 'Reminders opt-in']}
    />
  );
}
