/**
 * Typography scale.
 * Headlines → Reddit Sans (modern, confident, geometric sans).
 * Body copy → Caveat (handwritten warmth for descriptive text).
 * UI labels / captions → Reddit Sans Regular (readable at small sizes).
 */

export const FontFamily = {
  // Reddit Sans — headlines, titles, UI labels
  serifBold: 'RedditSans_700Bold',
  serifBoldItalic: 'RedditSans_700Bold_Italic',
  serifRegular: 'RedditSans_400Regular',
  serifItalic: 'RedditSans_400Regular_Italic',
  semiBold: 'RedditSans_600SemiBold',
  // Caveat — body copy, descriptions, tips
  body: 'Caveat_400Regular',
  bodyMedium: 'Caveat_500Medium',
  bodySemiBold: 'Caveat_600SemiBold',
  // System fallback (keep for anything not yet migrated)
  system: undefined,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 26,
  xxxl: 32,
  display: 40,
  hero: 48,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};

export const LineHeight = {
  tight: 1.1,
  snug: 1.25,
  normal: 1.5,
  relaxed: 1.65,
} as const;

export const LetterSpacing = {
  tighter: -0.8,
  tight: -0.4,
  normal: 0,
  wide: 0.4,
  wider: 0.8,
  widest: 1.2,
} as const;
