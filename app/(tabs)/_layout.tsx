import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import React from 'react';

import { useAccessibility } from '@/lib/accessibility/AccessibilityContext';
import { colors, touchTarget } from '@/theme/tokens';

export default function TabLayout() {
  const { highContrast } = useAccessibility();
  const active = highContrast ? colors.highContrastText : colors.deepForest;
  const inactive = highContrast ? colors.warmCharcoal : colors.signatureSage;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: active,
        tabBarInactiveTintColor: inactive,
        tabBarStyle: {
          backgroundColor: highContrast ? colors.white : colors.warmIvory,
          borderTopColor: highContrast ? colors.highContrastBorder : colors.mutedGold,
          minHeight: touchTarget + 8,
          paddingBottom: 4,
        },
        tabBarLabelStyle: {
          fontFamily: 'SourceSans3_600SemiBold',
          fontSize: 12,
        },
        headerShown: true,
        headerStyle: {
          backgroundColor: highContrast ? colors.white : colors.warmIvory,
        },
        headerTintColor: active,
        headerTitleStyle: { fontFamily: 'Lora_600SemiBold' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home tab',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'house.fill', android: 'home', web: 'home' }}
              tintColor={color}
              size={26}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="memories"
        options={{
          title: 'Memories',
          tabBarAccessibilityLabel: 'Memories tab',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
              tintColor={color}
              size={26}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarAccessibilityLabel: 'Create tab',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' }}
              tintColor={color}
              size={28}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="loved-ones"
        options={{
          title: 'Loved Ones',
          tabBarAccessibilityLabel: 'Loved Ones tab',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'person.2.fill', android: 'group', web: 'group' }}
              tintColor={color}
              size={26}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarAccessibilityLabel: 'Account tab',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
              tintColor={color}
              size={26}
            />
          ),
        }}
      />
    </Tabs>
  );
}
