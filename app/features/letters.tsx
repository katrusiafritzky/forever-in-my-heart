import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import React, { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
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
import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import {
  exportLetterAsPdf,
  exportLetterAsText,
  exportLetterAttachment,
} from '@/lib/letter/exportLetter';
import { defaultLetterTitle } from '@/lib/letter/format';
import { letterRepository } from '@/lib/letter/LetterRepository';
import {
  LETTER_OCCASIONS,
  LETTER_RECIPIENT_CATEGORIES,
  LETTER_STATUS_LABELS,
  LETTER_STORAGE_STATUS_LABELS,
  type Letter,
  type LetterAttachmentKind,
  type LetterStatus,
} from '@/lib/letter/types';
import { ensureMediaDirectories } from '@/lib/storage/mediaPaths';
import { colors, spacing, touchTarget, typography } from '@/theme/tokens';

type ComposeMode = 'idle' | 'editing' | 'preview';

export default function LettersFromMyHeartScreen() {
  const { highContrast } = useAccessibility();

  const [statusMessage, setStatusMessage] = useState('Ready when you are.');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState<ComposeMode>('idle');

  const [letters, setLetters] = useState<Letter[]>([]);
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<LetterStatus | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [recipientLabel, setRecipientLabel] = useState('');
  const [recipientCategory, setRecipientCategory] = useState<string | null>(null);
  const [occasion, setOccasion] = useState<string | null>(null);
  const [customOccasion, setCustomOccasion] = useState('');
  const [letterStatus, setLetterStatus] = useState<LetterStatus>('draft');

  const selected = useMemo(
    () => letters.find((l) => l.id === selectedId) ?? null,
    [letters, selectedId],
  );

  const refresh = useCallback(async () => {
    const rows = await letterRepository.list({
      query: query.trim() || undefined,
      favoritesOnly,
      status: statusFilter,
    });
    startTransition(() => setLetters(rows));
  }, [favoritesOnly, query, statusFilter]);

  useEffect(() => {
    ensureMediaDirectories();
    let cancelled = false;
    void (async () => {
      const rows = await letterRepository.list({
        query: query.trim() || undefined,
        favoritesOnly,
        status: statusFilter,
      });
      if (!cancelled) startTransition(() => setLetters(rows));
    })();
    return () => {
      cancelled = true;
    };
  }, [favoritesOnly, query, statusFilter]);

  const resetCompose = () => {
    setTitle('');
    setBodyText('');
    setRecipientLabel('');
    setRecipientCategory(null);
    setOccasion(null);
    setCustomOccasion('');
    setLetterStatus('draft');
    setSelectedId(null);
    setMode('idle');
  };

  const startNewLetter = () => {
    setErrorMessage(null);
    setSelectedId(null);
    setTitle(defaultLetterTitle());
    setBodyText('');
    setRecipientLabel('');
    setRecipientCategory(null);
    setOccasion(null);
    setCustomOccasion('');
    setLetterStatus('draft');
    setMode('editing');
    setStatusMessage('New letter started. Take your time — drafts save on this device.');
  };

  const loadLetterIntoEditor = (letter: Letter) => {
    setSelectedId(letter.id);
    setTitle(letter.title);
    setBodyText(letter.bodyText);
    setRecipientLabel(letter.recipientLabel ?? '');
    setRecipientCategory(letter.recipientCategory);
    if (letter.occasion && !(LETTER_OCCASIONS as readonly string[]).includes(letter.occasion)) {
      setOccasion('Custom');
      setCustomOccasion(letter.occasion);
    } else {
      setOccasion(letter.occasion);
      setCustomOccasion('');
    }
    setLetterStatus(letter.status);
    setMode('editing');
  };

  const resolvedOccasion =
    occasion === 'Custom' ? customOccasion.trim() || 'Custom' : occasion;

  const saveLetter = async (nextStatus?: LetterStatus) => {
    setSaving(true);
    setErrorMessage(null);
    try {
      const status = nextStatus ?? letterStatus;
      const payload = {
        title: title.trim() || defaultLetterTitle(),
        bodyText,
        recipientLabel: recipientLabel.trim() || null,
        recipientCategory,
        occasion: resolvedOccasion,
        status,
      };

      let saved: Letter;
      if (selectedId) {
        saved = await letterRepository.update(selectedId, payload);
      } else {
        saved = await letterRepository.create(payload);
        setSelectedId(saved.id);
      }
      setLetterStatus(saved.status);
      setStatusMessage(
        saved.status === 'draft'
          ? 'Draft saved on this device. Not backed up to cloud.'
          : 'Letter marked complete and saved on this device. Not backed up to cloud.',
      );
      await refresh();
      const fresh = await letterRepository.getById(saved.id);
      if (fresh) {
        // keep editor in sync with attachments list after save
        setSelectedId(fresh.id);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save letter.');
    } finally {
      setSaving(false);
    }
  };

  const ensureLetterId = async (): Promise<string | null> => {
    if (selectedId) return selectedId;
    try {
      const saved = await letterRepository.create({
        title: title.trim() || defaultLetterTitle(),
        bodyText,
        recipientLabel: recipientLabel.trim() || null,
        recipientCategory,
        occasion: resolvedOccasion,
        status: 'draft',
      });
      setSelectedId(saved.id);
      setStatusMessage('Draft created so attachments can be added. Still not cloud-backed-up.');
      await refresh();
      return saved.id;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not create draft.');
      return null;
    }
  };

  const attachImage = async (kind: 'handwriting_photo' | 'photo', fromCamera: boolean) => {
    setErrorMessage(null);
    const letterId = await ensureLetterId();
    if (!letterId) return;

    try {
      if (fromCamera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setErrorMessage('Camera access was denied. Enable it in Settings or import a photo instead.');
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 1,
          allowsEditing: false,
        });
        if (result.canceled || !result.assets?.[0]?.uri) return;
        await letterRepository.addAttachment({
          letterId,
          kind,
          sourceUri: result.assets[0].uri,
          title: kind === 'handwriting_photo' ? 'Handwritten letter photo' : 'Photograph',
          mimeType: result.assets[0].mimeType,
        });
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setErrorMessage('Photo library access was denied. Enable it in Settings to attach photos.');
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 1,
          allowsMultipleSelection: false,
        });
        if (result.canceled || !result.assets?.[0]?.uri) return;
        await letterRepository.addAttachment({
          letterId,
          kind,
          sourceUri: result.assets[0].uri,
          title: kind === 'handwriting_photo' ? 'Handwritten letter photo' : 'Photograph',
          mimeType: result.assets[0].mimeType,
        });
      }
      setStatusMessage('Attachment saved with this letter on this device.');
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not attach photo.');
    }
  };

  const attachVideo = async () => {
    setErrorMessage(null);
    const letterId = await ensureLetterId();
    if (!letterId) return;
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage('Library access was denied. Enable it in Settings to attach a video.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        quality: 1,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      await letterRepository.addAttachment({
        letterId,
        kind: 'video',
        sourceUri: result.assets[0].uri,
        title: 'Video message',
        mimeType: result.assets[0].mimeType,
      });
      setStatusMessage('Video attachment saved on this device.');
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not attach video.');
    }
  };

  const attachVoice = async () => {
    setErrorMessage(null);
    const letterId = await ensureLetterId();
    if (!letterId) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['audio/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      const asset = result.assets[0];
      await letterRepository.addAttachment({
        letterId,
        kind: 'voice',
        sourceUri: asset.uri,
        title: asset.name || 'Voice recording',
        mimeType: asset.mimeType ?? undefined,
      });
      setStatusMessage('Voice attachment saved on this device.');
      await refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not attach voice file.');
    }
  };

  const removeAttachment = (attachmentId: string) => {
    if (!selectedId) return;
    Alert.alert('Remove attachment?', 'The attached file will be deleted from this device.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await letterRepository.removeAttachment(selectedId, attachmentId);
          await refresh();
          setStatusMessage('Attachment removed from this device.');
        },
      },
    ]);
  };

  const deleteLetter = (letter: Letter) => {
    Alert.alert(
      'Delete letter?',
      `“${letter.title}” and its attachments will be permanently removed from this device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await letterRepository.delete(letter.id);
            if (selectedId === letter.id) resetCompose();
            await refresh();
            setStatusMessage('Letter deleted from this device.');
          },
        },
      ],
    );
  };

  const toggleFavorite = async (letter: Letter) => {
    await letterRepository.update(letter.id, { favorite: !letter.favorite });
    await refresh();
  };

  const runExport = async (
    kind: 'text' | 'pdf' | 'attachment',
    attachmentId?: string,
  ) => {
    if (!selected) return;
    setErrorMessage(null);
    let result;
    if (kind === 'text') result = await exportLetterAsText(selected);
    else if (kind === 'pdf') result = await exportLetterAsPdf(selected);
    else {
      const attachment = selected.attachments.find((a) => a.id === attachmentId);
      if (!attachment) {
        setErrorMessage('Attachment not found.');
        return;
      }
      result = await exportLetterAttachment(selected, attachment);
    }

    if (result.ok) {
      setStatusMessage(
        result.method === 'download'
          ? 'Export completed (browser download). Still not cloud-backed-up.'
          : result.method === 'print'
            ? 'Print / PDF dialog opened. Still not cloud-backed-up.'
            : 'Export sheet opened. Save or open the file outside this app. Still not cloud-backed-up.',
      );
      await refresh();
    } else {
      setErrorMessage(result.reason);
      await refresh();
    }
  };

  const currentLetter = selectedId
    ? letters.find((l) => l.id === selectedId) ?? selected
    : null;

  const attachmentKindLabel = (kind: LetterAttachmentKind) => {
    switch (kind) {
      case 'handwriting_photo':
        return 'Handwriting photo';
      case 'photo':
        return 'Photograph';
      case 'voice':
        return 'Voice';
      case 'video':
        return 'Video';
      default:
        return kind;
    }
  };

  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Phase 2D — Letters From My Heart" />
      <AppText variant="title" weight="semibold">
        Letters From My Heart
      </AppText>
      <AppText variant="subtitle">Words that stay private until you choose.</AppText>
      <AppText variant="body" tone="muted">
        Write or dictate a letter. Attach handwriting photos, voice, video, or photographs. Save
        drafts on this device.
      </AppText>
      <AppText variant="caption" tone="muted">
        Letters stay on this device until you export them. Local storage alone does not protect
        against device loss or uninstalling the app. Cloud backup arrives in Phase 3.
      </AppText>

      <View style={styles.notice}>
        <AppText variant="caption" weight="semibold">
          Delivery not available yet
        </AppText>
        <AppText variant="caption" tone="muted">
          Automatic email, scheduled delivery, and posthumous / legacy release are not activated.
          They will stay clearly unavailable until security and legal requirements are in place.
        </AppText>
      </View>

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
          On web, typing and import work best-effort. Prefer Expo Go on iOS or Android for camera
          attachments and reliable export outside the app. Use your keyboard’s microphone for
          dictation on supported devices.
        </AppText>
      ) : (
        <AppText variant="caption" tone="muted">
          Tip: use your keyboard’s microphone button for device dictation while writing.
        </AppText>
      )}

      {mode === 'idle' ? (
        <PrimaryButton
          label="Write a letter"
          onPress={startNewLetter}
          accessibilityHint="Starts a new private letter draft"
        />
      ) : null}

      {mode === 'editing' || mode === 'preview' ? (
        <View style={styles.card}>
          <AppText variant="subtitle" weight="semibold">
            {mode === 'preview' ? 'Preview' : selectedId ? 'Edit letter' : 'New letter'}
          </AppText>

          {mode === 'preview' ? (
            <>
              <AppText variant="title" weight="semibold">
                {title || 'Untitled letter'}
              </AppText>
              {recipientLabel ? (
                <AppText variant="body">To: {recipientLabel}</AppText>
              ) : null}
              {recipientCategory ? (
                <AppText variant="caption" tone="muted">
                  For: {recipientCategory}
                </AppText>
              ) : null}
              {resolvedOccasion ? (
                <AppText variant="caption" tone="muted">
                  Occasion: {resolvedOccasion}
                </AppText>
              ) : null}
              <AppText variant="body" style={styles.previewBody}>
                {bodyText || '(No letter text yet.)'}
              </AppText>
              <View style={styles.row}>
                <PrimaryButton
                  label="Back to edit"
                  variant="secondary"
                  onPress={() => setMode('editing')}
                  style={styles.flex}
                />
                <PrimaryButton
                  label="Close"
                  variant="ghost"
                  onPress={resetCompose}
                  style={styles.flex}
                />
              </View>
            </>
          ) : (
            <>
              <AppText variant="caption" weight="semibold">
                Title
              </AppText>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Letter title"
                placeholderTextColor={colors.signatureSage}
                style={[styles.input, highContrast && styles.inputContrast]}
                accessibilityLabel="Letter title"
              />
              <AppText variant="caption" weight="semibold">
                Recipient name (optional)
              </AppText>
              <TextInput
                value={recipientLabel}
                onChangeText={setRecipientLabel}
                placeholder="Who is this for?"
                placeholderTextColor={colors.signatureSage}
                style={[styles.input, highContrast && styles.inputContrast]}
                accessibilityLabel="Recipient name"
              />
              <AppText variant="caption" weight="semibold">
                Recipient category
              </AppText>
              <View style={styles.chipRow}>
                {LETTER_RECIPIENT_CATEGORIES.map((item) => (
                  <PrimaryButton
                    key={item}
                    label={item}
                    variant={recipientCategory === item ? 'primary' : 'secondary'}
                    onPress={() =>
                      setRecipientCategory((current) => (current === item ? null : item))
                    }
                    style={styles.chip}
                  />
                ))}
              </View>
              <AppText variant="caption" weight="semibold">
                Occasion
              </AppText>
              <View style={styles.chipRow}>
                {LETTER_OCCASIONS.map((item) => (
                  <PrimaryButton
                    key={item}
                    label={item}
                    variant={occasion === item ? 'primary' : 'secondary'}
                    onPress={() => setOccasion((current) => (current === item ? null : item))}
                    style={styles.chip}
                  />
                ))}
              </View>
              {occasion === 'Custom' ? (
                <TextInput
                  value={customOccasion}
                  onChangeText={setCustomOccasion}
                  placeholder="Custom occasion"
                  placeholderTextColor={colors.signatureSage}
                  style={[styles.input, highContrast && styles.inputContrast]}
                  accessibilityLabel="Custom occasion"
                />
              ) : null}
              <AppText variant="caption" weight="semibold">
                Letter
              </AppText>
              <TextInput
                value={bodyText}
                onChangeText={setBodyText}
                placeholder="Write from your heart…"
                placeholderTextColor={colors.signatureSage}
                style={[styles.input, styles.inputLetter, highContrast && styles.inputContrast]}
                multiline
                textAlignVertical="top"
                accessibilityLabel="Letter body"
              />
              <View style={styles.row}>
                <PrimaryButton
                  label={saving ? 'Saving…' : 'Save draft'}
                  onPress={() => void saveLetter('draft')}
                  disabled={saving}
                  style={styles.flex}
                />
                <PrimaryButton
                  label="Mark complete"
                  variant="secondary"
                  onPress={() => void saveLetter('complete')}
                  disabled={saving}
                  style={styles.flex}
                />
              </View>
              <View style={styles.row}>
                <PrimaryButton
                  label="Preview"
                  variant="secondary"
                  onPress={() => setMode('preview')}
                  style={styles.flex}
                />
                <PrimaryButton
                  label="Cancel"
                  variant="ghost"
                  onPress={resetCompose}
                  style={styles.flex}
                />
              </View>
            </>
          )}

          {currentLetter ? (
            <View style={styles.attachBlock}>
              <AppText variant="subtitle" weight="semibold">
                Attachments
              </AppText>
              <AppText variant="caption" tone="muted">
                Original files stay with this letter on this device.
              </AppText>
              <View style={styles.chipRow}>
                <PrimaryButton
                  label="Photo handwriting"
                  variant="secondary"
                  onPress={() => void attachImage('handwriting_photo', true)}
                  style={styles.chip}
                />
                <PrimaryButton
                  label="Import handwriting"
                  variant="secondary"
                  onPress={() => void attachImage('handwriting_photo', false)}
                  style={styles.chip}
                />
                <PrimaryButton
                  label="Add photograph"
                  variant="secondary"
                  onPress={() => void attachImage('photo', false)}
                  style={styles.chip}
                />
                <PrimaryButton
                  label="Attach video"
                  variant="secondary"
                  onPress={() => void attachVideo()}
                  style={styles.chip}
                />
                <PrimaryButton
                  label="Attach voice file"
                  variant="secondary"
                  onPress={() => void attachVoice()}
                  style={styles.chip}
                />
              </View>
              {currentLetter.attachments.length === 0 ? (
                <AppText variant="caption" tone="muted">
                  No attachments yet.
                </AppText>
              ) : (
                currentLetter.attachments.map((item) => (
                  <View key={item.id} style={styles.attachmentRow}>
                    {item.kind === 'handwriting_photo' || item.kind === 'photo' ? (
                      item.uri && !item.fileMissing ? (
                        <Image
                          source={{ uri: item.uri }}
                          style={styles.attachThumb}
                          accessibilityLabel={item.title || attachmentKindLabel(item.kind)}
                        />
                      ) : (
                        <View style={[styles.attachThumb, styles.thumbMissing]} />
                      )
                    ) : null}
                    <View style={styles.attachText}>
                      <AppText variant="caption" weight="semibold">
                        {attachmentKindLabel(item.kind)}
                        {item.title ? ` · ${item.title}` : ''}
                      </AppText>
                      {item.fileMissing ? (
                        <AppText variant="caption" style={styles.error}>
                          File missing on this device.
                        </AppText>
                      ) : null}
                      <View style={styles.row}>
                        <PrimaryButton
                          label="Export original"
                          variant="secondary"
                          onPress={() => void runExport('attachment', item.id)}
                          style={styles.flex}
                        />
                        <PrimaryButton
                          label="Remove"
                          variant="ghost"
                          onPress={() => removeAttachment(item.id)}
                          style={styles.flex}
                        />
                      </View>
                    </View>
                  </View>
                ))
              )}

              <AppText variant="subtitle" weight="semibold">
                Export letter
              </AppText>
              <View style={styles.row}>
                <PrimaryButton
                  label="Export text"
                  onPress={() => void runExport('text')}
                  style={styles.flex}
                />
                <PrimaryButton
                  label="Export PDF"
                  variant="secondary"
                  onPress={() => void runExport('pdf')}
                  style={styles.flex}
                />
              </View>
              <AppText variant="caption">
                {LETTER_STORAGE_STATUS_LABELS[currentLetter.storageStatus]}
              </AppText>
            </View>
          ) : (
            <AppText variant="caption" tone="muted">
              Save a draft once to add attachments and export.
            </AppText>
          )}
        </View>
      ) : null}

      <View style={styles.section}>
        <AppText variant="subtitle" weight="semibold">
          Your letters
        </AppText>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onEndEditing={() => void refresh()}
          placeholder="Search titles, text, recipients, occasions…"
          placeholderTextColor={colors.signatureSage}
          style={[styles.input, highContrast && styles.inputContrast]}
          accessibilityLabel="Search letters"
          returnKeyType="search"
          onSubmitEditing={() => void refresh()}
        />
        <View style={styles.row}>
          <PrimaryButton
            label={favoritesOnly ? 'Favorites' : 'All favorites filter'}
            variant={favoritesOnly ? 'primary' : 'secondary'}
            onPress={() => setFavoritesOnly((v) => !v)}
            style={styles.flex}
          />
          <PrimaryButton
            label={
              statusFilter === 'all'
                ? 'All statuses'
                : statusFilter === 'draft'
                  ? 'Drafts'
                  : 'Complete'
            }
            variant="secondary"
            onPress={() =>
              setStatusFilter((current) =>
                current === 'all' ? 'draft' : current === 'draft' ? 'complete' : 'all',
              )
            }
            style={styles.flex}
          />
        </View>
        <PrimaryButton label="Refresh list" variant="ghost" onPress={() => void refresh()} />

        {letters.length === 0 ? (
          <AppText variant="body" tone="muted">
            No letters yet. Your first draft will appear here.
          </AppText>
        ) : (
          letters.map((item) => (
            <View key={item.id} style={styles.listItem}>
              <PrimaryButton
                label={`${item.favorite ? '★ ' : ''}${item.title}`}
                variant={selectedId === item.id ? 'primary' : 'secondary'}
                onPress={() => loadLetterIntoEditor(item)}
                accessibilityHint="Opens this letter for editing"
              />
              <AppText variant="caption" tone="muted">
                {LETTER_STATUS_LABELS[item.status]}
                {item.recipientLabel ? ` · ${item.recipientLabel}` : ''}
                {item.occasion ? ` · ${item.occasion}` : ''}
                {item.attachments.length
                  ? ` · ${item.attachments.length} attachment${item.attachments.length === 1 ? '' : 's'}`
                  : ''}
              </AppText>
              <AppText variant="caption">
                Updated {new Date(item.updatedAt).toLocaleString()}
              </AppText>
              <View style={styles.row}>
                <PrimaryButton
                  label={item.favorite ? 'Unfavorite' : 'Favorite'}
                  variant="ghost"
                  onPress={() => void toggleFavorite(item)}
                  style={styles.flex}
                />
                <PrimaryButton
                  label="Delete"
                  variant="ghost"
                  onPress={() => deleteLetter(item)}
                  style={styles.flex}
                />
              </View>
            </View>
          ))
        )}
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
  notice: {
    backgroundColor: colors.softSage,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.xs,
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
  inputLetter: {
    minHeight: touchTarget * 5,
    fontFamily: typography.headingFamilyRegular,
    lineHeight: typography.sizes.body * 1.5,
  },
  previewBody: {
    marginVertical: spacing.md,
  },
  attachBlock: {
    marginTop: spacing.md,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.softSage,
    paddingTop: spacing.md,
  },
  attachmentRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  attachThumb: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: colors.softSage,
  },
  thumbMissing: {
    borderWidth: 1,
    borderColor: colors.signatureSage,
  },
  attachText: {
    flex: 1,
    gap: spacing.xs,
  },
  error: {
    color: colors.danger,
  },
});
