import Slider from '@react-native-community/slider';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { formatDuration } from '@/lib/voice/format';
import { colors, spacing } from '@/theme/tokens';
import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';

interface PlaybackPanelProps {
  uri: string;
  title: string;
}

const RATES = [0.75, 1, 1.25, 1.5] as const;

export function PlaybackPanel({ uri, title }: PlaybackPanelProps) {
  const player = useAudioPlayer({ uri }, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const { highContrast } = useAccessibility();

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
    });
  }, []);

  const durationMs = (status.duration || 0) * 1000;
  const positionMs = (status.currentTime || 0) * 1000;

  return (
    <View style={styles.wrap} accessibilityLabel={`Playback for ${title}`}>
      <AppText variant="caption" tone="muted">
        {formatDuration(positionMs)} / {formatDuration(durationMs || 0)}
      </AppText>
      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={Math.max(status.duration || 0, 0.01)}
        value={status.currentTime || 0}
        minimumTrackTintColor={highContrast ? colors.highContrastText : colors.deepForest}
        maximumTrackTintColor={colors.softSage}
        thumbTintColor={highContrast ? colors.highContrastText : colors.mutedGold}
        onSlidingComplete={(value) => {
          void player.seekTo(value);
        }}
        accessibilityLabel="Playback position"
      />
      <View style={styles.row}>
        <PrimaryButton
          label={status.playing ? 'Pause' : 'Play'}
          onPress={() => {
            if (status.playing) player.pause();
            else player.play();
          }}
          accessibilityHint={status.playing ? 'Pauses playback' : 'Plays this recording'}
          style={styles.flex}
        />
        <PrimaryButton
          label="−10s"
          variant="secondary"
          onPress={() => void player.seekTo(Math.max(0, (status.currentTime || 0) - 10))}
          accessibilityHint="Seeks backward ten seconds"
          style={styles.flex}
        />
        <PrimaryButton
          label="+10s"
          variant="secondary"
          onPress={() =>
            void player.seekTo(
              Math.min(status.duration || 0, (status.currentTime || 0) + 10),
            )
          }
          accessibilityHint="Seeks forward ten seconds"
          style={styles.flex}
        />
      </View>
      <AppText variant="caption" weight="semibold">
        Speed
      </AppText>
      <View style={styles.row}>
        {RATES.map((rate) => (
          <PrimaryButton
            key={rate}
            label={`${rate}×`}
            variant={Math.abs((status.playbackRate || 1) - rate) < 0.01 ? 'primary' : 'secondary'}
            onPress={() => {
              player.playbackRate = rate;
            }}
            accessibilityHint={`Sets playback speed to ${rate} times`}
            style={styles.flex}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  slider: {
    width: '100%',
    height: 40,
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
});
