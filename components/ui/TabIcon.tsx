import { SymbolView } from 'expo-symbols';
import React from 'react';
import { Platform, Text, type ColorValue } from 'react-native';

type SymbolName = React.ComponentProps<typeof SymbolView>['name'];

interface TabIconProps {
  color: ColorValue;
  size?: number;
  /** SF Symbol / Material / web symbol map for expo-symbols */
  symbol: SymbolName;
  /** Accessible glyph fallback when symbols do not render (esp. web) */
  fallback: string;
}

/**
 * Tab bar icon with a text fallback for platforms where expo-symbols is empty.
 */
export function TabIcon({ color, size = 26, symbol, fallback }: TabIconProps) {
  const tint = typeof color === 'string' ? color : '#344B40';

  if (Platform.OS === 'web') {
    return (
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={{
          color: tint,
          fontSize: size * 0.7,
          lineHeight: size,
          textAlign: 'center',
          width: size,
        }}>
        {fallback}
      </Text>
    );
  }

  return <SymbolView name={symbol} tintColor={tint} size={size} />;
}
