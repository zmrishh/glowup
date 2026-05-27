/**
 * ListItem — clean row. No icon backgrounds.
 * Matches the clean list rows in Julienne and settings screens.
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { FontSize, FontWeight } from '../../constants/typography';
import { Text } from './Text';

interface ListItemProps {
  label: string;
  value?: string;
  caption?: string;
  onPress?: () => void;
  chevron?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightElement?: React.ReactNode;
  style?: ViewStyle;
  destructive?: boolean;
}

export function ListItem({
  label,
  value,
  caption,
  onPress,
  chevron,
  leftIcon,
  rightElement,
  style,
  destructive = false,
}: ListItemProps) {
  const content = (
    <View style={[styles.row, style]}>
      {leftIcon && (
        <Ionicons
          name={leftIcon}
          size={18}
          color={destructive ? Colors.danger : Colors.textMuted}
          style={styles.leftIcon}
        />
      )}
      <View style={styles.center}>
        <Text
          style={[styles.label, destructive && { color: Colors.danger }]}
        >
          {label}
        </Text>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      </View>
      {value ? <Text style={styles.value}>{value}</Text> : null}
      {rightElement ?? null}
      {chevron && (
        <Ionicons
          name="chevron-forward"
          size={14}
          color={Colors.textMuted}
          style={styles.chevron}
        />
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.65}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.cardPad,
  },
  leftIcon: {
    marginRight: 12,
  },
  center: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.regular,
    color: Colors.textPrimary,
  },
  caption: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  value: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginRight: 4,
  },
  chevron: {
    marginLeft: 4,
  },
});
