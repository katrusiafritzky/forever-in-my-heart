import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { FeatureLink } from '@/components/ui/FeatureLink';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { Screen } from '@/components/ui/Screen';
import { memoryRepository, type Memory } from '@/lib/repository';
import { colors, spacing } from '@/theme/tokens';

/** Feature directory — every inventory screen is reachable from here. */
export default function MemoriesScreen() {
  const [recent, setRecent] = useState<Memory[]>([]);

  useEffect(() => {
    let cancelled = false;
    memoryRepository.listRecent().then((items) => {
      if (!cancelled) setRecent(items);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Feature directory" />
      <AppText variant="title" weight="semibold">
        Memories
      </AppText>
      <AppText variant="body">
        Browse synthetic demo memories and open any feature screen. Unfinished features are clearly
        labeled placeholders.
      </AppText>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Demo memories
        </AppText>
        {recent.map((memory) => (
          <View key={memory.id} style={styles.row} accessibilityRole="text">
            <AppText variant="body" weight="semibold">
              {memory.title}
            </AppText>
            <AppText variant="caption" tone="muted">
              {memory.kind} · {memory.syncState}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          All features
        </AppText>
        <FeatureLink
          href="/features/voice"
          title="My Voice Journal"
          subtitle="Record · save · play · export (local)"
        />
        <FeatureLink
          href="/features/video"
          title="My Video Memories"
          subtitle="Record · import · play · export (local)"
        />
        <FeatureLink
          href="/features/letters"
          title="Letters From My Heart"
          subtitle="Write · draft · attach · export (local)"
        />
        <FeatureLink
          href="/features/soundtrack"
          title="The Soundtrack of My Life"
          subtitle="Collections · links · dedications · export (local)"
        />
        <FeatureLink
          href="/features/moments-together"
          title="Moments Together"
          subtitle="Take · import · albums · export (local)"
        />
        <FeatureLink
          href="/features/vault"
          title="Private Memory Vault"
          subtitle="Search · filter · export index (local)"
        />
        <FeatureLink
          href="/features/storage"
          title="Storage & downloads"
          subtitle="Local usage · exports · no cloud quota"
        />
        <FeatureLink href="/features/life-story" title="My Life Story" subtitle="Phase 4" />
        <FeatureLink href="/features/kitchen" title="From My Kitchen" subtitle="Phase 4" />
        <FeatureLink href="/features/special-moments" title="Special Moments" subtitle="Phase 4/7" />
        <FeatureLink
          href="/features/books"
          title="My Forever Keepsakes"
          subtitle="Digital memory books — Phase 4"
        />
        <FeatureLink href="/features/trees" title="Living Legacy Trees" subtitle="Phase 5" />
        <FeatureLink href="/features/gift" title="Gift a Membership" subtitle="Phase 5" />
        <FeatureLink
          href="/features/membership"
          title="Membership and Pricing"
          subtitle="Phase 5 — prices listed, payments off"
        />
        <FeatureLink href="/features/guardian" title="Trusted legacy guardian" subtitle="Phase 7" />
        <FeatureLink href="/our-story" title="Our Story & Inspiration" subtitle="Phase 1" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  row: {
    backgroundColor: colors.white,
    borderColor: colors.signatureSage,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.xs,
  },
});
