import React from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type AccessibilityRole,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import { colors, spacing, touchTarget } from '@/theme/tokens';

import { AppText } from './AppText';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  accessibilityRole?: AccessibilityRole;
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  accessibilityHint,
  style,
  labelStyle,
  accessibilityRole = 'button',
}: PrimaryButtonProps) {
  const { highContrast, reducedMotion } = useAccessibility();

  const backgroundColor =
    variant === 'primary'
      ? highContrast
        ? colors.highContrastText
        : colors.deepForest
      : variant === 'secondary'
        ? highContrast
          ? colors.white
          : colors.white
        : 'transparent';

  const borderColor =
    variant === 'ghost'
      ? 'transparent'
      : highContrast
        ? colors.highContrastBorder
        : colors.signatureSage;

  const textTone = variant === 'primary' ? 'inverse' : 'default';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          opacity: disabled ? 0.45 : pressed && !reducedMotion ? 0.85 : 1,
          transform: [{ scale: pressed && !reducedMotion ? 0.98 : 1 }],
        },
        style,
      ]}>
      <View style={styles.inner}>
        <AppText variant="subtitle" weight="semibold" tone={textTone} style={labelStyle}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  inner: {
    minHeight: touchTarget - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
