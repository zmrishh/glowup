import React from 'react';
import { Text as RNText, type TextProps, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight, FontFamily, LetterSpacing } from '../../constants/typography';

export type TextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodySmall'
  | 'label'
  | 'caption'
  | 'overline';

interface GlowTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
  italic?: boolean;
}

export function Text({ variant = 'body', color, italic, style, ...props }: GlowTextProps) {
  return (
    <RNText
      style={[
        styles[variant],
        color ? { color } : undefined,
        italic ? { fontStyle: 'italic' } : undefined,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  // Headlines — Reddit Sans
  display: {
    fontFamily: FontFamily.serifBold,
    fontSize: FontSize.display,
    color: Colors.textPrimary,
    letterSpacing: LetterSpacing.tighter,
    lineHeight: FontSize.display * 1.1,
  },
  title: {
    fontFamily: FontFamily.serifBold,
    fontSize: FontSize.xxxl,
    color: Colors.textPrimary,
    letterSpacing: LetterSpacing.tighter,
    lineHeight: FontSize.xxxl * 1.15,
  },
  heading: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    letterSpacing: LetterSpacing.tight,
    lineHeight: FontSize.xl * 1.3,
  },
  subheading: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    letterSpacing: LetterSpacing.tight,
    lineHeight: FontSize.lg * 1.35,
  },

  // Body — Caveat
  body: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.md + 2, // Caveat reads better slightly larger
    color: Colors.textSecondary,
    lineHeight: (FontSize.md + 2) * 1.45,
  },
  bodySmall: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm + 2,
    color: Colors.textSecondary,
    lineHeight: (FontSize.sm + 2) * 1.45,
  },

  // Labels / captions — Reddit Sans (must stay legible at small sizes)
  label: {
    fontFamily: FontFamily.serifRegular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: FontSize.sm * 1.4,
  },
  caption: {
    fontFamily: FontFamily.serifRegular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    lineHeight: FontSize.xs * 1.4,
  },
  overline: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    letterSpacing: LetterSpacing.widest,
    textTransform: 'uppercase',
    lineHeight: FontSize.xs * 1.4,
  },
});
