import { useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { FeatureLink } from '@/components/ui/FeatureLink';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { brand, spacing } from '@/theme/tokens';

export default function AccountScreen() {
  const router = useRouter();

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Account — local settings only" />
      <AppText variant="title" weight="semibold">
        Account
      </AppText>
      <AppText variant="body">
        You are using the {brand.name} local demo. There is no signed-in account in Phase 1.
      </AppText>

      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <PrimaryButton
          label="Accessibility & settings"
          onPress={() => router.push('/settings')}
          accessibilityHint="Opens local accessibility preferences"
        />
        <FeatureLink href="/our-story" title="Our Story" subtitle="Mission & inspiration" />
        <FeatureLink
          href="/features/membership"
          title="Membership and Pricing"
          subtitle="Placeholder — Phase 5 (prices listed, no payments)"
        />
        <FeatureLink
          href="/features/storage"
          title="Storage & downloads"
          subtitle="Placeholder — Phase 2/3"
        />
        <FeatureLink href="/" title="Return to Welcome" subtitle="Local demo entry" />
      </View>

      <AppText variant="caption" tone="muted">
        Account deletion and cloud privacy controls remain stubs until Phase 3.
      </AppText>
    </Screen>
  );
}
