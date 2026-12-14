import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { colors, spacing } from '@/theme/tokens';

/**
 * Welcome — Phase 1/3.
 * Brand, start, accessibility, local demo. Sign-in remains a deferred stub.
 */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <Screen>
      <BrandMark size="hero" showTaglines />
      <PhaseBadge label="Phase 1 — local demo shell" />

      <View style={styles.hero} accessibilityRole="summary">
        <AppText variant="title" weight="semibold">
          A private home for authentic memories
        </AppText>
        <AppText variant="body">
          For people of all ages and abilities. This Phase 1 build is a navigation shell with
          synthetic demo data — no cloud, billing, or media capture yet.
        </AppText>
      </View>

      <PrimaryButton
        label="Enter local demo"
        onPress={() => router.replace('/(tabs)')}
        accessibilityHint="Opens the home screen with synthetic memories"
      />
      <PrimaryButton
        label="Accessibility"
        variant="secondary"
        onPress={() => router.push('/settings')}
        accessibilityHint="Opens text size, contrast, and motion preferences"
      />
      <PrimaryButton
        label="Our Story"
        variant="secondary"
        onPress={() => router.push('/our-story')}
        accessibilityHint="Opens mission and inspiration"
      />
      <PrimaryButton
        label="Sign in later"
        variant="ghost"
        disabled
        onPress={() => {}}
        accessibilityHint="Sign-in is not available in Phase 1"
      />
      <AppText variant="caption" tone="muted">
        Sign-in and accounts arrive in Phase 3. Nothing here creates an account or sends data to a
        server.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.softSage,
    borderRadius: 14,
    padding: spacing.xl,
    gap: spacing.md,
    marginVertical: spacing.sm,
  },
});
