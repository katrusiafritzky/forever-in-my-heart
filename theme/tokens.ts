/**
 * Forever in My Heart — brand design tokens (Phase 1).
 * Palette and copy are non-negotiable per BLUEPRINT.md.
 */

export const colors = {
  signatureSage: '#82967E',
  deepForest: '#344B40',
  warmIvory: '#FAF7F0',
  mutedGold: '#C4A574',
  warmCharcoal: '#353C38',
  dustyRose: '#B98688',
  white: '#FFFFFF',
  softSage: '#DCE5D8',
  softSageMuted: '#E5EBE1',
  border: '#C4A574',
  danger: '#8B4A4A',
  highContrastBg: '#FAF7F0',
  highContrastText: '#1A1F1C',
  highContrastBorder: '#1A1F1C',
} as const;

export const brand = {
  name: 'Forever in My Heart',
  tagline: 'Your Story Matters.',
  promise: 'Because love never says goodbye.',
  treesTagline: 'Love takes root. Memories live on.',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  section: 40,
} as const;

/** Minimum touch targets: 44pt iOS / 48dp Android — use 48 everywhere. */
export const touchTarget = 48;

export const typography = {
  headingFamily: 'Lora_600SemiBold',
  headingFamilyRegular: 'Lora_400Regular',
  bodyFamily: 'SourceSans3_400Regular',
  bodyFamilySemiBold: 'SourceSans3_600SemiBold',
  sizes: {
    hero: 28,
    title: 22,
    subtitle: 18,
    body: 16,
    caption: 14,
    small: 12,
  },
  textScale: {
    default: 1,
    large: 1.15,
    extraLarge: 1.3,
  },
} as const;

export type TextSizePreference = keyof typeof typography.textScale;
