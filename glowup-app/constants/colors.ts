/**
 * GlowUp color system — warm light theme.
 * Derived from reference UI analysis: Julienne, Otter, ABY, Lóvi.
 */

export const Colors = {
  // Backgrounds — layered warm cream
  bg: '#F7F2EC',
  surface: '#FFFFFF',
  surfaceElevated: '#EDE8E0',
  surfaceSubtle: '#F2EDE6',

  // Borders — hairline, invisible chrome
  border: 'rgba(0,0,0,0.07)',
  borderStrong: 'rgba(0,0,0,0.12)',
  borderLight: 'rgba(0,0,0,0.045)',

  // Text hierarchy — warm grays, not cool
  textPrimary: '#1C1917',
  textSecondary: '#78716C',
  textMuted: '#A8A29E',
  textDisabled: '#C4B8B0',

  // Accent — terracotta, warm, beauty-native
  accent: '#BF5A2E',
  accentLight: 'rgba(191,90,46,0.10)',
  accentMedium: 'rgba(191,90,46,0.18)',
  accentDark: '#9C4622',

  // Semantic
  success: '#2D7D52',
  successLight: 'rgba(45,125,82,0.10)',
  warning: '#B45309',
  warningLight: 'rgba(180,83,9,0.10)',
  danger: '#DC2626',
  dangerLight: 'rgba(220,38,38,0.10)',

  // Feature card backgrounds — each action owns a color (Yooma pattern)
  cardTerracotta: '#F5DDD0',   // Get my look — warm terracotta tint
  cardSage: '#D0E4D8',         // Check it — soft sage green
  cardGold: '#EDE0C8',         // History — warm caramel
  cardLavender: '#E4DCF0',     // Settings — soft lavender

  // Utility
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(28,25,23,0.5)',
  overlayLight: 'rgba(28,25,23,0.3)',
} as const;

export type ColorKey = keyof typeof Colors;
