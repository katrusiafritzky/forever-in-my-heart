import {
  Lora_400Regular,
  Lora_600SemiBold,
} from '@expo-google-fonts/lora';
import {
  SourceSans3_400Regular,
  SourceSans3_600SemiBold,
} from '@expo-google-fonts/source-sans-3';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AccessibilityProvider } from '@/lib/accessibility/AccessibilityContext';
import { colors } from '@/theme/tokens';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: 'index',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Lora_400Regular,
    Lora_600SemiBold,
    SourceSans3_400Regular,
    SourceSans3_600SemiBold,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AccessibilityProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.warmIvory },
          headerTintColor: colors.deepForest,
          headerTitleStyle: { fontFamily: 'Lora_600SemiBold' },
          contentStyle: { backgroundColor: colors.warmIvory },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="our-story" options={{ title: 'Our Story' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="features/voice" options={{ title: 'My Voice Journal' }} />
        <Stack.Screen name="features/video" options={{ title: 'My Video Memories' }} />
        <Stack.Screen name="features/letters" options={{ title: 'Letters From My Heart' }} />
        <Stack.Screen name="features/soundtrack" options={{ title: 'The Soundtrack of My Life' }} />
        <Stack.Screen name="features/moments-together" options={{ title: 'Moments Together' }} />
        <Stack.Screen name="features/vault" options={{ title: 'Private Memory Vault' }} />
        <Stack.Screen name="features/storage" options={{ title: 'Storage & downloads' }} />
        <Stack.Screen name="features/life-story" options={{ title: 'My Life Story' }} />
        <Stack.Screen name="features/kitchen" options={{ title: 'From My Kitchen' }} />
        <Stack.Screen name="features/special-moments" options={{ title: 'Special Moments' }} />
        <Stack.Screen name="features/trees" options={{ title: 'Living Legacy Trees' }} />
        <Stack.Screen name="features/gift" options={{ title: 'Gift a Membership' }} />
        <Stack.Screen name="features/membership" options={{ title: 'Membership' }} />
        <Stack.Screen name="features/books" options={{ title: 'My Forever Keepsakes' }} />
        <Stack.Screen name="features/guardian" options={{ title: 'Legacy guardian' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
    </AccessibilityProvider>
  );
}
