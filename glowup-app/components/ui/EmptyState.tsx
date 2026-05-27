import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { Text } from './Text';
import { Button } from './Button';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
}

export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={32} color={Colors.textMuted} style={styles.icon} />
      <Text variant="subheading" style={styles.title}>{title}</Text>
      <Text variant="body" style={styles.body}>{body}</Text>
      {action && (
        <Button
          label={action.label}
          onPress={action.onPress}
          variant="secondary"
          size="md"
          fullWidth={false}
          style={styles.btn}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xxl,
    gap: Spacing.xs,
  },
  icon: {
    marginBottom: Spacing.sm,
  },
  title: {
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  body: {
    textAlign: 'center',
    maxWidth: 260,
  },
  btn: {
    marginTop: Spacing.md,
  },
});
