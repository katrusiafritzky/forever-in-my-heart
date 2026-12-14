import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme/tokens';

import { AppText } from './AppText';

interface PhaseBadgeProps {
  label: string;
}

/** Clearly marks mock / not-yet-built surfaces. */
export function PhaseBadge({ label }: PhaseBadgeProps) {
  return (
    <View
      style={styles.badge}
      accessibilityRole="text"
      accessibilityLabel={`Status: ${label}`}>
      <AppText variant="small" weight="semibold">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.softSage,
    borderColor: colors.signatureSage,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
