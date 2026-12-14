import React from 'react';
import { StyleSheet, View } from 'react-native';

import { brand, colors, spacing } from '@/theme/tokens';

import { AppText } from './AppText';

interface BrandMarkProps {
  size?: 'hero' | 'compact';
  showTaglines?: boolean;
}

export function BrandMark({ size = 'compact', showTaglines = false }: BrandMarkProps) {
  return (
    <View
      style={[styles.wrap, size === 'hero' && styles.heroWrap]}
      accessibilityRole="header"
      accessibilityLabel={`${brand.name}. ${brand.tagline}`}>
      <AppText variant={size === 'hero' ? 'hero' : 'title'} weight="semibold">
        ♡ {brand.name}
      </AppText>
      {showTaglines ? (
        <View style={styles.taglines}>
          <AppText variant="subtitle">{brand.tagline}</AppText>
          <AppText variant="body" tone="muted">
            {brand.promise}
          </AppText>
        </View>
      ) : null}
      <View style={styles.rule} accessibilityElementsHidden importantForAccessibility="no" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  heroWrap: {
    paddingTop: spacing.xl,
  },
  taglines: {
    gap: spacing.xs,
  },
  rule: {
    height: 1,
    backgroundColor: colors.mutedGold,
    marginTop: spacing.sm,
  },
});
