import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { BrandMark } from './BrandMark';
import { PhaseBadge } from './PhaseBadge';
import { PrimaryButton } from './PrimaryButton';
import { Screen } from './Screen';

interface PlaceholderScreenProps {
  title: string;
  phase: string;
  summary: string;
  plannedActions?: string[];
}

export function PlaceholderScreen({
  title,
  phase,
  summary,
  plannedActions = [],
}: PlaceholderScreenProps) {
  const router = useRouter();

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label={`Placeholder — ${phase} (not built)`} />
      <AppText variant="title" weight="semibold">
        {title}
      </AppText>
      <AppText variant="body">{summary}</AppText>
      {plannedActions.length > 0 ? (
        <View style={styles.list} accessibilityRole="list">
          <AppText variant="subtitle" weight="semibold">
            Planned later
          </AppText>
          {plannedActions.map((item) => (
            <AppText key={item} variant="body" accessibilityRole="text">
              • {item}
            </AppText>
          ))}
        </View>
      ) : null}
      <PrimaryButton
        label="Back"
        variant="secondary"
        onPress={() => router.back()}
        accessibilityHint="Returns to the previous screen"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
});
