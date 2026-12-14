import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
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

  const refresh = useCallback(() => {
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

  useFocusEffect(refresh);

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 2 — voice memories on device" />

      <PrimaryButton
        label="Quick record"
        onPress={() => router.push('/features/voice?start=1')}
        accessibilityHint="Opens My Voice Journal and starts recording"
      />
      <AppText variant="caption" tone="muted">
        Records a private voice memory saved on this device. Export the original file from the
        recording screen after saving.
      </AppText>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Recent memories
        </AppText>
        {recent.length === 0 ? (
          <AppText variant="body" tone="muted">
            No saved voice memories yet. Tap Quick record to add one.
          </AppText>
        ) : (
          recent.map((memory) => (
            <View
              key={memory.id}
              style={styles.memoryRow}
              accessibilityRole="text"
              accessibilityLabel={`${memory.title}. ${memory.kind}. ${memory.summary}`}>
              <AppText variant="body" weight="semibold">
                {memory.title}
              </AppText>
              <AppText variant="caption" tone="muted">
                {memory.kind} · saved on device
              </AppText>
              <AppText variant="caption">{memory.summary}</AppText>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Feature shortcuts
        </AppText>
        <FeatureLink
          href="/features/voice"
          title="My Voice Journal"
          subtitle="Record, play, and export on this device"
        />
        <FeatureLink
          href="/features/trees"
          title="Living Legacy Trees"
          subtitle="Placeholder — Phase 5"
        />
        <FeatureLink
          href="/features/soundtrack"
          title="Soundtrack of My Life"
          subtitle="Placeholder — Phase 2+"
        />
        <FeatureLink
          href="/features/vault"
          title="Private Memory Vault"
          subtitle="Placeholder — Phase 2/3"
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