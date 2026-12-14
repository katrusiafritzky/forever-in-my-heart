import * as ImagePicker from 'expo-image-picker';
import React, { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import { exportOriginalPhoto } from '@/lib/photo/exportPhoto';
import {
  defaultPhotoTitle,
  extensionFromUri,
  formatMemoryDateLabel,
  photoMimeFromExtension,
} from '@/lib/photo/format';
import { photoRepository } from '@/lib/photo/PhotoRepository';
import {
  PHOTO_STORAGE_STATUS_LABELS,
  type PhotoAlbum,
  type PhotoMemory,
  type PhotoSourceKind,
} from '@/lib/photo/types';
import {
  LOW_STORAGE_BYTES,
  availableDiskBytes,
  ensureMediaDirectories,
} from '@/lib/storage/mediaPaths';
import { colors, spacing, touchTarget, typography } from '@/theme/tokens';

type PendingAsset = {
  uri: string;
  width: number | null;
  height: number | null;
  source: PhotoSourceKind;
};

export default function MomentsTogetherScreen() {
  const { highContrast } = useAccessibility();

  const [statusMessage, setStatusMessage] = useState('Ready when you are.');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [pendingAssets, setPendingAssets] = useState<PendingAsset[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [story, setStory] = useState('');
  const [a11yDescription, setA11yDescription] = useState('');
  const [lovedOneLabel, setLovedOneLabel] = useState('');
  const [memoryDate, setMemoryDate] = useState('');
  const [pendingAlbumId, setPendingAlbumId] = useState<string | null>(null);

  const [albums, setAlbums] = useState<PhotoAlbum[]>([]);
  const [photos, setPhotos] = useState<PhotoMemory[]>([]);
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [filterAlbumId, setFilterAlbumId] = useState<string | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editStory, setEditStory] = useState('');
  const [editA11y, setEditA11y] = useState('');
  const [editLovedOne, setEditLovedOne] = useState('');
  const [editMemoryDate, setEditMemoryDate] = useState('');
  const [editAlbumId, setEditAlbumId] = useState<string | null>(null);

  const selected = useMemo(
    () => photos.find((p) => p.id === selectedId) ?? null,
    [photos, selectedId],
  );

  const refresh = useCallback(async () => {
    const [albumRows, photoRows] = await Promise.all([
      photoRepository.listAlbums(),
      photoRepository.listPhotos({
        query: query.trim() || undefined,
        favoritesOnly,
        albumId: filterAlbumId === 'all' ? undefined : filterAlbumId,
      }),
    ]);
    startTransition(() => {
      setAlbums(albumRows);
      setPhotos(photoRows);
    });
  }, [favoritesOnly, filterAlbumId, query]);

  useEffect(() => {
    ensureMediaDirectories();
    let cancelled = false;
    void (async () => {
      const [albumRows, photoRows] = await Promise.all([
        photoRepository.listAlbums(),
        photoRepository.listPhotos({
          query: query.trim() || undefined,
          favoritesOnly,
          albumId: filterAlbumId === 'all' ? undefined : filterAlbumId,
        }),
      ]);
      if (!cancelled) {
        startTransition(() => {
          setAlbums(albumRows);
          setPhotos(photoRows);
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [favoritesOnly, filterAlbumId, query]);

  const guardStorage = (): boolean => {
    const free = availableDiskBytes();
    if (free !== null && free < LOW_STORAGE_BYTES) {
      setErrorMessage('Storage space looks very low. Free some space before adding photos.');
      return false;
    }
    return true;
  };

  const takePhoto = async () => {
    setErrorMessage(null);
    if (!guardStorage()) return;
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage(
          'Camera access was denied. Enable it in Settings to take photos, or import from your library.',
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 1,
        allowsEditing: false,
      });
      if (result.canceled || !result.assets?.[0]?.uri) {
        setStatusMessage('Capture cancelled. Ready when you are.');
        return;
      }
      const asset = result.assets[0];
      setPendingAssets([
        {
          uri: asset.uri,
          width: asset.width ?? null,
          height: asset.height ?? null,
          source: 'captured',
        },
      ]);
      setTitle(defaultPhotoTitle());
      setCaption('');
      setStory('');
      setA11yDescription('');
      setLovedOneLabel('');
      setMemoryDate(new Date().toISOString().slice(0, 10));
      setPendingAlbumId(filterAlbumId === 'all' ? null : filterAlbumId);
      setStatusMessage('Photo captured. Add a caption and save when you are ready.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not open the camera.');
    }
  };

  const importPhotos = async () => {
    setErrorMessage(null);
    if (!guardStorage()) return;
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage(
          'Photo library access was denied. Enable it in Settings to import photographs.',
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 1,
        selectionLimit: 20,
      });
      if (result.canceled || !result.assets?.length) {
        setStatusMessage('Import cancelled. Ready when you are.');
        return;
      }
      setPendingAssets(
        result.assets.map((asset) => ({
          uri: asset.uri,
          width: asset.width ?? null,
          height: asset.height ?? null,
          source: 'imported' as const,
        })),
      );
      setTitle(
        result.assets.length === 1
          ? defaultPhotoTitle()
          : `Moments · ${result.assets.length} photos`,
      );
      setCaption('');
      setStory('');
      setA11yDescription('');
      setLovedOneLabel('');
      setMemoryDate(new Date().toISOString().slice(0, 10));
      setPendingAlbumId(filterAlbumId === 'all' ? null : filterAlbumId);
      setStatusMessage(
        `${result.assets.length} photo${result.assets.length === 1 ? '' : 's'} selected. Review and save when you are ready.`,
      );
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Import failed.');
    }
  };

  const discardPending = () => {
    Alert.alert(
      'Discard photos?',
      'These photos have not been saved. Discarding cannot be undone.',
      [
        { text: 'Keep reviewing', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            setPendingAssets([]);
            setTitle('');
            setCaption('');
            setStory('');
            setA11yDescription('');
            setLovedOneLabel('');
            setMemoryDate('');
            setPendingAlbumId(null);
            setStatusMessage('Photos discarded. Ready when you are.');
          },
        },
      ],
    );
  };

  const savePending = async () => {
    if (!pendingAssets.length) return;
    setSaving(true);
    setErrorMessage(null);
    try {
      let lastSaved: PhotoMemory | null = null;
      for (let i = 0; i < pendingAssets.length; i += 1) {
        const asset = pendingAssets[i];
        const ext = extensionFromUri(asset.uri);
        const baseTitle =
          pendingAssets.length === 1
            ? title.trim() || defaultPhotoTitle()
            : `${title.trim() || 'Moment'} (${i + 1}/${pendingAssets.length})`;
        lastSaved = await photoRepository.saveNew({
          title: baseTitle,
          caption: caption.trim() || null,
          story: story.trim() || null,
          accessibilityDescription: a11yDescription.trim() || null,
          lovedOneLabel: lovedOneLabel.trim() || null,
          memoryDate: memoryDate.trim() || null,
          albumId: pendingAlbumId,
          mimeType: photoMimeFromExtension(ext),
          sourceUri: asset.uri,
          source: asset.source,
          width: asset.width,
          height: asset.height,
        });
      }
      setPendingAssets([]);
      setTitle('');
      setCaption('');
      setStory('');
      setA11yDescription('');
      setLovedOneLabel('');
      setMemoryDate('');
      setPendingAlbumId(null);
      setStatusMessage('Saved on this device. Not backed up to cloud.');
      if (lastSaved) {
        setSelectedId(lastSaved.id);
        setEditTitle(lastSaved.title);
        setEditCaption(lastSaved.caption ?? '');
        setEditStory(lastSaved.story ?? '');
        setEditA11y(lastSaved.accessibilityDescription ?? '');
        setEditLovedOne(lastSaved.lovedOneLabel ?? '');
        setEditMemoryDate(lastSaved.memoryDate ?? '');
        setEditAlbumId(lastSaved.albumId);
      }
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Save failed.');
      setStatusMessage('Save failed. Try again — originals were not claimed as saved.');
    } finally {
      setSaving(false);
    }
  };

  const createAlbum = async () => {
    const name = newAlbumTitle.trim();
    if (!name) {
      setErrorMessage('Enter an album name first.');
      return;
    }
    try {
      const album = await photoRepository.createAlbum({ title: name });
      setNewAlbumTitle('');
      setFilterAlbumId(album.id);
      setStatusMessage(`Album “${album.title}” created. Photos stay private on this device.`);
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not create album.');
    }
  };

  const deleteAlbum = (album: PhotoAlbum) => {
    Alert.alert(
      'Delete album?',
      `“${album.title}” will be removed. Photos inside stay on this device and become unassigned — they are not deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete album',
          style: 'destructive',
          onPress: async () => {
            await photoRepository.deleteAlbum(album.id);
            if (filterAlbumId === album.id) setFilterAlbumId('all');
            await refresh();
            setStatusMessage('Album deleted. Photos remain on this device.');
          },
        },
      ],
    );
  };

  const onSelectPhoto = (item: PhotoMemory) => {
    setSelectedId(item.id);
    setEditTitle(item.title);
    setEditCaption(item.caption ?? '');
    setEditStory(item.story ?? '');
    setEditA11y(item.accessibilityDescription ?? '');
    setEditLovedOne(item.lovedOneLabel ?? '');
    setEditMemoryDate(item.memoryDate ?? '');
    setEditAlbumId(item.albumId);
  };

  const saveMetadata = async () => {
    if (!selected) return;
    try {
      await photoRepository.update(selected.id, {
        title: editTitle,
        caption: editCaption,
        story: editStory,
        accessibilityDescription: editA11y,
        lovedOneLabel: editLovedOne,
        memoryDate: editMemoryDate,
        albumId: editAlbumId,
      });
      await refresh();
      setStatusMessage('Details updated. The original photo file was not modified.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not update details.');
    }
  };

  const toggleFavorite = async (item: PhotoMemory) => {
    await photoRepository.update(item.id, { favorite: !item.favorite });
    await refresh();
  };

  const deletePhoto = (item: PhotoMemory) => {
    Alert.alert(
      'Delete photograph?',
      `“${item.title}” will be permanently removed from this device. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await photoRepository.delete(item.id);
            if (selectedId === item.id) setSelectedId(null);
            await refresh();
            setStatusMessage('Photograph deleted from this device.');
          },
        },
      ],
    );
  };

  const exportPhoto = async (item: PhotoMemory) => {
    const result = await exportOriginalPhoto(item);
    if (result.ok) {
      setStatusMessage(
        result.method === 'download'
          ? 'Export completed (browser download). Still not cloud-backed-up.'
          : 'Export sheet opened. Save or open the file outside this app. Still not cloud-backed-up.',
      );
      await refresh();
    } else {
      setErrorMessage(result.reason);
      await refresh();
    }
  };

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 2C — Moments Together" />
      <AppText variant="title" weight="semibold">
        Moments Together
      </AppText>
      <AppText variant="subtitle">Photographs that stay close to home.</AppText>
      <AppText variant="body" tone="muted">
        Take or import photos. Add captions and stories. Keep them private on this device.
      </AppText>
      <AppText variant="caption" tone="muted">
        Originals stay on this device until you export them. Local storage alone does not protect
        against device loss or uninstalling the app. Cloud backup arrives in Phase 3. There is no
        public feed or social posting.
      </AppText>

      {Platform.OS === 'web' ? (
        <AppText variant="caption">
          Web supports import and viewing best-effort. Prefer Expo Go on iOS or Android for camera
          capture and reliable export outside the app.
        </AppText>
      ) : null}

      <View
        style={[styles.capture, highContrast && styles.captureContrast]}
        accessibilityLabel="Photo capture">
        <AppText variant="caption" weight="semibold">
          Status: {statusMessage}
        </AppText>
        {errorMessage ? (
          <AppText variant="body" style={styles.error}>
            {errorMessage}
          </AppText>
        ) : null}
        <View style={styles.row}>
          <PrimaryButton
            label="Take photo"
            onPress={() => void takePhoto()}
            accessibilityHint="Opens the camera to take a photograph"
            style={styles.flex}
          />
          <PrimaryButton
            label="Import photos"
            variant="secondary"
            onPress={() => void importPhotos()}
            accessibilityHint="Chooses one or more photos from your library"
            style={styles.flex}
          />
        </View>
      </View>

      {pendingAssets.length > 0 ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            Save {pendingAssets.length === 1 ? 'this photo' : `these ${pendingAssets.length} photos`}
          </AppText>
          <View style={styles.previewRow}>
            {pendingAssets.slice(0, 6).map((asset) => (
              <Image
                key={asset.uri}
                source={{ uri: asset.uri }}
                style={styles.previewThumb}
                accessibilityLabel="Pending photo preview"
              />
            ))}
          </View>
          <AppText variant="caption" weight="semibold">
            Title
          </AppText>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Photo title"
          />
          <AppText variant="caption" weight="semibold">
            Caption (optional)
          </AppText>
          <TextInput
            value={caption}
            onChangeText={setCaption}
            placeholder="A short caption"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Photo caption"
          />
          <AppText variant="caption" weight="semibold">
            Personal story (optional)
          </AppText>
          <TextInput
            value={story}
            onChangeText={setStory}
            placeholder="What this moment means"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, styles.inputMultiline, highContrast && styles.inputContrast]}
            multiline
            accessibilityLabel="Personal story"
          />
          <AppText variant="caption" weight="semibold">
            Accessible description (optional)
          </AppText>
          <TextInput
            value={a11yDescription}
            onChangeText={setA11yDescription}
            placeholder="Describe the image for screen readers"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, styles.inputMultiline, highContrast && styles.inputContrast]}
            multiline
            accessibilityLabel="Accessible image description"
          />
          <AppText variant="caption" weight="semibold">
            Date (YYYY-MM-DD, optional)
          </AppText>
          <TextInput
            value={memoryDate}
            onChangeText={setMemoryDate}
            placeholder="2026-12-14"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Memory date"
            autoCapitalize="none"
          />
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
          <AppText variant="caption" weight="semibold">
            Album (optional)
          </AppText>
          <View style={styles.chipRow}>
            <PrimaryButton
              label="No album"
              variant={pendingAlbumId == null ? 'primary' : 'secondary'}
              onPress={() => setPendingAlbumId(null)}
              style={styles.chip}
            />
            {albums.map((album) => (
              <PrimaryButton
                key={album.id}
                label={album.title}
                variant={pendingAlbumId === album.id ? 'primary' : 'secondary'}
                onPress={() => setPendingAlbumId(album.id)}
                style={styles.chip}
              />
            ))}
          </View>
          <View style={styles.row}>
            <PrimaryButton
              label="Discard"
              variant="secondary"
              onPress={discardPending}
              style={styles.flex}
            />
            <PrimaryButton
              label={saving ? 'Saving…' : 'Save photos'}
              onPress={() => void savePending()}
              disabled={saving}
              style={styles.flex}
            />
          </View>
        </View>
      ) : null}

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          Albums
        </AppText>
        <TextInput
          value={newAlbumTitle}
          onChangeText={setNewAlbumTitle}
          placeholder="New album name"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="New album name"
        />
        <PrimaryButton label="Create album" onPress={() => void createAlbum()} />
        <View style={styles.chipRow}>
          <PrimaryButton
            label="All photos"
            variant={filterAlbumId === 'all' ? 'primary' : 'secondary'}
            onPress={() => setFilterAlbumId('all')}
            style={styles.chip}
          />
          {albums.map((album) => (
            <View key={album.id} style={styles.albumRow}>
              <PrimaryButton
                label={`${album.title} (${album.photoCount})`}
                variant={filterAlbumId === album.id ? 'primary' : 'secondary'}
                onPress={() => setFilterAlbumId(album.id)}
                style={styles.flex}
              />
              <PrimaryButton
                label="Delete"
                variant="ghost"
                onPress={() => deleteAlbum(album)}
                accessibilityHint="Deletes the album but keeps the photos"
              />
            </View>
          ))}
        </View>
        {albums.length === 0 ? (
          <AppText variant="caption" tone="muted">
            No albums yet. Create one to group moments together.
          </AppText>
        ) : null}
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Your photographs
        </AppText>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onEndEditing={() => void refresh()}
          placeholder="Search titles, captions, stories, albums…"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Search photographs"
          returnKeyType="search"
          onSubmitEditing={() => void refresh()}
        />
        <PrimaryButton
          label={favoritesOnly ? 'Showing favorites' : 'Show favorites only'}
          variant={favoritesOnly ? 'primary' : 'secondary'}
          onPress={() => setFavoritesOnly((v) => !v)}
        />
        <PrimaryButton label="Refresh list" variant="ghost" onPress={() => void refresh()} />

        {photos.length === 0 ? (
          <AppText variant="body" tone="muted">
            No saved photographs yet. Take or import your first moment.
          </AppText>
        ) : (
          <View style={styles.grid}>
            {photos.map((item) => (
              <View key={item.id} style={styles.gridItem}>
                <Pressable
                  onPress={() => onSelectPhoto(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.favorite ? 'Favorite. ' : ''}${item.title}. ${item.accessibilityDescription || item.caption || 'Photograph'}`}
                  accessibilityHint="Opens photo details"
                  style={({ pressed }) => [
                    styles.thumbButton,
                    { opacity: pressed ? 0.85 : 1 },
                  ]}>
                  {(item.thumbUri || item.uri) && !item.fileMissing ? (
                    <Image
                      source={{ uri: item.thumbUri || item.uri || undefined }}
                      style={styles.gridThumb}
                      accessibilityIgnoresInvertColors
                    />
                  ) : (
                    <View style={[styles.gridThumb, styles.thumbMissing]} />
                  )}
                </Pressable>
                <AppText variant="caption" weight="semibold" numberOfLines={2}>
                  {item.favorite ? '★ ' : ''}
                  {item.title}
                </AppText>
              </View>
            ))}
          </View>
        )}
      </View>

      {selected ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            {selected.title}
          </AppText>
          {selected.uri && !selected.fileMissing ? (
            <Image
              source={{ uri: selected.uri }}
              style={styles.heroImage}
              accessibilityLabel={
                selected.accessibilityDescription ||
                selected.caption ||
                `Photograph titled ${selected.title}`
              }
              resizeMode="contain"
            />
          ) : (
            <AppText variant="body" style={styles.error}>
              Viewing unavailable — the original file is missing.
            </AppText>
          )}
          <AppText variant="caption" tone="muted">
            {formatMemoryDateLabel(selected.memoryDate)}
            {selected.albumTitle ? ` · ${selected.albumTitle}` : ''}
            {` · ${selected.source}`}
          </AppText>
          <AppText variant="caption">{PHOTO_STORAGE_STATUS_LABELS[selected.storageStatus]}</AppText>

          <AppText variant="caption" weight="semibold">
            Edit details
          </AppText>
          <AppText variant="caption" tone="muted">
            Editing details does not change the original photograph file.
          </AppText>
          <TextInput
            value={editTitle}
            onChangeText={setEditTitle}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Edit title"
          />
          <TextInput
            value={editCaption}
            onChangeText={setEditCaption}
            placeholder="Caption"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Edit caption"
          />
          <TextInput
            value={editStory}
            onChangeText={setEditStory}
            placeholder="Personal story"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, styles.inputMultiline, highContrast && styles.inputContrast]}
            multiline
            accessibilityLabel="Edit personal story"
          />
          <TextInput
            value={editA11y}
            onChangeText={setEditA11y}
            placeholder="Accessible description"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, styles.inputMultiline, highContrast && styles.inputContrast]}
            multiline
            accessibilityLabel="Edit accessible description"
          />
          <TextInput
            value={editMemoryDate}
            onChangeText={setEditMemoryDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Edit memory date"
            autoCapitalize="none"
          />
          <TextInput
            value={editLovedOne}
            onChangeText={setEditLovedOne}
            placeholder="Loved one"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Edit loved one"
          />
          <AppText variant="caption" weight="semibold">
            Album
          </AppText>
          <View style={styles.chipRow}>
            <PrimaryButton
              label="No album"
              variant={editAlbumId == null ? 'primary' : 'secondary'}
              onPress={() => setEditAlbumId(null)}
              style={styles.chip}
            />
            {albums.map((album) => (
              <PrimaryButton
                key={album.id}
                label={album.title}
                variant={editAlbumId === album.id ? 'primary' : 'secondary'}
                onPress={() => setEditAlbumId(album.id)}
                style={styles.chip}
              />
            ))}
          </View>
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
              onPress={() => void exportPhoto(selected)}
              style={styles.flex}
              accessibilityHint="Shares or downloads the original photograph"
            />
            <PrimaryButton
              label="Delete"
              variant="secondary"
              onPress={() => deletePhoto(selected)}
              style={styles.flex}
            />
          </View>
        </View>
      ) : null}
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
  capture: {
    backgroundColor: colors.softSage,
    borderRadius: 14,
    padding: spacing.xl,
    gap: spacing.md,
  },
  captureContrast: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.highContrastBorder,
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
  albumRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  section: {
    gap: spacing.sm,
    marginTop: spacing.md,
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
  previewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  previewThumb: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: colors.softSage,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gridItem: {
    width: '47%',
    gap: spacing.xs,
  },
  thumbButton: {
    padding: 0,
    minHeight: 120,
    overflow: 'hidden',
  },
  gridThumb: {
    width: '100%',
    height: 120,
    borderRadius: 10,
    backgroundColor: colors.softSage,
  },
  thumbMissing: {
    borderWidth: 1,
    borderColor: colors.signatureSage,
  },
  heroImage: {
    width: '100%',
    height: 280,
    borderRadius: 12,
    backgroundColor: colors.softSage,
  },
  error: {
    color: colors.danger,
  },
});
