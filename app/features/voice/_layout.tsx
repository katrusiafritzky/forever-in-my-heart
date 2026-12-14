import { Stack } from 'expo-router';
import React from 'react';

import { colors } from '@/theme/tokens';

export default function VoiceFeatureLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.warmIvory },
        headerTintColor: colors.deepForest,
        headerTitleStyle: { fontFamily: 'Lora_600SemiBold' },
        contentStyle: { backgroundColor: colors.warmIvory },
      }}>
      <Stack.Screen name="index" options={{ title: 'My Voice Journal' }} />
      <Stack.Screen name="[id]" options={{ title: 'Voice memory' }} />
    </Stack>
  );
}