import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { formatDuration } from '@/lib/video/format';
import { colors, spacing } from '@/theme/tokens';

interface VideoPlaybackPanelProps {
  uri: string;
  title: string;
}

export function VideoPlaybackPanel({ uri, title }: VideoPlaybackPanelProps) {
  const player = useVideoPlayer({ uri }, (p) => {
    p.loop = false;
  });
  const { isPlaying } = useEvent(player, 'playingChange', {
    isPlaying: player.playing,
  });
  const { status } = useEvent(player, 'statusChange', {
    status: player.status,
  });

  const durationMs = (player.duration || 0) * 1000;
  const positionMs = (player.currentTime || 0) * 1000;

  return (
    <View style={styles.wrap} accessibilityLabel={`Video playback for ${title}`}>
      <VideoView
        style={styles.video}
        player={player}
        nativeControls
        contentFit="contain"
        fullscreenOptions={{ enable: true }}
        accessibilityLabel={`Video: ${title}`}
      />
      <AppText variant="caption" tone="muted">
        {formatDuration(positionMs)} / {formatDuration(durationMs)}
        {status === 'loading' ? ' · Loading…' : ''}
      </AppText>
      <View style={styles.row}>
        <PrimaryButton
          label={isPlaying ? 'Pause' : 'Play'}
          onPress={() => {
            if (player.playing) player.pause();
            else player.play();
          }}
          style={styles.flex}
        />
        <PrimaryButton
          label="Restart"
          variant="secondary"
          onPress={() => {
            player.replay();
          }}
          style={styles.flex}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  video: {
    width: '100%',
    height: 240,
    backgroundColor: colors.deepForest,
    borderRadius: 12,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
