import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { useIsClient } from '@/hooks/useIsClient';
import { exportVoiceRecording } from '@/lib/voice/exportRecording';
import { formatDurationMs } from '@/lib/voice/format';
import { voiceRecordingRepository } from '@/lib/voice/VoiceRecordingRepository';
import type { VoiceRecording } from '@/lib/voice/types';
import { colors, spacing, touchTarget, typography } from '@/theme/tokens';

function VoiceRecordingDetailContent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [recording, setRecording] = useState<VoiceRecording | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [metadataSaving, setMetadataSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const player = useAudioPlayer(recording?.fileUri ?? null);
  const playerStatus = useAudioPlayerStatus(player);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const item = await voiceRecordingRepository.getById(id);
      if (!item) {
        setError('This recording could not be found on this device.');
        setRecording(null);
        return;
      }
      setRecording(item);
      setTitle(item.title);
      setDescription(item.description);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load recording.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    return () => {
      try {
        player.pause();
      } catch {
        // Player may already be released.
      }
    };
  }, [player]);

  const handlePlayPause = () => {
    if (!recording) return;
    setMessage(null);
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  const handleSaveMetadata = async () => {
    if (!recording) return;
    setMetadataSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await voiceRecordingRepository.updateMetadata(recording.id, {
        title: title.trim() || recording.title,
        description: description.trim(),
      });
      setRecording(updated);
      setTitle(updated.title);
      setDescription(updated.description);
      setMessage('Metadata saved. Original audio file was not changed.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save metadata.');
    } finally {
      setMetadataSaving(false);
    }
  };

  const handleExport = async () => {
    if (!recording) return;
    setExporting(true);
    setError(null);
    setMessage(null);
    try {
      await exportVoiceRecording(recording);
      setMessage('Export opened. Save or open the original audio file outside the app.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <Screen scroll={false}>
        <ActivityIndicator color={colors.deepForest} accessibilityLabel="Loading recording" />
      </Screen>
    );
  }

  if (!recording) {
    return (
      <Screen>
        <AppText variant="title" weight="semibold">
          Recording not found
        </AppText>
        {error ? <AppText variant="body">{error}</AppText> : null}
      </Screen>
    );
  }

  const createdLabel = new Date(recording.createdAt).toLocaleString();
  const playbackDuration = playerStatus.duration > 0 ? playerStatus.duration * 1000 : recording.durationMs;

  return (
    <Screen>
      <PhaseBadge label="Local voice memory" />
      <AppText variant="title" weight="semibold">
        {recording.title}
      </AppText>
      <AppText variant="caption" tone="muted">
        Saved {createdLabel} · {formatDurationMs(playbackDuration)} · on this device only
      </AppText>

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Playback
        </AppText>
        <PrimaryButton
          label={player.playing ? 'Pause' : 'Play'}
          onPress={handlePlayPause}
          accessibilityHint="Plays the saved original audio file"
        />
        <AppText variant="caption" tone="muted">
          Position {formatDurationMs((playerStatus.currentTime ?? 0) * 1000)} /{' '}
          {formatDurationMs(playbackDuration)}
        </AppText>
        <PrimaryButton
          label={exporting ? 'Exporting…' : 'Export original audio'}
          variant="secondary"
          onPress={handleExport}
          disabled={exporting}
          accessibilityHint="Opens the system share sheet or browser download for the original file"
        />
      </View>

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Details (metadata only)
        </AppText>
        <TextInput
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          accessibilityLabel="Title"
        />
        <TextInput
          value={description}
          onChangeText={setDescription}
          style={[styles.input, styles.inputMultiline]}
          multiline
          accessibilityLabel="Description"
        />
        <PrimaryButton
          label={metadataSaving ? 'Saving…' : 'Save details'}
          onPress={handleSaveMetadata}
          disabled={metadataSaving}
          accessibilityHint="Updates title and description without re-encoding audio"
        />
      </View>

      {message ? (
        <AppText variant="body" accessibilityRole="text">
          {message}
        </AppText>
      ) : null}
      {error ? (
        <View style={styles.errorBox} accessibilityRole="alert">
          <AppText variant="body">{error}</AppText>
        </View>
      ) : null}
    </Screen>
  );
}

export default function VoiceRecordingDetailScreen() {
  const isClient = useIsClient();
  if (!isClient) {
    return (
      <Screen scroll={false}>
        <ActivityIndicator color={colors.deepForest} accessibilityLabel="Loading voice memory" />
      </Screen>
    );
  }
  return <VoiceRecordingDetailContent />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.signatureSage,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.md,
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
    backgroundColor: colors.warmIvory,
  },
  inputMultiline: {
    minHeight: touchTarget * 2,
    textAlignVertical: 'top',
  },
  errorBox: {
    backgroundColor: colors.white,
    borderColor: colors.dustyRose,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.lg,
  },
});