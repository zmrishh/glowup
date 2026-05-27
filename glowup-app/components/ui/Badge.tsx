import React from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { Radius } from '../../constants/radius';
import { FontSize, FontWeight } from '../../constants/typography';

type BadgeVariant = 'accent' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

const BG: Record<BadgeVariant, string> = {
  accent: Colors.accentLight,
  success: Colors.successLight,
  warning: Colors.warningLight,
  danger: Colors.dangerLight,
  neutral: Colors.surfaceElevated,
};

const TEXT_COLOR: Record<BadgeVariant, string> = {
  accent: Colors.accentDark,
  success: Colors.success,
  warning: Colors.warning,
  danger: Colors.danger,
  neutral: Colors.textSecondary,
};

export function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: BG[variant] }, style]}>
      <Text style={[styles.label, { color: TEXT_COLOR[variant] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    letterSpacing: 0.2,
  },
});
