/**
 * PressableScale — spring-physics press feedback primitive.
 * Wraps any child with scale + opacity press states driven by Reanimated.
 * This is the single tap-feedback primitive for the entire app.
 */

import React from 'react';
import { Pressable, type GestureResponderEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  type WithSpringConfig,
} from 'react-native-reanimated';

const SPRING: WithSpringConfig = {
  damping: 18,
  stiffness: 320,
  mass: 0.6,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressableScaleProps {
  children: React.ReactNode;
  onPress?: (e: GestureResponderEvent) => void;
  onLongPress?: (e: GestureResponderEvent) => void;
  scale?: number;
  style?: object | object[];
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'link' | 'none';
  hitSlop?: { top?: number; bottom?: number; left?: number; right?: number };
}

export function PressableScale({
  children,
  onPress,
  onLongPress,
  scale = 0.96,
  style,
  disabled = false,
  accessibilityLabel,
  accessibilityRole = 'button',
  hitSlop,
}: PressableScaleProps) {
  const s = useSharedValue(1);
  const o = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: s.value }],
    opacity: o.value,
  }));

  function handlePressIn() {
    s.value = withSpring(disabled ? 1 : scale, SPRING);
    o.value = withTiming(disabled ? 1 : 0.85, { duration: 80 });
  }

  function handlePressOut() {
    s.value = withSpring(1, SPRING);
    o.value = withTiming(1, { duration: 120 });
  }

  return (
    <AnimatedPressable
      onPress={disabled ? undefined : onPress}
      onLongPress={disabled ? undefined : onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[animatedStyle, style]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      hitSlop={hitSlop}
    >
      {children}
    </AnimatedPressable>
  );
}
