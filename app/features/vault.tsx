import { useRouter, type Href } from 'expo-router';
import React, { startTransition, useCallback, useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import {
  exportCurrentVaultIndex,
  exportVaultItem,
  exportZipArchitectureNote,
} from '@/lib/vault/exportVault';
import { formatBytes, getStorageUsageReport } from '@/lib/vault/storageUsage';
import {
  FUTURE_VAULT_KINDS,
  VAULT_KIND_LABELS,
  VAULT_STORAGE_STATUS_LABELS,
  type StorageUsageReport,
  type VaultItem,
  type VaultMemoryKind,
  type VaultSort,
} from '@/lib/vault/types';
import { vaultLibrary } from '@/lib/vault/VaultLibrary';
import { ensureMediaDirectories } from '@/lib/storage/mediaPaths';
import { colors, spacing, touchTarget, typography } from '@/theme/tokens';

const KIND_FILTERS: (VaultMemoryKind | 'all' | 'favorites')[] = [
  'all',
  'favorites',
  'voice',
  'video',
  'photo',
  'letter',
  'song',
  'dedication',
];

export default function PrivateMemoryVaultScreen() {
  const router = useRouter();
  const { highContrast } = useAccessibility();

  const [statusMessage, setStatusMessage] = useState('Ready when you are.');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [items, setItems] = useState<VaultItem[]>([]);
  const [lovedOnes, setLovedOnes] = useState<string[]>([]);
  const [usage, setUsage] = useState<StorageUsageReport | null>(null);

  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<VaultMemoryKind | 'all' | 'favorites'>('all');
  const [lovedOne, setLovedOne] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sort, setSort] = useState<VaultSort>('recent');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedKind, setSelectedKind] = useState<VaultMemoryKind | null>(null);

  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editTags, setEditTags] = useState('');

  const selected =
    items.find((i) => i.id === selectedId && i.kind === selectedKind) ?? null;

  const refresh = useCallback(async () => {
    const [rows, people, report] = await Promise.all([
      vaultLibrary.list({
        query: query.trim() || undefined,
        kind,
        lovedOne,
        dateFrom: dateFrom.trim() || null,
        dateTo: dateTo.trim() || null,
        sort,
      }),
      vaultLibrary.listLovedOnes(),
      getStorageUsageReport(),
    ]);
    startTransition(() => {
      setItems(rows);
      setLovedOnes(people);
      setUsage(report);
    });
  }, [dateFrom, dateTo, kind, lovedOne, query, sort]);

  useEffect(() => {
    ensureMediaDirectories();
    let cancelled = false;
    void (async () => {
      const [rows, people, report] = await Promise.all([
        vaultLibrary.list({
          query: query.trim() || undefined,
          kind,
          lovedOne,
          dateFrom: dateFrom.trim() || null,
          dateTo: dateTo.trim() || null,
          sort,
        }),
        vaultLibrary.listLovedOnes(),
        getStorageUsageReport(),
      ]);
      if (!cancelled) {
        startTransition(() => {
          setItems(rows);
          setLovedOnes(people);
          setUsage(report);
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dateFrom, dateTo, kind, lovedOne, query, sort]);

  const selectItem = (item: VaultItem) => {
    setSelectedId(item.id);
    setSelectedKind(item.kind);
    setEditTitle(item.title);
    setEditDescription(item.description ?? '');
    setEditTags(item.tags.join(', '));
  };

  const saveMeta = async () => {
    if (!selected) return;
    setErrorMessage(null);
    try {
      await vaultLibrary.updateMeta(selected.id, selected.kind, {
        customTitle: editTitle,
        customDescription: editDescription,
        tags: editTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setStatusMessage('Vault labels updated. Original media files were not modified.');
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save vault labels.');
    }
  };

  const runIndexExport = async () => {
    setErrorMessage(null);
    const result = await exportCurrentVaultIndex({
      query: query.trim() || undefined,
      kind,
      lovedOne,
      dateFrom: dateFrom.trim() || null,
      dateTo: dateTo.trim() || null,
      sort,
    });
    if (result.ok) {
      setStatusMessage('Vault index exported. Still not cloud-backed-up. ZIP restore is Phase 3.');
    } else {
      setErrorMessage(result.reason);
    }
  };

  const runItemExport = async () => {
    if (!selected) return;
    setErrorMessage(null);
    const result = await exportVaultItem(selected);
    if (result.ok) {
      setStatusMessage(
        result.method === 'download'
          ? 'Export downloaded. Usable outside Forever in My Heart. Still not cloud-backed-up.'
          : 'Export sheet opened. Save to Files / computer with system tools. Still not cloud-backed-up.',
      );
      await refresh();
    } else {
      setErrorMessage(result.reason);
    }
  };

  const kindFilterLabel = (value: VaultMemoryKind | 'all' | 'favorites') => {
    if (value === 'all') return 'All';
    if (value === 'favorites') return 'Favorites';
    return VAULT_KIND_LABELS[value];
  };

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 2F — Private Memory Vault" />
      <AppText variant="title" weight="semibold">
        Private Memory Vault
      </AppText>
      <AppText variant="subtitle">All your local memories, in one calm place.</AppText>
      <AppText variant="body" tone="muted">
        Browse voice, video, photos, letters, music collections, and dedications saved on this
        device. Essential exports stay free.
      </AppText>
      <AppText variant="caption" tone="muted">
        Saved on this device · Not backed up to cloud. Complete ZIP archives and restore arrive in
        Phase 3. Cloud sync is not connected.
      </AppText>

      <AppText variant="caption" weight="semibold">
        Status: {statusMessage}
      </AppText>
      {errorMessage ? (
        <AppText variant="body" style={styles.error}>
          {errorMessage}
        </AppText>
      ) : null}

      {usage ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            Storage on this device
          </AppText>
          <AppText variant="caption">{usage.message}</AppText>
          {usage.breakdown
            .filter((row) => row.bytes > 0)
            .map((row) => (
              <AppText key={row.label} variant="caption" tone="muted">
                {row.label}: {formatBytes(row.bytes)}
              </AppText>
            ))}
          <PrimaryButton
            label="Export vault index"
            onPress={() => void runIndexExport()}
            accessibilityHint="Exports a readable list of memories currently shown"
          />
          <PrimaryButton
            label="ZIP archive note (Phase 3)"
            variant="secondary"
            onPress={() =>
              void exportZipArchitectureNote().then((result) => {
                if (result.ok) {
                  setStatusMessage('Phase 3 ZIP architecture note exported. Not a backup.');
                } else {
                  setErrorMessage(result.reason);
                }
              })
            }
          />
        </View>
      ) : null}

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Search & organize
        </AppText>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onEndEditing={() => void refresh()}
          placeholder="Search titles, descriptions, tags, loved ones…"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Search vault"
          returnKeyType="search"
          onSubmitEditing={() => void refresh()}
        />
        <AppText variant="caption" weight="semibold">
          Category
        </AppText>
        <View style={styles.chipRow}>
          {KIND_FILTERS.map((value) => (
            <PrimaryButton
              key={value}
              label={kindFilterLabel(value)}
              variant={kind === value ? 'primary' : 'secondary'}
              onPress={() => setKind(value)}
              style={styles.chip}
            />
          ))}
        </View>
        <AppText variant="caption" weight="semibold">
          Loved one
        </AppText>
        <View style={styles.chipRow}>
          <PrimaryButton
            label="Anyone"
            variant={lovedOne == null ? 'primary' : 'secondary'}
            onPress={() => setLovedOne(null)}
            style={styles.chip}
          />
          {lovedOnes.map((name) => (
            <PrimaryButton
              key={name}
              label={name}
              variant={lovedOne === name ? 'primary' : 'secondary'}
              onPress={() => setLovedOne(name)}
              style={styles.chip}
            />
          ))}
        </View>
        <AppText variant="caption" weight="semibold">
          Date range (YYYY-MM-DD)
        </AppText>
        <View style={styles.row}>
          <TextInput
            value={dateFrom}
            onChangeText={setDateFrom}
            placeholder="From"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, styles.flex, highContrast && styles.inputContrast]}
            accessibilityLabel="Date from"
            autoCapitalize="none"
          />
          <TextInput
            value={dateTo}
            onChangeText={setDateTo}
            placeholder="To"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, styles.flex, highContrast && styles.inputContrast]}
            accessibilityLabel="Date to"
            autoCapitalize="none"
          />
        </View>
        <AppText variant="caption" weight="semibold">
          Sort
        </AppText>
        <View style={styles.chipRow}>
          {(
            [
              ['recent', 'Recent'],
              ['oldest', 'Oldest'],
              ['title', 'Title'],
              ['kind', 'Category'],
            ] as const
          ).map(([value, label]) => (
            <PrimaryButton
              key={value}
              label={label}
              variant={sort === value ? 'primary' : 'secondary'}
              onPress={() => setSort(value)}
              style={styles.chip}
            />
          ))}
        </View>
        <PrimaryButton label="Refresh" variant="ghost" onPress={() => void refresh()} />
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Recent & matching memories ({items.length})
        </AppText>
        {items.length === 0 ? (
          <AppText variant="body" tone="muted">
            No local memories match these filters yet. Create voice, video, photos, letters, or
            soundtrack collections first.
          </AppText>
        ) : (
          items.map((item) => (
            <View key={`${item.kind}:${item.id}`} style={styles.listItem}>
              <PrimaryButton
                label={`${item.favorite ? '★ ' : ''}[${VAULT_KIND_LABELS[item.kind]}] ${item.title}`}
                variant={
                  selectedId === item.id && selectedKind === item.kind ? 'primary' : 'secondary'
                }
                onPress={() => selectItem(item)}
                accessibilityHint="Opens vault details for this memory"
              />
              <AppText variant="caption" tone="muted">
                {item.sourceLabel}
                {item.lovedOneLabel ? ` · ${item.lovedOneLabel}` : ''}
                {item.byteSize ? ` · ${formatBytes(item.byteSize)}` : ''}
              </AppText>
              <AppText variant="caption">
                {VAULT_STORAGE_STATUS_LABELS[item.storageStatus]}
              </AppText>
              {item.fileMissing ? (
                <AppText variant="caption" style={styles.error}>
                  Original file missing on this device.
                </AppText>
              ) : null}
            </View>
          ))
        )}
      </View>

      {selected ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            {selected.title}
          </AppText>
          <AppText variant="caption" tone="muted">
            {VAULT_KIND_LABELS[selected.kind]} · {selected.sourceLabel}
          </AppText>
          <AppText variant="caption" weight="semibold">
            Vault title / description / tags
          </AppText>
          <AppText variant="caption" tone="muted">
            These labels help you organize in the vault. They do not rewrite original media bytes.
          </AppText>
          <TextInput
            value={editTitle}
            onChangeText={setEditTitle}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Vault custom title"
          />
          <TextInput
            value={editDescription}
            onChangeText={setEditDescription}
            style={[styles.input, styles.inputMultiline, highContrast && styles.inputContrast]}
            multiline
            accessibilityLabel="Vault custom description"
          />
          <TextInput
            value={editTags}
            onChangeText={setEditTags}
            placeholder="Tags, comma separated"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Vault tags"
          />
          <View style={styles.row}>
            <PrimaryButton label="Save labels" onPress={() => void saveMeta()} style={styles.flex} />
            <PrimaryButton
              label="Open in feature"
              variant="secondary"
              onPress={() => router.push(selected.href as Href)}
              style={styles.flex}
            />
          </View>
          <PrimaryButton
            label="Export this memory"
            onPress={() => void runItemExport()}
            accessibilityHint="Exports the original file or readable content for this memory"
          />
        </View>
      ) : null}

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Coming later (not built)
        </AppText>
        <AppText variant="caption" tone="muted">
          These categories are prepared in the vault architecture but are not available yet.
        </AppText>
        {FUTURE_VAULT_KINDS.map((future) => (
          <AppText key={future.kind} variant="caption">
            {future.label} — {future.phase}
          </AppText>
        ))}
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
  section: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  listItem: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  flex: {
    flexGrow: 1,
    flexBasis: '40%',
  },
  chipRow: {
    gap: spacing.sm,
  },
  chip: {
    alignSelf: 'stretch',
  },
  input: {
    minHeight: touchTarget,
    borderWidth: 1,
    borderColor: colors.signatureSage,
    borderRadius: 10,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: typography.bodyFamily,
    fontSize: typography.sizes.body,
    color: colors.warmCharcoal,
    backgroundColor: colors.white,
  },
  inputContrast: {
    borderColor: colors.highContrastBorder,
    color: colors.highContrastText,
  },
  inputMultiline: {
    minHeight: touchTarget * 2,
    textAlignVertical: 'top',
  },
  error: {
    color: colors.danger,
  },
});
