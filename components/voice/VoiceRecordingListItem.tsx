import { type Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { formatDurationMs } from '@/lib/voice/format';
import type { VoiceRecording } from '@/lib/voice/types';
import { colors, spacing, touchTarget } from '@/theme/tokens';

interface VoiceRecordingListItemProps {
  recording: VoiceRecording;
}

export function VoiceRecordingListItem({ recording }: VoiceRecordingListItemProps) {
  const router = useRouter();
  const dateLabel = new Date(recording.createdAt).toLocaleString();

  return (
    <Pressable
      onPress={() => router.push(`/features/voice/${recording.id}` as Href)}
      accessibilityRole="button"
      accessibilityLabel={`${recording.title}. ${recording.description || 'Voice memory'}. ${formatDurationMs(recording.durationMs)}. ${dateLabel}`}
      accessibilityHint="Opens playback and export"
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.9 }]}>
      <AppText variant="body" weight="semibold">
        {recording.title}
      </AppText>
      {recording.description ? (
        <AppText variant="caption" tone="muted">
          {recording.description}
        </AppText>
      ) : null}
      <AppText variant="caption" tone="muted">
        {formatDurationMs(recording.durationMs)} · saved {dateLabel}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touchTarget,
    backgroundColor: colors.white,
    borderColor: colors.signatureSage,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.xs,
    justifyContent: 'center',
  },
});