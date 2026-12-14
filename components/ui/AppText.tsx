import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';

import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import { colors, typography } from '@/theme/tokens';

type Variant = 'hero' | 'title' | 'subtitle' | 'body' | 'caption' | 'small';

interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: 'default' | 'muted' | 'inverse' | 'accent';
  weight?: 'regular' | 'semibold';
}

export function AppText({
  variant = 'body',
  tone = 'default',
  weight = 'regular',
  style,
  children,
  ...rest
}: AppTextProps) {
  const { fontScale, highContrast } = useAccessibility();

  const isHeading = variant === 'hero' || variant === 'title' || variant === 'subtitle';
  const fontFamily = isHeading
    ? weight === 'semibold'
      ? typography.headingFamily
      : typography.headingFamilyRegular
    : weight === 'semibold'
      ? typography.bodyFamilySemiBold
      : typography.bodyFamily;

  const colorMap = {
    default: highContrast ? colors.highContrastText : colors.warmCharcoal,
    muted: highContrast ? colors.highContrastText : colors.deepForest,
    inverse: colors.warmIvory,
    accent: highContrast ? colors.highContrastText : colors.deepForest,
  } as const;

  const textStyle: TextStyle = {
    fontFamily,
    fontSize: typography.sizes[variant] * fontScale,
    color: colorMap[tone],
    lineHeight: typography.sizes[variant] * fontScale * 1.4,
  };

  return (
    <Text style={[textStyle, style]} {...rest}>
      {children}
    </Text>
  );
}
