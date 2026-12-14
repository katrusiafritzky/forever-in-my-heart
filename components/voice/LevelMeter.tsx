import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme/tokens';

interface LevelMeterProps {
  /** expo-audio metering (typically negative dB). Undefined when unavailable. */
  metering?: number | null;
  active: boolean;
}

/** Simple level indicator — not color-only; width also changes. */
export function LevelMeter({ metering, active }: LevelMeterProps) {
  const normalized =
    typeof metering === 'number' ? Math.min(1, Math.max(0, (metering + 60) / 60)) : active ? 0.35 : 0;

  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityLabel={active ? 'Recording level indicator' : 'Recording level idle'}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(normalized * 100) }}>
      <View
        style={[
          styles.fill,
          {
            width: `${Math.max(8, normalized * 100)}%`,
            backgroundColor: active ? colors.deepForest : colors.signatureSage,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.softSage,
    overflow: 'hidden',
    marginVertical: spacing.sm,
  },
  fill: {
    height: '100%',
    borderRadius: 6,
  },
});
