import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import React, { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  type AppStateStatus,
  Image,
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
import { VideoPlaybackPanel } from '@/components/video/VideoPlaybackPanel';
import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import {
  LOW_STORAGE_BYTES,
  availableDiskBytes,
  ensureMediaDirectories,
  isNativeCameraSupported,
} from '@/lib/storage/mediaPaths';
import { exportOriginalVideo } from '@/lib/video/exportVideo';
import {
  defaultVideoTitle,
  extensionFromUri,
  formatDuration,
  videoMimeFromExtension,
} from '@/lib/video/format';
import {
  VIDEO_CATEGORIES,
  VIDEO_QUALITY_OPTIONS,
  VIDEO_STORAGE_STATUS_LABELS,
  type VideoMemory,
  type VideoQualityOption,
} from '@/lib/video/types';
import { videoRepository } from '@/lib/video/VideoRepository';
import { colors, spacing, touchTarget, typography } from '@/theme/tokens';

type RecPhase = 'idle' | 'recording' | 'review';

export default function VideoMemoriesScreen() {
  const { highContrast, reducedMotion } = useAccessibility();
  const cameraRef = useRef<CameraView>(null);
  const recordingPromiseRef = useRef<Promise<{ uri: string } | undefined> | null>(null);

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();

  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [quality, setQuality] = useState<VideoQualityOption>('720p');
  const [cameraReady, setCameraReady] = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  const [recPhase, setRecPhase] = useState<RecPhase>('idle');
  const [recordingMs, setRecordingMs] = useState(0);
  const [pendingUri, setPendingUri] = useState<string | null>(null);
  const [pendingDurationMs, setPendingDurationMs] = useState(0);
  const [pendingSource, setPendingSource] = useState<'recorded' | 'imported'>('recorded');
  const [statusMessage, setStatusMessage] = useState('Ready when you are.');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [lovedOneLabel, setLovedOneLabel] = useState('');

  const [videos, setVideos] = useState<VideoMemory[]>([]);
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const selected = useMemo(
    () => videos.find((v) => v.id === selectedId) ?? null,
    [videos, selectedId],
  );

  const refreshList = useCallback(async () => {
    const rows = await videoRepository.list({
      query: query.trim() || undefined,
      favoritesOnly,
    });
    startTransition(() => {
      setVideos(rows);
    });
  }, [favoritesOnly, query]);

  useEffect(() => {
    ensureMediaDirectories();
    let cancelled = false;
    void (async () => {
      const rows = await videoRepository.list({
        query: query.trim() || undefined,
        favoritesOnly,
      });
      if (!cancelled) {
        startTransition(() => setVideos(rows));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [favoritesOnly, query]);

  useEffect(() => {
    const handle = (next: AppStateStatus) => {
      if (next !== 'active' && recPhase === 'recording') {
        try {
          cameraRef.current?.stopRecording();
          setStatusMessage(
            'Recording stopped when the app went to the background. Review what was captured, if anything.',
          );
        } catch {
          setErrorMessage(
            'Recording may have been interrupted. Please check whether a clip was captured before saving.',
          );
        }
      }
    };
    const sub = AppState.addEventListener('change', handle);
    return () => sub.remove();
  }, [recPhase]);

  const ensureCapturePermissions = async (): Promise<boolean> => {
    try {
      let cam = cameraPermission;
      if (!cam?.granted) {
        cam = await requestCameraPermission();
      }
      if (!cam?.granted) {
        setErrorMessage(
          'Camera access was denied. You can enable it in system Settings to record video memories.',
        );
        return false;
      }

      let mic = micPermission;
      if (!mic?.granted) {
        mic = await requestMicPermission();
      }
      if (!mic?.granted) {
        setErrorMessage(
          'Microphone access was denied. Video recording needs the mic for sound. Enable it in Settings, or import a video instead.',
        );
        return false;
      }
      return true;
    } catch {
      setErrorMessage('Could not request camera or microphone permission.');
      return false;
    }
  };

  const openCamera = async () => {
    setErrorMessage(null);
    if (!isNativeCameraSupported) {
      setErrorMessage(
        'In-app video recording needs Expo Go on iOS or Android. On web, use Import video instead.',
      );
      return;
    }
    const ok = await ensureCapturePermissions();
    if (!ok) return;
    setShowCamera(true);
    setStatusMessage('Camera ready. Press Start recording when you are ready.');
  };

  const startRecording = async () => {
    setErrorMessage(null);
    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      setErrorMessage('Storage space looks very low. Free some space before recording.');
      return;
    }
    if (!cameraRef.current || !cameraReady) {
      setErrorMessage('Camera is not ready yet. Wait a moment and try again.');
      return;
    }

    try {
      setRecPhase('recording');
      setRecordingMs(0);
      setPendingUri(null);
      setStatusMessage('Recording… Take your time. Capture what matters.');
      const promise = cameraRef.current.recordAsync({
        maxDuration: 600,
        progressUpdateInterval: 0.5,
      });
      recordingPromiseRef.current = promise;
      const result = await promise;
      recordingPromiseRef.current = null;

      if (!result?.uri) {
        setErrorMessage('Recording stopped but no video file was produced.');
        setRecPhase('idle');
        setStatusMessage('Ready when you are.');
        return;
      }

      setPendingUri(result.uri);
      setPendingDurationMs(recordingMs || 0);
      setPendingSource('recorded');
      setTitle(defaultVideoTitle());
      setDescription('');
      setRecPhase('review');
      setShowCamera(false);
      setStatusMessage('Recording stopped. Review and save when you are ready.');
    } catch (error) {
      recordingPromiseRef.current = null;
      const message = error instanceof Error ? error.message : 'Recording could not complete.';
      setErrorMessage(message);
      setRecPhase('idle');
      setStatusMessage('Ready when you are.');
    }
  };

  const stopRecording = () => {
    try {
      cameraRef.current?.stopRecording();
    } catch {
      setErrorMessage('Could not stop recording cleanly. If a file was created, try importing it.');
    }
  };

  const importVideo = async () => {
    setErrorMessage(null);
    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      setErrorMessage('Storage space looks very low. Free some space before importing.');
      return;
    }

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage(
          'Photo library access was denied. Enable it in Settings to import video memories.',
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsMultipleSelection: false,
        quality: 1,
      });

      if (result.canceled || !result.assets?.[0]?.uri) {
        setStatusMessage('Import cancelled. Ready when you are.');
        return;
      }

      const asset = result.assets[0];
      setPendingUri(asset.uri);
      setPendingDurationMs(asset.duration != null ? Math.round(asset.duration) : 0);
      setPendingSource('imported');
      setTitle(defaultVideoTitle());
      setDescription('');
      setRecPhase('review');
      setShowCamera(false);
      setStatusMessage('Video selected. Review and save when you are ready.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Import failed.';
      setErrorMessage(message);
    }
  };

  const cancelPending = () => {
    Alert.alert(
      'Discard video?',
      'This video has not been saved. Discarding cannot be undone.',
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
            setStatusMessage('Video discarded. Ready when you are.');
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
      const saved = await videoRepository.saveNew({
        title: title.trim() || defaultVideoTitle(),
        description: description.trim() || null,
        category,
        lovedOneLabel: lovedOneLabel.trim() || null,
        durationMs: pendingDurationMs,
        mimeType: videoMimeFromExtension(ext),
        sourceUri: pendingUri,
        source: pendingSource,
        quality: pendingSource === 'recorded' ? quality : null,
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

  const onSelectVideo = (item: VideoMemory) => {
    setSelectedId(item.id);
    setEditTitle(item.title);
    setEditDescription(item.description ?? '');
  };

  const saveMetadata = async () => {
    if (!selected) return;
    try {
      await videoRepository.update(selected.id, {
        title: editTitle,
        description: editDescription,
      });
      await refreshList();
      setStatusMessage('Details updated. The original video file was not modified.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not update details.');
    }
  };

  const toggleFavorite = async (item: VideoMemory) => {
    await videoRepository.update(item.id, { favorite: !item.favorite });
    await refreshList();
  };

  const deleteVideo = (item: VideoMemory) => {
    Alert.alert(
      'Delete video memory?',
      `“${item.title}” will be permanently removed from this device. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await videoRepository.delete(item.id);
            if (selectedId === item.id) setSelectedId(null);
            await refreshList();
            setStatusMessage('Video deleted from this device.');
          },
        },
      ],
    );
  };

  const exportVideo = async (item: VideoMemory) => {
    const result = await exportOriginalVideo(item);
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

  const timerMs =
    recPhase === 'recording' ? recordingMs : recPhase === 'review' ? pendingDurationMs : 0;

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 2B — My Video Memories" />
      <AppText variant="title" weight="semibold">
        My Video Memories
      </AppText>
      <AppText variant="subtitle">Capture moments. Keep them close.</AppText>
      <AppText variant="body" tone="muted">
        Record or import a video. Save it on this device. No pressure to share anywhere.
      </AppText>
      <AppText variant="caption" tone="muted">
        Memories stay on this device until you export them. Local storage alone does not protect
        against device loss or uninstalling the app. Cloud backup arrives in Phase 3. There is no
        social posting from this screen.
      </AppText>

      {Platform.OS === 'web' ? (
        <AppText variant="caption">
          Web supports import and playback best-effort. For record → force-close → export outside
          the app, use Expo Go on iOS or Android.
        </AppText>
      ) : null}

      <View
        style={[styles.recorder, highContrast && styles.recorderContrast]}
        accessibilityLabel="Video capture">
        <AppText variant="caption" weight="semibold">
          Status: {statusMessage}
        </AppText>
        <AppText
          variant="hero"
          weight="semibold"
          accessibilityLabel={`Duration ${formatDuration(timerMs)}`}>
          {formatDuration(timerMs)}
        </AppText>
        {errorMessage ? (
          <AppText variant="body" style={styles.error}>
            {errorMessage}
          </AppText>
        ) : null}

        {recPhase === 'idle' && !showCamera ? (
          <View style={styles.row}>
            <PrimaryButton
              label="Open camera"
              onPress={() => void openCamera()}
              accessibilityHint="Opens the camera to record a video memory"
              style={styles.flex}
            />
            <PrimaryButton
              label="Import video"
              variant="secondary"
              onPress={() => void importVideo()}
              accessibilityHint="Chooses an existing video from your library"
              style={styles.flex}
            />
          </View>
        ) : null}

        {showCamera && recPhase !== 'review' ? (
          <View style={styles.cameraBlock}>
            <AppText variant="caption" weight="semibold">
              Quality
            </AppText>
            <View style={styles.chipRow}>
              {VIDEO_QUALITY_OPTIONS.map((option) => (
                <PrimaryButton
                  key={option}
                  label={option}
                  variant={quality === option ? 'primary' : 'secondary'}
                  onPress={() => setQuality(option)}
                  disabled={recPhase === 'recording'}
                  style={styles.chip}
                />
              ))}
            </View>
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing={facing}
              mode="video"
              mute={false}
              videoQuality={quality}
              active={showCamera}
              onCameraReady={() => setCameraReady(true)}
              onMountError={(event) => {
                setErrorMessage(event.message || 'Camera failed to start.');
                setShowCamera(false);
              }}
              onRecordingProgress={(progress) => {
                setRecordingMs(Math.round((progress.duration || 0) * 1000));
              }}
            />
            <View style={styles.row}>
              <PrimaryButton
                label={facing === 'back' ? 'Front camera' : 'Back camera'}
                variant="secondary"
                disabled={recPhase === 'recording'}
                onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
                style={styles.flex}
              />
              {recPhase === 'idle' ? (
                <PrimaryButton
                  label="Start recording"
                  onPress={() => void startRecording()}
                  style={styles.flex}
                />
              ) : (
                <PrimaryButton label="Stop" onPress={stopRecording} style={styles.flex} />
              )}
            </View>
            {recPhase === 'idle' ? (
              <PrimaryButton
                label="Close camera"
                variant="ghost"
                onPress={() => {
                  setShowCamera(false);
                  setCameraReady(false);
                  setStatusMessage('Ready when you are.');
                }}
              />
            ) : null}
          </View>
        ) : null}

        {!cameraPermission?.granted && showCamera ? (
          <AppText variant="caption">
            Camera permission is needed to record. Use Import video if you prefer.
          </AppText>
        ) : null}
      </View>

      {recPhase === 'review' && pendingUri ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            Save this video
          </AppText>
          <AppText variant="caption" tone="muted">
            {pendingSource === 'imported' ? 'Imported from your library.' : 'Recorded just now.'}{' '}
            Title is optional — you can change it later.
          </AppText>
          <VideoPlaybackPanel key={pendingUri} uri={pendingUri} title={title || 'Pending video'} />
          <AppText variant="caption" weight="semibold">
            Title
          </AppText>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Video title"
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
            accessibilityLabel="Video description"
          />
          <AppText variant="caption" weight="semibold">
            Category (optional)
          </AppText>
          <View style={styles.chipRow}>
            {VIDEO_CATEGORIES.map((item) => (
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
              label={saving ? 'Saving…' : 'Save video'}
              onPress={() => void savePending()}
              disabled={saving}
              style={styles.flex}
            />
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Your video library
        </AppText>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onEndEditing={() => void refreshList()}
          placeholder="Search titles, descriptions, categories…"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Search video memories"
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

        {videos.length === 0 ? (
          <AppText variant="body" tone="muted">
            No saved video memories yet. Your first recording or import will appear here.
          </AppText>
        ) : (
          videos.map((item) => (
            <View key={item.id} style={styles.listItem}>
              <View style={styles.listRow}>
                {item.thumbUri ? (
                  <Image
                    source={{ uri: item.thumbUri }}
                    style={styles.thumb}
                    accessibilityLabel={`Thumbnail for ${item.title}`}
                  />
                ) : (
                  <View style={[styles.thumb, styles.thumbPlaceholder]} />
                )}
                <View style={styles.listText}>
                  <PrimaryButton
                    label={`${item.favorite ? '★ ' : ''}${item.title}`}
                    variant={selectedId === item.id ? 'primary' : 'secondary'}
                    onPress={() => onSelectVideo(item)}
                    accessibilityHint="Opens playback and details"
                  />
                  <AppText variant="caption" tone="muted">
                    {new Date(item.createdAt).toLocaleString()} · {formatDuration(item.durationMs)}
                    {item.category ? ` · ${item.category}` : ''} · {item.source}
                  </AppText>
                  <AppText variant="caption">
                    {VIDEO_STORAGE_STATUS_LABELS[item.storageStatus]}
                  </AppText>
                  {item.fileMissing ? (
                    <AppText variant="caption" style={styles.error}>
                      Original file missing on this device.
                    </AppText>
                  ) : null}
                </View>
              </View>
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
            <VideoPlaybackPanel key={selected.uri} uri={selected.uri} title={selected.title} />
          ) : (
            <AppText variant="body" style={styles.error}>
              Playback unavailable — the original file is missing.
            </AppText>
          )}
          <AppText variant="caption" weight="semibold">
            Edit title / description
          </AppText>
          <AppText variant="caption" tone="muted">
            Editing details does not change the original video file.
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
              onPress={() => void exportVideo(selected)}
              style={styles.flex}
              accessibilityHint="Shares or downloads the original video file"
            />
            <PrimaryButton
              label="Delete"
              variant="secondary"
              onPress={() => deleteVideo(selected)}
              style={styles.flex}
            />
          </View>
        </View>
      ) : null}

      {!reducedMotion ? null : (
        <AppText variant="caption" tone="muted">
          Reduced motion is on — capture indicators stay calm.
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
  cameraBlock: {
    gap: spacing.sm,
  },
  camera: {
    width: '100%',
    height: 280,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.deepForest,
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
  listRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  listText: {
    flex: 1,
    gap: spacing.xs,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: colors.softSage,
  },
  thumbPlaceholder: {
    borderWidth: 1,
    borderColor: colors.signatureSage,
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
