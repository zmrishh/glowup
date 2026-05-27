/**
 * AppScreen — the standard screen wrapper.
 * Applies safe area, background color, and consistent padding.
 */

import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  type ViewStyle,
  type ScrollViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';

interface AppScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  noPadding?: boolean;
  scrollProps?: ScrollViewProps;
  bg?: string;
}

export function AppScreen({
  children,
  scroll = false,
  style,
  contentStyle,
  noPadding = false,
  scrollProps,
  bg,
}: AppScreenProps) {
  const insets = useSafeAreaInsets();

  const baseStyle = [
    styles.screen,
    bg ? { backgroundColor: bg } : undefined,
    style,
  ];

  const contentPadding = {
    paddingTop: insets.top,
    paddingBottom: insets.bottom + Spacing.lg,
    paddingHorizontal: noPadding ? 0 : Spacing.screen,
  };

  if (scroll) {
    return (
      <View style={baseStyle}>
        <ScrollView
          contentContainerStyle={[contentPadding, contentStyle]}
          showsVerticalScrollIndicator={false}
          {...scrollProps}
        >
          {children}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[baseStyle, contentPadding, contentStyle]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
});
