import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { FeatureLink } from '@/components/ui/FeatureLink';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import {
  memoryRepository,
  type BackupStatus,
  type Memory,
} from '@/lib/repository';
import { colors, spacing } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();
  const [recent, setRecent] = useState<Memory[]>([]);
  const [backup, setBackup] = useState<BackupStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [memories, status] = await Promise.all([
        memoryRepository.listRecent(4),
        memoryRepository.getBackupStatus(),
      ]);
      if (!cancelled) {
        setRecent(memories);
        setBackup(status);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 1 Home — synthetic data" />

      <PrimaryButton
        label="Quick record"
        onPress={() => router.push('/features/voice')}
        accessibilityHint="Opens My Voice Journal to record a real voice memory"
      />
      <AppText variant="caption" tone="muted">
        Opens My Voice Journal — record, save, play, and export on this device (not cloud-backed-up).
      </AppText>
      <PrimaryButton
        label="Video memory"
        variant="secondary"
        onPress={() => router.push('/features/video')}
        accessibilityHint="Opens My Video Memories to record or import a video"
      />
      <AppText variant="caption" tone="muted">
        Opens My Video Memories — record or import, save, play, and export on this device (not
        cloud-backed-up).
      </AppText>
      <PrimaryButton
        label="Photo moment"
        variant="secondary"
        onPress={() => router.push('/features/moments-together')}
        accessibilityHint="Opens Moments Together to take or import photographs"
      />
      <AppText variant="caption" tone="muted">
        Opens Moments Together — take or import photos, albums, and export on this device (not
        cloud-backed-up).
      </AppText>
      <PrimaryButton
        label="Write a letter"
        variant="secondary"
        onPress={() => router.push('/features/letters')}
        accessibilityHint="Opens Letters From My Heart"
      />
      <AppText variant="caption" tone="muted">
        Opens Letters From My Heart — write, draft, attach, and export on this device (not
        cloud-backed-up). Delivery features are not available yet.
      </AppText>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Recent memories
        </AppText>
        {recent.map((memory) => (
          <View
            key={memory.id}
            style={styles.memoryRow}
            accessibilityRole="text"
            accessibilityLabel={`${memory.title}. ${memory.kind}. ${memory.summary}`}>
            <AppText variant="body" weight="semibold">
              {memory.title}
            </AppText>
            <AppText variant="caption" tone="muted">
              {memory.kind} · local demo
            </AppText>
            <AppText variant="caption">{memory.summary}</AppText>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Feature shortcuts
        </AppText>
        <FeatureLink
          href="/features/trees"
          title="Living Legacy Trees"
          subtitle="Placeholder — Phase 5"
        />
        <FeatureLink
          href="/features/soundtrack"
          title="The Soundtrack of My Life"
          subtitle="Collections, links & dedications — local"
        />
        <FeatureLink
          href="/features/vault"
          title="Private Memory Vault"
          subtitle="Local library · search · export"
        />
        <FeatureLink href="/our-story" title="Our Story" subtitle="Mission & inspiration" />
      </View>

      <View
        style={styles.backup}
        accessibilityRole="text"
        accessibilityLabel={backup?.message ?? 'Backup status loading'}>
        <AppText variant="subtitle" weight="semibold">
          Backup status
        </AppText>
        <AppText variant="body">{backup?.message ?? 'Loading…'}</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  memoryRow: {
    backgroundColor: colors.white,
    borderColor: colors.signatureSage,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  backup: {
    marginTop: spacing.md,
    backgroundColor: colors.softSage,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.sm,
  },
});
