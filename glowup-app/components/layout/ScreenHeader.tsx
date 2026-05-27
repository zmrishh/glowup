/**
 * ScreenHeader — minimal nav header.
 * Clean text, no colored backgrounds, no bordered buttons.
 * Matches Otter/Joi style navigation.
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { FontSize, FontWeight } from '../../constants/typography';
import { Text } from '../ui/Text';

interface ScreenHeaderProps {
  title?: string;
  onBack?: () => void;
  backLabel?: string;
  rightElement?: React.ReactNode;
  rightLabel?: string;
  onRight?: () => void;
  borderless?: boolean;
}

export function ScreenHeader({
  title,
  onBack,
  backLabel = 'Back',
  rightElement,
  rightLabel,
  onRight,
  borderless = false,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.header, !borderless && styles.bordered]}>
      {/* Left */}
      <View style={styles.side}>
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.6}
          >
            <Ionicons name="chevron-back" size={20} color={Colors.textSecondary} />
            {backLabel ? <Text style={styles.backLabel}>{backLabel}</Text> : null}
          </TouchableOpacity>
        )}
      </View>

      {/* Center */}
      {title ? <Text style={styles.title}>{title}</Text> : <View />}

      {/* Right */}
      <View style={[styles.side, styles.sideRight]}>
        {onRight && rightLabel && (
          <TouchableOpacity
            onPress={onRight}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.6}
          >
            <Text style={styles.rightLabel}>{rightLabel}</Text>
          </TouchableOpacity>
        )}
        {rightElement ?? null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen,
    height: 52,
  },
  bordered: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  side: {
    minWidth: 72,
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  backLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  rightLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.accent,
  },
});
