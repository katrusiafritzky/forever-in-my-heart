import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import React, { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AppState,
  type AppStateStatus,
  Platform,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { LevelMeter } from '@/components/voice/LevelMeter';
import { PlaybackPanel } from '@/components/voice/PlaybackPanel';
import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import {
  LOW_STORAGE_BYTES,
  availableDiskBytes,
  ensureMediaDirectories,
} from '@/lib/storage/mediaPaths';
import { exportOriginalAudio } from '@/lib/voice/exportAudio';
import { defaultVoiceTitle, formatDuration, mimeFromExtension, extensionFromUri } from '@/lib/voice/format';
import { voiceRepository } from '@/lib/voice/VoiceRepository';
import {
  STORAGE_STATUS_LABELS,
  VOICE_CATEGORIES,
  VOICE_PROMPTS,
  type VoiceRecording,
} from '@/lib/voice/types';
import { colors, spacing, touchTarget, typography } from '@/theme/tokens';

type RecPhase = 'idle' | 'recording' | 'paused' | 'review';

const recordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  directory: 'document' as const,
  isMeteringEnabled: true,
};

export default function VoiceJournalScreen() {
  const { highContrast, reducedMotion } = useAccessibility();
  const audioRecorder = useAudioRecorder(recordingOptions);
  const recorderState = useAudioRecorderState(audioRecorder, 200);

  const [permission, setPermission] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const [recPhase, setRecPhase] = useState<RecPhase>('idle');
  const [pendingUri, setPendingUri] = useState<string | null>(null);
  const [pendingDurationMs, setPendingDurationMs] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Ready when you are.');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [lovedOneLabel, setLovedOneLabel] = useState('');
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);

  const [recordings, setRecordings] = useState<VoiceRecording[]>([]);
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const selected = useMemo(
    () => recordings.find((r) => r.id === selectedId) ?? null,
    [recordings, selectedId],
  );

  const refreshList = useCallback(async () => {
    const rows = await voiceRepository.list({
      query: query.trim() || undefined,
      favoritesOnly,
    });
    startTransition(() => {
      setRecordings(rows);
    });
  }, [favoritesOnly, query]);

  useEffect(() => {
    ensureMediaDirectories();
    let cancelled = false;
    void (async () => {
      try {
        const current = await AudioModule.getRecordingPermissionsAsync();
        if (!cancelled) {
          setPermission(current.granted ? 'granted' : current.canAskAgain ? 'unknown' : 'denied');
        }
      } catch {
        if (!cancelled) setPermission('unknown');
      }
      const rows = await voiceRepository.list({
        query: query.trim() || undefined,
        favoritesOnly,
      });
      if (!cancelled) {
        startTransition(() => setRecordings(rows));
      }
    })();
    return () => {
      cancelled = true;
    };
    // Initial + filter changes: reload library from SQLite.
  }, [favoritesOnly, query]);

  useEffect(() => {
    const handle = (next: AppStateStatus) => {
      if (next !== 'active' && recPhase === 'recording') {
        try {
          audioRecorder.pause();
          setRecPhase('paused');
          setStatusMessage('Recording paused when the app went to the background. You can resume or stop.');
        } catch {
          setErrorMessage('Recording may have been interrupted. Please stop and review if audio was captured.');
        }
      }
    };
    const sub = AppState.addEventListener('change', handle);
    return () => sub.remove();
  }, [audioRecorder, recPhase]);

  const requestMic = async (): Promise<boolean> => {
    try {
      const result = await AudioModule.requestRecordingPermissionsAsync();
      if (!result.granted) {
        setPermission('denied');
        setErrorMessage(
          'Microphone access was denied. You can enable it in system Settings to record voice memories.',
        );
        return false;
      }
      setPermission('granted');
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });
      return true;
    } catch {
      setErrorMessage('Could not request microphone permission.');
      return false;
    }
  };

  const startRecording = async () => {
    setErrorMessage(null);
    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      setErrorMessage('Storage space looks very low. Free some space before recording.');
      return;
    }

    const ok = permission === 'granted' ? true : await requestMic();
    if (!ok) return;

    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });
      await audioRecorder.prepareToRecordAsync({
        ...recordingOptions,
        fileName: `draft_${Date.now().toString(36)}`,
      });
      audioRecorder.record();
      setRecPhase('recording');
      setStatusMessage('Recording… Take your time. Speak from your heart.');
      setPendingUri(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Recording could not start.';
      setErrorMessage(message);
      setRecPhase('idle');
      setStatusMessage('Ready when you are.');
    }
  };

  const pauseRecording = () => {
    try {
      audioRecorder.pause();
      setRecPhase('paused');
      setStatusMessage('Paused. Resume when you are ready — no pressure.');
    } catch {
      setErrorMessage('Pause is not available right now. You can stop and save what you have.');
    }
  };

  const resumeRecording = () => {
    try {
      audioRecorder.record();
      setRecPhase('recording');
      setStatusMessage('Recording… Take your time. Speak from your heart.');
    } catch {
      setErrorMessage('Could not resume recording.');
    }
  };

  const stopRecording = async () => {
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      const durationMs = recorderState.durationMillis || 0;
      if (!uri) {
        setErrorMessage('Recording stopped but no audio file was produced.');
        setRecPhase('idle');
        setStatusMessage('Ready when you are.');
        return;
      }
      setPendingUri(uri);
      setPendingDurationMs(durationMs);
      setTitle(defaultVoiceTitle());
      setDescription(selectedPrompt ? `Prompt: ${selectedPrompt}` : '');
      setRecPhase('review');
      setStatusMessage('Recording stopped. Review and save when you are ready.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not stop recording.';
      setErrorMessage(message);
      setRecPhase('idle');
    }
  };

  const cancelPending = () => {
    Alert.alert(
      'Discard recording?',
      'This recording has not been saved. Discarding cannot be undone.',
      [
        { text: 'Keep reviewing', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            setPendingUri(null);
            setPendingDurationMs(0);
            setTitle('');
            setDescription('');
            setCategory(null);
            setLovedOneLabel('');
            setRecPhase('idle');
            setStatusMessage('Recording discarded. Ready when you are.');
          },
        },
      ],
    );
  };

  const savePending = async () => {
    if (!pendingUri) return;
    setSaving(true);
    setErrorMessage(null);
    try {
      const ext = extensionFromUri(pendingUri);
      const saved = await voiceRepository.saveNew({
        title: title.trim() || defaultVoiceTitle(),
        description: description.trim() || null,
        category,
        lovedOneLabel: lovedOneLabel.trim() || null,
        durationMs: pendingDurationMs,
        mimeType: mimeFromExtension(ext),
        sourceUri: pendingUri,
      });
      setPendingUri(null);
      setPendingDurationMs(0);
      setTitle('');
      setDescription('');
      setCategory(null);
      setLovedOneLabel('');
      setRecPhase('idle');
      setStatusMessage('Saved on this device. Not backed up to cloud.');
      setSelectedId(saved.id);
      setEditTitle(saved.title);
      setEditDescription(saved.description ?? '');
      await refreshList();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Save failed.';
      setErrorMessage(message);
      setStatusMessage('Save failed. Your draft file may still be on device — try again.');
    } finally {
      setSaving(false);
    }
  };

  const onSelectRecording = (item: VoiceRecording) => {
    setSelectedId(item.id);
    setEditTitle(item.title);
    setEditDescription(item.description ?? '');
  };

  const saveMetadata = async () => {
    if (!selected) return;
    try {
      await voiceRepository.update(selected.id, {
        title: editTitle,
        description: editDescription,
      });
      await refreshList();
      setStatusMessage('Details updated. The original audio file was not modified.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not update details.');
    }
  };

  const toggleFavorite = async (item: VoiceRecording) => {
    await voiceRepository.update(item.id, { favorite: !item.favorite });
    await refreshList();
  };

  const deleteRecording = (item: VoiceRecording) => {
    Alert.alert(
      'Delete voice memory?',
      `“${item.title}” will be permanently removed from this device. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await voiceRepository.delete(item.id);
            if (selectedId === item.id) setSelectedId(null);
            await refreshList();
            setStatusMessage('Recording deleted from this device.');
          },
        },
      ],
    );
  };

  const exportRecording = async (item: VoiceRecording) => {
    const result = await exportOriginalAudio(item);
    if (result.ok) {
      setStatusMessage(
        result.method === 'download'
          ? 'Export completed (browser download). Still not cloud-backed-up.'
          : 'Export sheet opened. Save or open the file outside this app. Still not cloud-backed-up.',
      );
      await refreshList();
    } else {
      setErrorMessage(result.reason);
      await refreshList();
    }
  };

  const recordingActive = recPhase === 'recording' || recPhase === 'paused';
  const timerMs =
    recordingActive || recPhase === 'review'
      ? recPhase === 'review'
        ? pendingDurationMs
        : recorderState.durationMillis
      : 0;

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 2A — My Voice Journal" />
      <AppText variant="title" weight="semibold">
        My Voice Journal
      </AppText>
      <AppText variant="subtitle">Your voice. Your memories. Your story.</AppText>
      <AppText variant="body" tone="muted">
        Take your time. Speak from your heart. No pressure. No perfect words needed.
      </AppText>
      <AppText variant="caption" tone="muted">
        Memories stay on this device until you export them. Local storage alone does not protect
        against device loss or uninstalling the app. Cloud backup arrives in Phase 3.
      </AppText>

      {Platform.OS === 'web' ? (
        <AppText variant="caption">
          Web recording depends on browser microphone support. For the full acceptance test (force
          close / reopen / export outside the app), use Expo Go on iOS or Android.
        </AppText>
      ) : null}

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Optional prompts
        </AppText>
        <AppText variant="caption" tone="muted">
          Tap a prompt for inspiration — answering is never required.
        </AppText>
        <View style={styles.chipRow}>
          {VOICE_PROMPTS.map((prompt) => (
            <PrimaryButton
              key={prompt}
              label={prompt}
              variant={selectedPrompt === prompt ? 'primary' : 'secondary'}
              onPress={() =>
                setSelectedPrompt((current) => (current === prompt ? null : prompt))
              }
              style={styles.chip}
            />
          ))}
        </View>
      </View>

      <View
        style={[styles.recorder, highContrast && styles.recorderContrast]}
        accessibilityLabel="Voice recorder">
        <AppText variant="caption" weight="semibold">
          Status: {statusMessage}
        </AppText>
        <AppText
          variant="hero"
          weight="semibold"
          accessibilityLabel={`Duration ${formatDuration(timerMs)}`}>
          {formatDuration(timerMs)}
        </AppText>
        <LevelMeter
          active={recPhase === 'recording'}
          metering={recPhase === 'recording' ? recorderState.metering : null}
        />
        {errorMessage ? (
          <AppText variant="body" style={styles.error}>
            {errorMessage}
          </AppText>
        ) : null}

        {recPhase === 'idle' ? (
          <PrimaryButton
            label="Start recording"
            onPress={() => void startRecording()}
            accessibilityHint="Starts a new voice recording after microphone permission"
            style={styles.recordButton}
          />
        ) : null}

        {recPhase === 'recording' ? (
          <View style={styles.row}>
            <PrimaryButton
              label="Pause"
              variant="secondary"
              onPress={pauseRecording}
              style={styles.flex}
            />
            <PrimaryButton label="Stop" onPress={() => void stopRecording()} style={styles.flex} />
          </View>
        ) : null}

        {recPhase === 'paused' ? (
          <View style={styles.row}>
            <PrimaryButton label="Resume" onPress={resumeRecording} style={styles.flex} />
            <PrimaryButton label="Stop" onPress={() => void stopRecording()} style={styles.flex} />
          </View>
        ) : null}

        {permission === 'denied' ? (
          <AppText variant="caption">
            Microphone permission is denied. Enable it in system settings to record.
          </AppText>
        ) : null}
      </View>

      {recPhase === 'review' && pendingUri ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            Save this recording
          </AppText>
          <AppText variant="caption" tone="muted">
            Title is optional before you record; you can change it now.
          </AppText>
          <AppText variant="caption" weight="semibold">
            Title
          </AppText>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Recording title"
          />
          <AppText variant="caption" weight="semibold">
            Description (optional)
          </AppText>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="A few words about this memory"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, styles.inputMultiline, highContrast && styles.inputContrast]}
            multiline
            accessibilityLabel="Recording description"
          />
          <AppText variant="caption" weight="semibold">
            Category (optional)
          </AppText>
          <View style={styles.chipRow}>
            {VOICE_CATEGORIES.map((item) => (
              <PrimaryButton
                key={item}
                label={item}
                variant={category === item ? 'primary' : 'secondary'}
                onPress={() => setCategory((c) => (c === item ? null : item))}
                style={styles.chip}
              />
            ))}
          </View>
          <AppText variant="caption" weight="semibold">
            Loved one (optional)
          </AppText>
          <TextInput
            value={lovedOneLabel}
            onChangeText={setLovedOneLabel}
            placeholder="Name or relationship"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Loved one association"
          />
          <View style={styles.row}>
            <PrimaryButton
              label="Discard"
              variant="secondary"
              onPress={cancelPending}
              style={styles.flex}
            />
            <PrimaryButton
              label={saving ? 'Saving…' : 'Save recording'}
              onPress={() => void savePending()}
              disabled={saving}
              style={styles.flex}
            />
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Your voice library
        </AppText>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onEndEditing={() => void refreshList()}
          placeholder="Search titles, descriptions, categories…"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Search voice recordings"
          returnKeyType="search"
          onSubmitEditing={() => void refreshList()}
        />
        <PrimaryButton
          label={favoritesOnly ? 'Showing favorites' : 'Show favorites only'}
          variant={favoritesOnly ? 'primary' : 'secondary'}
          onPress={() => {
            setFavoritesOnly((v) => !v);
          }}
        />
        <PrimaryButton label="Refresh list" variant="ghost" onPress={() => void refreshList()} />

        {recordings.length === 0 ? (
          <AppText variant="body" tone="muted">
            No saved voice memories yet. Your first recording will appear here.
          </AppText>
        ) : (
          recordings.map((item) => (
            <View key={item.id} style={styles.listItem}>
              <PrimaryButton
                label={`${item.favorite ? '★ ' : ''}${item.title}`}
                variant={selectedId === item.id ? 'primary' : 'secondary'}
                onPress={() => onSelectRecording(item)}
                accessibilityHint="Opens playback and details"
              />
              <AppText variant="caption" tone="muted">
                {new Date(item.createdAt).toLocaleString()} · {formatDuration(item.durationMs)}
                {item.category ? ` · ${item.category}` : ''}
              </AppText>
              <AppText variant="caption">{STORAGE_STATUS_LABELS[item.storageStatus]}</AppText>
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
          {selected.uri && !selected.fileMissing ? (
            <PlaybackPanel uri={selected.uri} title={selected.title} />
          ) : (
            <AppText variant="body" style={styles.error}>
              Playback unavailable — the original file is missing.
            </AppText>
          )}
          <AppText variant="caption" weight="semibold">
            Edit title / description
          </AppText>
          <AppText variant="caption" tone="muted">
            Editing details does not change the original audio file.
          </AppText>
          <TextInput
            value={editTitle}
            onChangeText={setEditTitle}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Edit title"
          />
          <TextInput
            value={editDescription}
            onChangeText={setEditDescription}
            style={[styles.input, styles.inputMultiline, highContrast && styles.inputContrast]}
            multiline
            accessibilityLabel="Edit description"
          />
          <View style={styles.row}>
            <PrimaryButton label="Save details" onPress={() => void saveMetadata()} style={styles.flex} />
            <PrimaryButton
              label={selected.favorite ? 'Unfavorite' : 'Favorite'}
              variant="secondary"
              onPress={() => void toggleFavorite(selected)}
              style={styles.flex}
            />
          </View>
          <View style={styles.row}>
            <PrimaryButton
              label="Export original"
              onPress={() => void exportRecording(selected)}
              style={styles.flex}
              accessibilityHint="Shares or downloads the original audio file"
            />
            <PrimaryButton
              label="Delete"
              variant="secondary"
              onPress={() => deleteRecording(selected)}
              style={styles.flex}
            />
          </View>
        </View>
      ) : null}

      {!reducedMotion ? null : (
        <AppText variant="caption" tone="muted">
          Reduced motion is on — recording indicators stay calm.
        </AppText>
      )}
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
  recorder: {
    backgroundColor: colors.softSage,
    borderRadius: 14,
    padding: spacing.xl,
    gap: spacing.md,
    alignItems: 'stretch',
  },
  recorderContrast: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.highContrastBorder,
  },
  recordButton: {
    minHeight: touchTarget + 16,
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
  section: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  listItem: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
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
