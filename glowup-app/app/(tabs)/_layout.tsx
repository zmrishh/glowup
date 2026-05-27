/**
 * Tab bar — frosted glass (BlurView) + raised FAB.
 * iOS 18+ pattern: content bleeds through the translucent bar.
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Tabs, router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { Radius } from '../../constants/radius';
import { Shadows } from '../../constants/shadows';

type TabItem = {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  label: string;
};

const LEFT_TABS: TabItem[] = [
  { name: 'index', icon: 'home-outline', iconActive: 'home', label: 'Home' },
  { name: 'history', icon: 'time-outline', iconActive: 'time', label: 'History' },
];

const RIGHT_TABS: TabItem[] = [
  { name: 'profile', icon: 'person-outline', iconActive: 'person', label: 'Settings' },
];

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const allTabs = [LEFT_TABS[0], LEFT_TABS[1], null, RIGHT_TABS[0]];

  function tabIndex(name: string) {
    return state.routes.findIndex((r: { name: string }) => r.name === name);
  }

  async function pressTab(name: string) {
    await Haptics.selectionAsync();
    const idx = tabIndex(name);
    const route = state.routes[idx];
    if (!route) return;
    const focused = state.index === idx;
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) {
      navigation.navigate(name);
    }
  }

  async function pressFAB() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/recommend/face');
  }

  return (
    <BlurView
      intensity={72}
      tint="systemUltraThinMaterialLight"
      style={[styles.bar, { paddingBottom: insets.bottom || 12 }]}
    >
      {allTabs.map((tab, i) => {
        if (!tab) {
          // Center FAB slot
          return (
            <TouchableOpacity key="fab" onPress={pressFAB} activeOpacity={0.85} style={styles.fabWrap}>
              <View style={styles.fab}>
                <Ionicons name="camera" size={22} color={Colors.white} />
              </View>
            </TouchableOpacity>
          );
        }

        const routeIdx = tabIndex(tab.name);
        const focused = state.index === routeIdx;
        const color = focused ? Colors.accent : Colors.textMuted;

        return (
          <TouchableOpacity
            key={tab.name}
            onPress={() => pressTab(tab.name)}
            activeOpacity={0.7}
            style={styles.tabBtn}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
          >
            <Ionicons name={focused ? tab.iconActive : tab.icon} size={22} color={color} />
          </TouchableOpacity>
        );
      })}
    </BlurView>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.08)',
    paddingTop: Spacing.xs,
    overflow: 'hidden',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: Spacing.xxs,
  },
  fabWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20, // Raises the FAB above the tab bar
  },
  fab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
    ...Shadows.md,
  },
});
