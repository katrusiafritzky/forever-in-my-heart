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
      <PhaseBadge label="Create hub" />
      <AppText variant="title" weight="semibold">
        Create
      </AppText>
      <AppText variant="body">
        Choose what you would like to create. Voice, video, photos, letters, and soundtrack
        collections can be saved on this device now.
      </AppText>
      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <FeatureLink
          href="/features/voice"
          title="Voice memory"
          subtitle="My Voice Journal — record on this device"
          accessibilityHint="Opens My Voice Journal"
        />
        <FeatureLink
          href="/features/video"
          title="Video memory"
          subtitle="My Video Memories — record or import on this device"
          accessibilityHint="Opens My Video Memories"
        />
        <FeatureLink
          href="/features/moments-together"
          title="Photo moment"
          subtitle="Moments Together — take or import on this device"
          accessibilityHint="Opens Moments Together"
        />
        <FeatureLink
          href="/features/letters"
          title="Letter"
          subtitle="Letters From My Heart — write or dictate on this device"
          accessibilityHint="Opens Letters From My Heart"
        />
        <FeatureLink
          href="/features/soundtrack"
          title="Song dedication"
          subtitle="The Soundtrack of My Life — collections & links"
          accessibilityHint="Opens The Soundtrack of My Life"
        />
        <FeatureLink href="/features/kitchen" title="Recipe" subtitle="Phase 4 placeholder" />
        <FeatureLink href="/features/life-story" title="Life story response" subtitle="Phase 4" />
      </View>
    </Screen>
  );
}
