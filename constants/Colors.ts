import { colors } from '@/theme/tokens';

/**
 * Theme map used by shared UI. Phase 1 prefers warm ivory / forest light theme.
 * High-contrast mode is applied via AccessibilityContext, not system dark mode.
 */
const tintColorLight = colors.deepForest;
const tintColorDark = colors.signatureSage;

const Colors = {
  light: {
    text: colors.warmCharcoal,
    background: colors.warmIvory,
    tint: tintColorLight,
    tabIconDefault: colors.signatureSage,
    tabIconSelected: tintColorLight,
    card: colors.white,
    border: colors.mutedGold,
    primary: colors.deepForest,
    accent: colors.signatureSage,
    muted: colors.signatureSage,
  },
  dark: {
    text: colors.warmIvory,
    background: colors.deepForest,
    tint: tintColorDark,
    tabIconDefault: colors.signatureSage,
    tabIconSelected: tintColorDark,
    card: colors.warmCharcoal,
    border: colors.mutedGold,
    primary: colors.signatureSage,
    accent: colors.mutedGold,
    muted: colors.softSage,
  },
};

export default Colors;
