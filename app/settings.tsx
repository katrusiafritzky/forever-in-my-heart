import React from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { Screen } from '@/components/ui/Screen';
import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import { colors, spacing, touchTarget, type TextSizePreference } from '@/theme/tokens';

const TEXT_SIZES: { id: TextSizePreference; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'large', label: 'Large' },
  { id: 'extraLarge', label: 'Extra large' },
];

export default function SettingsScreen() {
  const {
    textSize,
    highContrast,
    reducedMotion,
    setTextSize,
    setHighContrast,
    setReducedMotion,
  } = useAccessibility();

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 1/3 — local accessibility" />
      <AppText variant="title" weight="semibold">
        Settings & accessibility
      </AppText>
      <AppText variant="body">
        These preferences stay on this device. Captions, reminders, privacy cloud controls, and
        account deletion are stubs until later phases.
      </AppText>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Text size
        </AppText>
        {TEXT_SIZES.map((option) => {
          const selected = textSize === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => setTextSize(option.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`Text size ${option.label}`}
              style={[styles.choice, selected && styles.choiceSelected]}>
              <AppText variant="body" weight={selected ? 'semibold' : 'regular'}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.row}>
        <View style={styles.rowText}>
          <AppText variant="subtitle" weight="semibold">
            High contrast
          </AppText>
          <AppText variant="caption" tone="muted">
            Stronger text and borders for readability
          </AppText>
        </View>
        <Switch
          value={highContrast}
          onValueChange={setHighContrast}
          accessibilityLabel="High contrast"
          trackColor={{ false: colors.softSage, true: colors.signatureSage }}
          thumbColor={highContrast ? colors.deepForest : colors.white}
        />
      </View>

      <View style={styles.row}>
        <View style={styles.rowText}>
          <AppText variant="subtitle" weight="semibold">
            Reduced motion
          </AppText>
          <AppText variant="caption" tone="muted">
            Softens press animations in the shell
          </AppText>
        </View>
        <Switch
          value={reducedMotion}
          onValueChange={setReducedMotion}
          accessibilityLabel="Reduced motion"
          trackColor={{ false: colors.softSage, true: colors.signatureSage }}
          thumbColor={reducedMotion ? colors.deepForest : colors.white}
        />
      </View>

      <View style={styles.stub}>
        <AppText variant="subtitle" weight="semibold">
          Coming later (stubs)
        </AppText>
        <AppText variant="body">• Captions / transcripts — when media exists (Phase 2+)</AppText>
        <AppText variant="body">• Reminders — opt-in notifications (later)</AppText>
        <AppText variant="body">• Privacy cloud controls — Phase 3</AppText>
        <AppText variant="body">• Account deletion — stub until accounts exist (Phase 3)</AppText>
        <AppText variant="caption" tone="muted">
          Account deletion is not available. No account exists in this local demo.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  choice: {
    minHeight: touchTarget,
    borderWidth: 1,
    borderColor: colors.signatureSage,
    borderRadius: 10,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  choiceSelected: {
    backgroundColor: colors.softSage,
    borderColor: colors.deepForest,
  },
  row: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.signatureSage,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: spacing.xs,
  },
  stub: {
    marginTop: spacing.md,
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.softSageMuted,
    borderRadius: 10,
  },
});
