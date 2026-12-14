import { Link, type Href } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import { colors, spacing, touchTarget } from '@/theme/tokens';

import { AppText } from './AppText';

interface FeatureLinkProps {
  href: Href;
  title: string;
  subtitle?: string;
  accessibilityHint?: string;
}

export function FeatureLink({ href, title, subtitle, accessibilityHint }: FeatureLinkProps) {
  const { highContrast, reducedMotion } = useAccessibility();

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={title}
        accessibilityHint={accessibilityHint ?? subtitle}
        style={({ pressed }) => [
          styles.row,
          {
            borderColor: highContrast ? colors.highContrastBorder : colors.signatureSage,
            backgroundColor: colors.white,
            opacity: pressed && !reducedMotion ? 0.9 : 1,
          },
          Platform.OS === 'web'
            ? ({ textDecorationLine: 'none' } as Record<string, string>)
            : undefined,
        ]}>
        <AppText variant="subtitle" weight="semibold">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted">
            {subtitle}
          </AppText>
        ) : null}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touchTarget,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.xs,
    justifyContent: 'center',
  },
});
