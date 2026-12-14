import { type Href, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, TextInput, View } from 'react-native';

import { VoiceRecordControls } from '@/components/voice/VoiceRecordControls';
import { VoiceRecordingListItem } from '@/components/voice/VoiceRecordingListItem';
import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { useIsClient } from '@/hooks/useIsClient';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { voiceRecordingRepository } from '@/lib/voice/VoiceRecordingRepository';
import { defaultVoiceTitle } from '@/lib/voice/format';
import { File } from 'expo-file-system';
import { inferRecordingMimeType } from '@/lib/voice/recordingOptions';
import type { VoiceRecording } from '@/lib/voice/types';
import { colors, spacing, touchTarget, typography } from '@/theme/tokens';

type RecorderMode = 'idle' | 'recording' | 'paused' | 'save';

function VoiceJournalScreenContent() {
  const router = useRouter();
  const { start } = useLocalSearchParams<{ start?: string }>();
  const {
    ready,
    permission,
    error,
    setError,
    durationMillis,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    resetRecorder,
  } = useVoiceRecorder();

  const [mode, setMode] = useState<RecorderMode>('idle');
  const [recordings, setRecordings] = useState<VoiceRecording[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pendingUri, setPendingUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);

  const refreshList = useCallback(async () => {
    setLoadingList(true);
    try {
      const items = await voiceRecordingRepository.listAll();
      setRecordings(items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load recordings.');
    } finally {
      setLoadingList(false);
    }
  }, [setError]);

  useFocusEffect(
    useCallback(() => {
      void refreshList();
    }, [refreshList]),
  );

  const autoStart = start === '1' || start === 'true';
  useEffect(() => {
    if (!ready || !autoStart || permission !== 'granted' || mode !== 'idle') return;
    void (async () => {
      const ok = await startRecording();
      if (ok) setMode('recording');
    })();
  }, [ready, autoStart, permission, mode, startRecording]);

  const controlsMode = useMemo<RecorderMode>(() => mode, [mode]);

  const handleStart = async () => {
    const ok = await startRecording();
    if (ok) setMode('recording');
  };

  const handlePause = () => {
    pauseRecording();
    setMode('paused');
  };

  const handleResume = () => {
    resumeRecording();
    setMode('recording');
  };

  const handleStop = async () => {
    const uri = await stopRecording();
    if (!uri) return;
    setPendingUri(uri);
    setTitle(defaultVoiceTitle());
    setDescription('');
    setSaveError(null);
    setMode('save');
  };

  const handleDiscardSave = async () => {
    if (pendingUri) {
      try {
        const tempFile = new File(pendingUri);
        if (tempFile.exists) {
          tempFile.delete();
        }
      } catch {
        // Best-effort cleanup of unsaved temp audio.
      }
    }
    setPendingUri(null);
    setMode('idle');
    setSaveError(null);
    await resetRecorder();
  };

  const handleSave = async () => {
    if (!pendingUri) return;
    setSaving(true);
    setSaveError(null);
    try {
      const trimmedTitle = title.trim() || defaultVoiceTitle();
      const saved = await voiceRecordingRepository.createFromTempFile({
        title: trimmedTitle,
        description: description.trim(),
        tempFileUri: pendingUri,
        mimeType: inferRecordingMimeType(pendingUri),
        durationMs: durationMillis || null,
      });
      setPendingUri(null);
      setMode('idle');
      await resetRecorder();
      await refreshList();
      router.push(`/features/voice/${saved.id}` as Href);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Could not save recording.');
    } finally {
      setSaving(false);
    }
  };

  const webNote =
    Platform.OS === 'web'
      ? 'Web preview may support recording in Chromium-based browsers. For acceptance testing, use iOS or Android in Expo Go or a development build.'
      : null;

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 2 — My Voice Journal (local)" />

      <AppText variant="title" weight="semibold">
        My Voice Journal
      </AppText>
      <AppText variant="body">
        Record private voice memories on this device. Audio is saved in the app document folder — not
        the cache — and stays local until you export or delete it.
      </AppText>

      {webNote ? (
        <AppText variant="caption" tone="muted">
          {webNote}
        </AppText>
      ) : null}

      {permission === 'denied' ? (
        <View style={styles.errorBox} accessibilityRole="alert">
          <AppText variant="body" weight="semibold">
            Microphone access is required
          </AppText>
          <AppText variant="caption">
            Enable microphone permission in system settings, then return to record.
          </AppText>
        </View>
      ) : null}

      {error ? (
        <View style={styles.errorBox} accessibilityRole="alert">
          <AppText variant="body">{error}</AppText>
        </View>
      ) : null}

      {!ready ? (
        <ActivityIndicator accessibilityLabel="Preparing audio" color={colors.deepForest} />
      ) : (
        <VoiceRecordControls
          mode={controlsMode === 'save' ? 'idle' : controlsMode}
          durationMillis={durationMillis}
          disabled={permission === 'denied' || saving || mode === 'save'}
          onStart={handleStart}
          onPause={handlePause}
          onResume={handleResume}
          onStop={handleStop}
        />
      )}

      {mode === 'save' ? (
        <View style={styles.saveCard} accessibilityRole="summary">
          <AppText variant="subtitle" weight="semibold">
            Save recording
          </AppText>
          <AppText variant="caption" tone="muted">
            Title and description can be edited later without changing the original audio file.
          </AppText>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            style={styles.input}
            accessibilityLabel="Recording title"
          />
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Description (optional)"
            style={[styles.input, styles.inputMultiline]}
            multiline
            accessibilityLabel="Recording description"
          />
          {saveError ? (
            <AppText variant="caption" tone="muted" accessibilityRole="alert">
              {saveError}
            </AppText>
          ) : null}
          <PrimaryButton
            label={saving ? 'Saving…' : 'Save to device'}
            onPress={handleSave}
            disabled={saving}
            accessibilityHint="Saves the original audio file and metadata on this device"
          />
          <PrimaryButton
            label="Discard"
            variant="secondary"
            onPress={handleDiscardSave}
            disabled={saving}
            accessibilityHint="Discards this recording without saving"
          />
        </View>
      ) : null}

      <View style={styles.listSection}>
        <AppText variant="subtitle" weight="semibold">
          Saved recordings
        </AppText>
        {loadingList ? (
          <ActivityIndicator color={colors.deepForest} accessibilityLabel="Loading recordings" />
        ) : recordings.length === 0 ? (
          <AppText variant="body" tone="muted">
            No voice memories yet. Tap Record to create your first.
          </AppText>
        ) : (
          recordings.map((item) => <VoiceRecordingListItem key={item.id} recording={item} />)
        )}
      </View>
    </Screen>
  );
}

export default function VoiceJournalScreen() {
  const isClient = useIsClient();
  if (!isClient) {
    return (
      <Screen scroll={false}>
        <ActivityIndicator color={colors.deepForest} accessibilityLabel="Loading voice journal" />
      </Screen>
    );
  }
  return <VoiceJournalScreenContent />;
}

const styles = StyleSheet.create({
  errorBox: {
    backgroundColor: colors.white,
    borderColor: colors.dustyRose,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  saveCard: {
    backgroundColor: colors.white,
    borderColor: colors.mutedGold,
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
  listSection: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});