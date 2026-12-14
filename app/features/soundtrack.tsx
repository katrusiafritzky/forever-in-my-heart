import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as WebBrowser from 'expo-web-browser';
import React, { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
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
import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import {
  exportCollectionMetadata,
  exportSoundtrackAttachment,
} from '@/lib/soundtrack/exportSoundtrack';
import { validateMusicLink } from '@/lib/soundtrack/links';
import { soundtrackRepository } from '@/lib/soundtrack/SoundtrackRepository';
import {
  MUSIC_SERVICES,
  SOUNDTRACK_STORAGE_STATUS_LABELS,
  SUGGESTED_COLLECTIONS,
  type MusicServiceName,
  type SoundtrackCollection,
  type SoundtrackSong,
} from '@/lib/soundtrack/types';
import { ensureMediaDirectories } from '@/lib/storage/mediaPaths';
import { colors, spacing, touchTarget, typography } from '@/theme/tokens';

export default function SoundtrackOfMyLifeScreen() {
  const { highContrast } = useAccessibility();

  const [statusMessage, setStatusMessage] = useState('Ready when you are.');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [collections, setCollections] = useState<SoundtrackCollection[]>([]);
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);

  const [newCollectionTitle, setNewCollectionTitle] = useState('');
  const [newCollectionDescription, setNewCollectionDescription] = useState('');
  const [newCollectionLovedOne, setNewCollectionLovedOne] = useState('');

  const [songTitle, setSongTitle] = useState('');
  const [songArtist, setSongArtist] = useState('');
  const [songAlbum, setSongAlbum] = useState('');
  const [songService, setSongService] = useState<MusicServiceName | null>(null);
  const [songLink, setSongLink] = useState('');
  const [songDedication, setSongDedication] = useState('');
  const [songDate, setSongDate] = useState('');
  const [songLovedOne, setSongLovedOne] = useState('');
  const [editingSong, setEditingSong] = useState(false);

  const selectedCollection = useMemo(
    () => collections.find((c) => c.id === selectedCollectionId) ?? null,
    [collections, selectedCollectionId],
  );
  const selectedSong = useMemo(
    () => selectedCollection?.songs.find((s) => s.id === selectedSongId) ?? null,
    [selectedCollection, selectedSongId],
  );

  const refresh = useCallback(async () => {
    const rows = await soundtrackRepository.listCollections({
      query: query.trim() || undefined,
      favoritesOnly,
    });
    startTransition(() => setCollections(rows));
  }, [favoritesOnly, query]);

  useEffect(() => {
    ensureMediaDirectories();
    let cancelled = false;
    void (async () => {
      const rows = await soundtrackRepository.listCollections({
        query: query.trim() || undefined,
        favoritesOnly,
      });
      if (!cancelled) startTransition(() => setCollections(rows));
    })();
    return () => {
      cancelled = true;
    };
  }, [favoritesOnly, query]);

  const createCollection = async (title?: string) => {
    setErrorMessage(null);
    const name = (title ?? newCollectionTitle).trim();
    if (!name) {
      setErrorMessage('Enter a collection name, or tap a suggested collection.');
      return;
    }
    try {
      const created = await soundtrackRepository.createCollection({
        title: name,
        description: newCollectionDescription.trim() || null,
        lovedOneLabel: newCollectionLovedOne.trim() || null,
      });
      setNewCollectionTitle('');
      setNewCollectionDescription('');
      setNewCollectionLovedOne('');
      setSelectedCollectionId(created.id);
      setSelectedSongId(null);
      setStatusMessage(`Collection “${created.title}” saved on this device. Not backed up to cloud.`);
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not create collection.');
    }
  };

  const deleteCollection = (collection: SoundtrackCollection) => {
    Alert.alert(
      'Delete collection?',
      `“${collection.title}” and its song metadata / personal attachments will be permanently removed. Music service links are only bookmarks — commercial music was never stored here.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await soundtrackRepository.deleteCollection(collection.id);
            if (selectedCollectionId === collection.id) {
              setSelectedCollectionId(null);
              setSelectedSongId(null);
            }
            await refresh();
            setStatusMessage('Collection deleted from this device.');
          },
        },
      ],
    );
  };

  const setCover = async () => {
    if (!selectedCollection) return;
    setErrorMessage(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage('Photo library access was denied. Enable it in Settings to add a cover.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      await soundtrackRepository.setCover(selectedCollection.id, result.assets[0].uri);
      setStatusMessage('Cover photo saved with this collection on this device.');
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not set cover photo.');
    }
  };

  const resetSongForm = () => {
    setSongTitle('');
    setSongArtist('');
    setSongAlbum('');
    setSongService(null);
    setSongLink('');
    setSongDedication('');
    setSongDate('');
    setSongLovedOne('');
    setEditingSong(false);
    setSelectedSongId(null);
  };

  const loadSongForm = (song: SoundtrackSong) => {
    setSelectedSongId(song.id);
    setSongTitle(song.title);
    setSongArtist(song.artist ?? '');
    setSongAlbum(song.albumName ?? '');
    setSongService(song.serviceName);
    setSongLink(song.serviceLink ?? '');
    setSongDedication(song.dedicationText ?? '');
    setSongDate(song.memoryDate ?? '');
    setSongLovedOne(song.lovedOneLabel ?? '');
    setEditingSong(true);
  };

  const saveSong = async () => {
    if (!selectedCollection) return;
    setErrorMessage(null);
    if (!songTitle.trim()) {
      setErrorMessage('A song title is required. Artist and link are optional.');
      return;
    }
    if (songLink.trim()) {
      const check = validateMusicLink(songLink, songService);
      if (!check.ok) {
        setErrorMessage(check.reason);
        return;
      }
    }
    try {
      if (editingSong && selectedSongId) {
        await soundtrackRepository.updateSong(selectedSongId, {
          title: songTitle,
          artist: songArtist,
          albumName: songAlbum,
          serviceName: songService,
          serviceLink: songLink,
          dedicationText: songDedication,
          memoryDate: songDate,
          lovedOneLabel: songLovedOne,
        });
        setStatusMessage('Song updated. Commercial music was not copied — only your metadata.');
      } else {
        const created = await soundtrackRepository.addSong({
          collectionId: selectedCollection.id,
          title: songTitle,
          artist: songArtist,
          albumName: songAlbum,
          serviceName: songService,
          serviceLink: songLink,
          dedicationText: songDedication,
          memoryDate: songDate,
          lovedOneLabel: songLovedOne,
        });
        setSelectedSongId(created.id);
        setEditingSong(true);
        setStatusMessage('Song added. Links open in the music service — audio is never downloaded here.');
      }
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save song.');
    }
  };

  const openSongLink = async (song: SoundtrackSong) => {
    setErrorMessage(null);
    if (!song.serviceLink) {
      setErrorMessage('This song has no music service link yet.');
      return;
    }
    const check = validateMusicLink(song.serviceLink, song.serviceName);
    if (!check.ok) {
      setErrorMessage(check.reason);
      return;
    }
    try {
      const can = await Linking.canOpenURL(check.normalized);
      if (!can) {
        await WebBrowser.openBrowserAsync(check.normalized);
        return;
      }
      await Linking.openURL(check.normalized);
    } catch {
      try {
        await WebBrowser.openBrowserAsync(check.normalized);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Could not open that link. It may be unavailable on this device.',
        );
      }
    }
  };

  const attachToSong = async (kind: 'photo' | 'video' | 'voice') => {
    if (!selectedSongId) {
      setErrorMessage('Save the song first, then add a personal dedication attachment.');
      return;
    }
    setErrorMessage(null);
    try {
      if (kind === 'voice') {
        const result = await DocumentPicker.getDocumentAsync({
          type: ['audio/*'],
          copyToCacheDirectory: true,
        });
        if (result.canceled || !result.assets?.[0]?.uri) return;
        await soundtrackRepository.addAttachment({
          songId: selectedSongId,
          kind: 'voice',
          sourceUri: result.assets[0].uri,
          title: result.assets[0].name || 'Voice dedication',
          mimeType: result.assets[0].mimeType ?? undefined,
        });
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setErrorMessage('Library access was denied. Enable it in Settings to attach media.');
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: kind === 'photo' ? ['images'] : ['videos'],
          quality: 1,
        });
        if (result.canceled || !result.assets?.[0]?.uri) return;
        await soundtrackRepository.addAttachment({
          songId: selectedSongId,
          kind,
          sourceUri: result.assets[0].uri,
          title: kind === 'photo' ? 'Photograph' : 'Video dedication',
          mimeType: result.assets[0].mimeType,
        });
      }
      setStatusMessage('Personal dedication media saved on this device (not commercial music).');
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not attach media.');
    }
  };

  const exportCollection = async () => {
    if (!selectedCollection) return;
    const result = await exportCollectionMetadata(selectedCollection);
    if (result.ok) {
      setStatusMessage(
        result.method === 'download'
          ? 'Metadata export downloaded. Still not cloud-backed-up.'
          : 'Export sheet opened. Metadata + links only — no commercial audio copied.',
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
      <PhaseBadge label="Phase 2E — The Soundtrack of My Life" />
      <AppText variant="title" weight="semibold">
        The Soundtrack of My Life
      </AppText>
      <AppText variant="subtitle">Every song holds a memory.</AppText>
      <AppText variant="body" tone="muted">
        Create private collections, save song titles and music-service links, and add personal
        dedications. No Spotify account required.
      </AppText>
      <AppText variant="caption" tone="muted">
        Forever in My Heart never downloads, stores, or redistributes copyrighted commercial music.
        You keep metadata, links, and your own dedication media on this device. Spotify playlist sync
        is not available yet.
      </AppText>

      <AppText variant="caption" weight="semibold">
        Status: {statusMessage}
      </AppText>
      {errorMessage ? (
        <AppText variant="body" style={styles.error}>
          {errorMessage}
        </AppText>
      ) : null}

      {Platform.OS === 'web' ? (
        <AppText variant="caption">
          Web supports collections and links best-effort. Prefer Expo Go for covers, attachments, and
          export outside the app.
        </AppText>
      ) : null}

      <View style={styles.card}>
        <AppText variant="subtitle" weight="semibold">
          New collection
        </AppText>
        <TextInput
          value={newCollectionTitle}
          onChangeText={setNewCollectionTitle}
          placeholder="Collection name"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Collection name"
        />
        <TextInput
          value={newCollectionDescription}
          onChangeText={setNewCollectionDescription}
          placeholder="Description (optional)"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Collection description"
        />
        <TextInput
          value={newCollectionLovedOne}
          onChangeText={setNewCollectionLovedOne}
          placeholder="Loved one (optional)"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Loved one for collection"
        />
        <PrimaryButton label="Create collection" onPress={() => void createCollection()} />
        <AppText variant="caption" weight="semibold">
          Suggested collections
        </AppText>
        <View style={styles.chipRow}>
          {SUGGESTED_COLLECTIONS.map((name) => (
            <PrimaryButton
              key={name}
              label={name}
              variant="secondary"
              onPress={() => void createCollection(name)}
              style={styles.chip}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Your collections
        </AppText>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onEndEditing={() => void refresh()}
          placeholder="Search collections…"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Search collections"
          returnKeyType="search"
          onSubmitEditing={() => void refresh()}
        />
        <PrimaryButton
          label={favoritesOnly ? 'Showing favorite collections' : 'Show favorites only'}
          variant={favoritesOnly ? 'primary' : 'secondary'}
          onPress={() => setFavoritesOnly((v) => !v)}
        />
        <PrimaryButton label="Refresh" variant="ghost" onPress={() => void refresh()} />

        {collections.length === 0 ? (
          <AppText variant="body" tone="muted">
            No collections yet. Create one or choose a suggestion above.
          </AppText>
        ) : (
          collections.map((collection) => (
            <View key={collection.id} style={styles.listItem}>
              <PrimaryButton
                label={`${collection.favorite ? '★ ' : ''}${collection.title} (${collection.songCount})`}
                variant={selectedCollectionId === collection.id ? 'primary' : 'secondary'}
                onPress={() => {
                  setSelectedCollectionId(collection.id);
                  resetSongForm();
                }}
              />
              <AppText variant="caption" tone="muted">
                {collection.description || 'No description'}
                {collection.lovedOneLabel ? ` · ${collection.lovedOneLabel}` : ''}
              </AppText>
              <View style={styles.row}>
                <PrimaryButton
                  label={collection.favorite ? 'Unfavorite' : 'Favorite'}
                  variant="ghost"
                  onPress={() =>
                    void soundtrackRepository
                      .updateCollection(collection.id, { favorite: !collection.favorite })
                      .then(refresh)
                  }
                  style={styles.flex}
                />
                <PrimaryButton
                  label="Delete"
                  variant="ghost"
                  onPress={() => deleteCollection(collection)}
                  style={styles.flex}
                />
              </View>
            </View>
          ))
        )}
      </View>

      {selectedCollection ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            {selectedCollection.title}
          </AppText>
          <AppText variant="caption">
            {SOUNDTRACK_STORAGE_STATUS_LABELS[selectedCollection.storageStatus]}
          </AppText>
          {selectedCollection.coverUri ? (
            <Image
              source={{ uri: selectedCollection.coverUri }}
              style={styles.cover}
              accessibilityLabel={`Cover for ${selectedCollection.title}`}
            />
          ) : null}
          <PrimaryButton label="Set cover photo" variant="secondary" onPress={() => void setCover()} />
          <PrimaryButton
            label="Export collection metadata"
            onPress={() => void exportCollection()}
            accessibilityHint="Exports titles, artists, links, and dedications — not commercial music files"
          />

          <AppText variant="subtitle" weight="semibold">
            Songs
          </AppText>
          {selectedCollection.songs.length === 0 ? (
            <AppText variant="caption" tone="muted">
              No songs yet. Add one below.
            </AppText>
          ) : (
            selectedCollection.songs.map((song, index) => (
              <View key={song.id} style={styles.songRow}>
                <PrimaryButton
                  label={`${song.favorite ? '★ ' : ''}${index + 1}. ${song.title}${song.artist ? ` — ${song.artist}` : ''}`}
                  variant={selectedSongId === song.id ? 'primary' : 'secondary'}
                  onPress={() => loadSongForm(song)}
                />
                <View style={styles.row}>
                  <PrimaryButton
                    label="Open link"
                    variant="ghost"
                    onPress={() => void openSongLink(song)}
                    style={styles.flex}
                  />
                  <PrimaryButton
                    label="Up"
                    variant="ghost"
                    onPress={() =>
                      void soundtrackRepository.moveSong(song.id, 'up').then(refresh)
                    }
                    style={styles.flex}
                  />
                  <PrimaryButton
                    label="Down"
                    variant="ghost"
                    onPress={() =>
                      void soundtrackRepository.moveSong(song.id, 'down').then(refresh)
                    }
                    style={styles.flex}
                  />
                  <PrimaryButton
                    label="Delete"
                    variant="ghost"
                    onPress={() =>
                      Alert.alert('Remove song?', 'Song metadata and personal attachments will be deleted.', [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Remove',
                          style: 'destructive',
                          onPress: async () => {
                            await soundtrackRepository.deleteSong(song.id);
                            if (selectedSongId === song.id) resetSongForm();
                            await refresh();
                          },
                        },
                      ])
                    }
                    style={styles.flex}
                  />
                </View>
              </View>
            ))
          )}

          <AppText variant="subtitle" weight="semibold">
            {editingSong ? 'Edit song' : 'Add song'}
          </AppText>
          <TextInput
            value={songTitle}
            onChangeText={setSongTitle}
            placeholder="Song title"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Song title"
          />
          <TextInput
            value={songArtist}
            onChangeText={setSongArtist}
            placeholder="Artist (optional)"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Artist"
          />
          <TextInput
            value={songAlbum}
            onChangeText={setSongAlbum}
            placeholder="Album (optional)"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Album"
          />
          <AppText variant="caption" weight="semibold">
            Music service
          </AppText>
          <View style={styles.chipRow}>
            {MUSIC_SERVICES.map((service) => (
              <PrimaryButton
                key={service}
                label={service}
                variant={songService === service ? 'primary' : 'secondary'}
                onPress={() => setSongService((current) => (current === service ? null : service))}
                style={styles.chip}
              />
            ))}
          </View>
          <TextInput
            value={songLink}
            onChangeText={setSongLink}
            placeholder="https:// music link (optional)"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Music service link"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <TextInput
            value={songDedication}
            onChangeText={setSongDedication}
            placeholder="Why this song matters (dedication)"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, styles.inputMultiline, highContrast && styles.inputContrast]}
            multiline
            accessibilityLabel="Song dedication"
          />
          <TextInput
            value={songDate}
            onChangeText={setSongDate}
            placeholder="Meaningful date YYYY-MM-DD (optional)"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Meaningful date"
            autoCapitalize="none"
          />
          <TextInput
            value={songLovedOne}
            onChangeText={setSongLovedOne}
            placeholder="Who it reminds you of (optional)"
            placeholderTextColor={colors.signatureSage}
            style={[styles.input, highContrast && styles.inputContrast]}
            accessibilityLabel="Loved one for song"
          />
          <View style={styles.row}>
            <PrimaryButton
              label={editingSong ? 'Save song changes' : 'Add song'}
              onPress={() => void saveSong()}
              style={styles.flex}
            />
            {editingSong ? (
              <PrimaryButton
                label="New song form"
                variant="secondary"
                onPress={resetSongForm}
                style={styles.flex}
              />
            ) : null}
          </View>

          {selectedSong ? (
            <View style={styles.attachBlock}>
              <AppText variant="caption" weight="semibold">
                Personal dedication media for “{selectedSong.title}”
              </AppText>
              <AppText variant="caption" tone="muted">
                Attach your own voice, video, or photo — never commercial tracks.
              </AppText>
              <View style={styles.row}>
                <PrimaryButton
                  label="Photo"
                  variant="secondary"
                  onPress={() => void attachToSong('photo')}
                  style={styles.flex}
                />
                <PrimaryButton
                  label="Video"
                  variant="secondary"
                  onPress={() => void attachToSong('video')}
                  style={styles.flex}
                />
                <PrimaryButton
                  label="Voice file"
                  variant="secondary"
                  onPress={() => void attachToSong('voice')}
                  style={styles.flex}
                />
              </View>
              <PrimaryButton
                label={selectedSong.favorite ? 'Unfavorite song' : 'Favorite song'}
                variant="ghost"
                onPress={() =>
                  void soundtrackRepository
                    .updateSong(selectedSong.id, { favorite: !selectedSong.favorite })
                    .then(refresh)
                }
              />
              {selectedSong.attachments.map((item) => (
                <View key={item.id} style={styles.attachmentRow}>
                  <AppText variant="caption">
                    {item.kind}
                    {item.title ? ` · ${item.title}` : ''}
                    {item.fileMissing ? ' · missing' : ''}
                  </AppText>
                  <View style={styles.row}>
                    <PrimaryButton
                      label="Export original"
                      variant="secondary"
                      onPress={() =>
                        void exportSoundtrackAttachment(selectedCollection.id, item).then(
                          async (result) => {
                            if (result.ok) {
                              setStatusMessage('Personal attachment exported. Still not cloud-backed-up.');
                            } else {
                              setErrorMessage(result.reason);
                            }
                            await refresh();
                          },
                        )
                      }
                      style={styles.flex}
                    />
                    <PrimaryButton
                      label="Remove"
                      variant="ghost"
                      onPress={() =>
                        void soundtrackRepository
                          .removeAttachment(selectedSong.id, item.id)
                          .then(refresh)
                      }
                      style={styles.flex}
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : null}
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
  section: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  listItem: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  songRow: {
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
    flexBasis: '30%',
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
    minHeight: touchTarget * 2.5,
    textAlignVertical: 'top',
  },
  cover: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    backgroundColor: colors.softSage,
  },
  attachBlock: {
    marginTop: spacing.sm,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.softSage,
    paddingTop: spacing.md,
  },
  attachmentRow: {
    gap: spacing.xs,
  },
  error: {
    color: colors.danger,
  },
});
