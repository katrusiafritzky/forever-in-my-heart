import { useRouter } from 'expo-router';
import React, { startTransition, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import {
  exportCurrentVaultIndex,
  exportZipArchitectureNote,
} from '@/lib/vault/exportVault';
import { formatBytes, getStorageUsageReport } from '@/lib/vault/storageUsage';
import type { StorageUsageReport } from '@/lib/vault/types';
import { ensureMediaDirectories } from '@/lib/storage/mediaPaths';
import { colors, spacing } from '@/theme/tokens';

export default function StorageAndDownloadsScreen() {
  const router = useRouter();
  const [usage, setUsage] = useState<StorageUsageReport | null>(null);
  const [statusMessage, setStatusMessage] = useState('Loading local storage…');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    ensureMediaDirectories();
    let cancelled = false;
    void (async () => {
      const report = await getStorageUsageReport();
      if (!cancelled) {
        startTransition(() => {
          setUsage(report);
          setStatusMessage(report.message);
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 2F — Storage & downloads" />
      <AppText variant="title" weight="semibold">
        Storage & downloads
      </AppText>
      <AppText variant="subtitle">Local usage only — no cloud quota.</AppText>
      <AppText variant="body" tone="muted">
        Memories live in this app’s document storage on your device. Essential exports are never
        paywalled.
      </AppText>

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Current status
        </AppText>
        <AppText variant="body">{statusMessage}</AppText>
        {errorMessage ? (
          <AppText variant="body" style={styles.error}>
            {errorMessage}
          </AppText>
        ) : null}
        <AppText variant="caption" tone="muted">
          Saved on this device · Not backed up to cloud
        </AppText>
      </View>

      {usage ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            Usage breakdown
          </AppText>
          <AppText variant="caption">
            Total media: {formatBytes(usage.totalBytes)}
            {usage.availableDiskBytes !== null
              ? ` · Device free space ~${formatBytes(usage.availableDiskBytes)}`
              : ''}
          </AppText>
          {usage.breakdown.map((row) => (
            <AppText key={row.label} variant="caption" tone="muted">
              {row.label}: {formatBytes(row.bytes)}
            </AppText>
          ))}
          <AppText variant="caption" weight="semibold">
            Item counts
          </AppText>
          <AppText variant="caption" tone="muted">
            Voice {usage.itemCounts.voice} · Video {usage.itemCounts.video} · Photos{' '}
            {usage.itemCounts.photo} · Letters {usage.itemCounts.letter} · Soundtrack collections{' '}
            {usage.itemCounts.soundtrackCollections} ({usage.itemCounts.soundtrackSongs} songs)
          </AppText>
        </View>
      ) : null}

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Downloads & backup
        </AppText>
        <AppText variant="caption" tone="muted">
          Use system share sheets to save exports to Files, a computer, or your own storage service.
          Forever in My Heart does not run a paid export wall.
        </AppText>
        <PrimaryButton
          label="Export vault index"
          onPress={() =>
            void exportCurrentVaultIndex().then((result) => {
              if (result.ok) {
                setStatusMessage('Vault index exported. Still not cloud-backed-up.');
              } else {
                setErrorMessage(result.reason);
              }
            })
          }
        />
        <PrimaryButton
          label="ZIP backup note (Phase 3)"
          variant="secondary"
          onPress={() =>
            void exportZipArchitectureNote().then((result) => {
              if (result.ok) {
                setStatusMessage('Phase 3 ZIP note exported. Not a restoreable backup.');
              } else {
                setErrorMessage(result.reason);
              }
            })
          }
        />
        <PrimaryButton
          label="Open Private Memory Vault"
          variant="ghost"
          onPress={() => router.push('/features/vault')}
        />
      </View>

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Not available yet
        </AppText>
        <AppText variant="caption">
          Cloud backup · remote access · complete ZIP restore · sync across devices — Phase 3
        </AppText>
        <AppText variant="caption" tone="muted">
          Paid quotas are not part of essential export. Local originals remain yours on this device.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.signatureSage,
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  error: {
    color: colors.danger,
  },
});
