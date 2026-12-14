import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { FeatureLink } from '@/components/ui/FeatureLink';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { Screen } from '@/components/ui/Screen';
import { spacing } from '@/theme/tokens';

export default function CreateScreen() {
  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Create hub — voice available" />
      <AppText variant="title" weight="semibold">
        Create
      </AppText>
      <AppText variant="body">
        Choose what you would like to create. Voice memories are available on this device; other
        media types remain placeholders.
      </AppText>
      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <FeatureLink
          href="/features/voice"
          title="Voice memory"
          subtitle="Record, save, play, and export locally"
          accessibilityHint="Opens My Voice Journal"
        />
        <FeatureLink href="/features/video" title="Video memory" subtitle="Phase 2 placeholder" />
        <FeatureLink href="/features/letters" title="Letter" subtitle="Phase 2 placeholder" />
        <FeatureLink href="/features/moments-together" title="Photo moment" subtitle="Phase 2" />
        <FeatureLink href="/features/soundtrack" title="Song dedication" subtitle="Phase 2" />
        <FeatureLink href="/features/kitchen" title="Recipe" subtitle="Phase 4 placeholder" />
        <FeatureLink href="/features/life-story" title="Life story response" subtitle="Phase 4" />
      </View>
    </Screen>
  );
}
