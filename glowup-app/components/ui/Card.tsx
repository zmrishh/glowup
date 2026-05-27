/**
 * Card — white surface on cream background.
 * Hairline border, soft shadow. No colored chrome.
 * Matches Julienne-style cards.
 */

import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/colors';
import { Radius } from '../../constants/radius';
import { Shadows } from '../../constants/shadows';
import { Spacing } from '../../constants/spacing';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  noPadding?: boolean;
  flat?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function Card({ children, style, onPress, noPadding = false, flat = false }: CardProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const baseStyle = [
    styles.card,
    !flat && Shadows.xs,
    !noPadding && styles.padded,
    style,
  ];

  if (onPress) {
    return (
      <AnimatedTouchable
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.975, { damping: 22, stiffness: 380 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 22, stiffness: 380 }); }}
        activeOpacity={1}
        style={[animStyle, ...baseStyle]}
      >
        {children}
      </AnimatedTouchable>
    );
  }

  return <View style={baseStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  padded: {
    padding: Spacing.cardPad,
  },
});
