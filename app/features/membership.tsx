import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { colors, spacing } from '@/theme/tokens';
import { useRouter } from 'expo-router';

/**
 * Membership — Phase 5 commerce placeholder.
 * Shows approved prices as read-only reference. No checkout or payments.
 */
export default function MembershipPlaceholder() {
  const router = useRouter();

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Placeholder — Phase 5 (not built)" />
      <AppText variant="title" weight="semibold">
        Membership and Pricing
      </AppText>
      <AppText variant="body">
        Approved plan prices are shown for reference only. Monthly, annual, one-time, trial,
        restore purchases, and subscription management are disabled. No payment processing until
        owner-approved sandbox review.
      </AppText>

      <View style={styles.card} accessibilityRole="summary">
        <AppText variant="subtitle" weight="semibold">
          Forever
        </AppText>
        <AppText variant="body">Monthly: $7.99</AppText>
        <AppText variant="body">Annual: $59.99</AppText>
        <AppText variant="body">One-time: $99.99</AppText>
        <AppText variant="body">Introductory one-time: $79.99</AppText>
        <AppText variant="body">Cloud storage: 10 GB</AppText>
      </View>

      <View style={styles.card} accessibilityRole="summary">
        <AppText variant="subtitle" weight="semibold">
          Forever Plus
        </AppText>
        <AppText variant="body">Monthly: $12.99</AppText>
        <AppText variant="body">Annual: $99.99</AppText>
        <AppText variant="body">One-time: $149.99</AppText>
        <AppText variant="body">Introductory one-time: $119.99</AppText>
        <AppText variant="body">Cloud storage: 50 GB</AppText>
      </View>

      <View style={styles.card} accessibilityRole="summary">
        <AppText variant="subtitle" weight="semibold">
          Both memberships
        </AppText>
        <AppText variant="body">• 14-day free trial (no auto-charge)</AppText>
        <AppText variant="body">• One-time gift memberships available</AppText>
        <AppText variant="body">• First year of managed cloud hosting with one-time purchases</AppText>
        <AppText variant="body">• Essential memory exports included</AppText>
      </View>

      <View style={styles.card} accessibilityRole="summary">
        <AppText variant="subtitle" weight="semibold">
          Living Legacy Trees (entitlements)
        </AppText>
        <AppText variant="body">
          One complimentary tree with Forever or Forever Plus one-time purchases (including gifts),
          and with Forever Plus annual memberships. Optional additional trees proposed at $9.99 each.
          Planting orders are disabled until partner approval.
        </AppText>
      </View>

      <AppText variant="caption" tone="muted">
        Planned later: checkout, trial start, terms, restore purchases, manage subscription.
      </AppText>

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
  card: {
    backgroundColor: colors.white,
    borderColor: colors.signatureSage,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.xs,
  },
});
