import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { formatDurationMs } from '@/lib/voice/format';
import { colors, spacing, touchTarget } from '@/theme/tokens';

type Mode = 'idle' | 'recording' | 'paused' | 'save';

interface VoiceRecordControlsProps {
  mode: Mode;
  durationMillis: number;
  disabled?: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

export function VoiceRecordControls({
  mode,
  durationMillis,
  disabled,
  onStart,
  onPause,
  onResume,
  onStop,
}: VoiceRecordControlsProps) {
  return (
    <View style={styles.wrap} accessibilityRole="group" accessibilityLabel="Voice recording controls">
      <AppText variant="caption" tone="muted" accessibilityLabel={`Duration ${formatDurationMs(durationMillis)}`}>
        {mode === 'idle' ? 'Ready to record' : `Recording time ${formatDurationMs(durationMillis)}`}
      </AppText>

      {mode === 'idle' ? (
        <PrimaryButton
          label="Record"
          onPress={onStart}
          disabled={disabled}
          style={styles.heroButton}
          accessibilityHint="Starts a new voice recording on this device"
        />
      ) : null}

      {mode === 'recording' ? (
        <View style={styles.row}>
          <PrimaryButton
            label="Pause"
            variant="secondary"
            onPress={onPause}
            disabled={disabled}
            style={styles.flex}
            accessibilityHint="Pauses the current recording"
          />
          <PrimaryButton
            label="Stop"
            onPress={onStop}
            disabled={disabled}
            style={styles.flex}
            accessibilityHint="Stops recording and opens save"
          />
        </View>
      ) : null}

      {mode === 'paused' ? (
        <View style={styles.row}>
          <PrimaryButton
            label="Resume"
            onPress={onResume}
            disabled={disabled}
            style={styles.flex}
            accessibilityHint="Resumes the paused recording"
          />
          <PrimaryButton
            label="Stop"
            onPress={onStop}
            disabled={disabled}
            style={styles.flex}
            accessibilityHint="Stops recording and opens save"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
    backgroundColor: colors.softSage,
    borderRadius: 14,
    padding: spacing.lg,
  },
  heroButton: {
    minHeight: touchTarget + 8,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
});