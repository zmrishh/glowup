import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { FontSize, FontWeight, FontFamily } from '../../constants/typography';
import { Radius } from '../../constants/radius';
import { Shadows } from '../../constants/shadows';
import { Text } from '../../components/ui/Text';
import { ListItem } from '../../components/ui/ListItem';
import { Divider } from '../../components/ui/Divider';

interface SettingsGroup {
  title: string;
  items: SettingsRow[];
}

interface SettingsRow {
  label: string;
  caption?: string;
  value?: string;
  icon?: any;
  chevron?: boolean;
  toggle?: boolean;
  destructive?: boolean;
}

const GROUPS: SettingsGroup[] = [
  {
    title: 'Appearance',
    items: [
      { label: 'Skin tone', value: 'Medium warm', icon: 'color-palette-outline', chevron: true },
      { label: 'Face shape', value: 'Oval', icon: 'person-circle-outline', chevron: true },
    ],
  },
  {
    title: 'AI',
    items: [
      { label: 'Save analysis history', icon: 'save-outline', toggle: true },
      { label: 'Smart suggestions', caption: 'Contextual tips based on your looks', icon: 'sparkles-outline', toggle: true },
    ],
  },
  {
    title: 'About',
    items: [
      { label: 'Privacy policy', icon: 'lock-closed-outline', chevron: true },
      { label: 'Version', value: '1.0.0', icon: 'information-circle-outline' },
    ],
  },
  {
    title: '',
    items: [
      { label: 'Clear history', icon: 'trash-outline', destructive: true },
    ],
  },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    'Save analysis history': true,
    'Smart suggestions': true,
  });

  function flipToggle(label: string) {
    setToggles((t) => ({ ...t, [label]: !t[label] }));
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {GROUPS.map((group, gi) => (
          <View key={gi} style={styles.group}>
            {group.title ? <Text style={styles.groupTitle}>{group.title}</Text> : null}
            <View style={styles.groupCard}>
              {group.items.map((item, ii) => (
                <React.Fragment key={item.label}>
                  {ii > 0 && <Divider inset={Spacing.cardPad} />}
                  <ListItem
                    label={item.label}
                    caption={item.caption}
                    value={item.value}
                    leftIcon={item.icon}
                    chevron={item.chevron}
                    destructive={item.destructive}
                    rightElement={
                      item.toggle ? (
                        <Switch
                          value={toggles[item.label] ?? false}
                          onValueChange={() => flipToggle(item.label)}
                          thumbColor={Colors.white}
                          trackColor={{ false: Colors.borderStrong, true: Colors.accent }}
                        />
                      ) : undefined
                    }
                  />
                </React.Fragment>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  header: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 30,
    fontFamily: FontFamily.serifBold,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  content: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xl,
    gap: Spacing.xl,
  },
  group: { gap: Spacing.xs },
  groupTitle: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.textMuted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    paddingHorizontal: Spacing.xxs,
  },
  groupCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.xs,
  },
});
