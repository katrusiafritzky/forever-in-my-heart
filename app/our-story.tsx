import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { Screen } from '@/components/ui/Screen';
import { brand, colors, spacing } from '@/theme/tokens';

export default function OurStoryScreen() {
  return (
    <Screen>
      <BrandMark showTaglines />
      <PhaseBadge label="Phase 1 — Our Story" />

      <AppText variant="title" weight="semibold">
        Our Story & Inspiration
      </AppText>

      <View style={styles.block}>
        <AppText variant="subtitle" weight="semibold">
          Mission
        </AppText>
        <AppText variant="body">
          {brand.name} is a private home for authentic memories — for people of all ages and
          abilities. There is no public feed, no followers, and no sale of private content. Your
          stories stay yours.
        </AppText>
      </View>

      <View style={styles.block}>
        <AppText variant="subtitle" weight="semibold">
          Inspiration
        </AppText>
        <AppText variant="body">
          This product is inspired by the founder’s mother. Her personal story will appear here only
          with explicit consent. Until then, this section remains a respectful placeholder — no real
          personal narrative is published in the app.
        </AppText>
      </View>

      <AppText variant="body" tone="muted">
        {brand.promise}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: colors.white,
    borderColor: colors.mutedGold,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.sm,
  },
});
