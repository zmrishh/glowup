/**
 * Recommendation result — editorial, animated expand/collapse.
 * Each section expands with a spring height + fade animation.
 * Haptics fire on every expand tap.
 */

import React, { useCallback, useRef, useState } from 'react';
import { View, ScrollView, StyleSheet, LayoutChangeEvent } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useGlowUp } from '../../context/GlowUpContext';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { FontSize, FontWeight, FontFamily, LetterSpacing } from '../../constants/typography';
import { Radius } from '../../constants/radius';
import { Shadows } from '../../constants/shadows';
import { Text } from '../../components/ui/Text';
import { Divider } from '../../components/ui/Divider';
import { Button } from '../../components/ui/Button';
import { ScreenHeader } from '../../components/layout/ScreenHeader';
import { PressableScale } from '../../components/ui/PressableScale';

const SPRING_CONFIG = { damping: 22, stiffness: 280, mass: 0.7 };

interface SectionBlock {
  label: string;
  title: string;
  items: string[];
}

export default function ResultScreen() {
  const insets = useSafeAreaInsets();
  const { state } = useGlowUp();
  const rec = state.currentRecommendation;

  if (!rec) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <ScreenHeader title="Your look" onBack={() => router.back()} />
        <View style={styles.empty}>
          <Text variant="body">No recommendation yet. Go back and start.</Text>
        </View>
      </View>
    );
  }

  const sections: SectionBlock[] = [
    {
      label: 'Foundation',
      title: `${rec.foundation.shade} · ${rec.foundation.finish}`,
      items: [rec.foundation.application ?? rec.foundation.coverage],
    },
    {
      label: 'Eyes',
      title: rec.eyes.shape ?? 'Eye look',
      items: [
        (rec.eyes.colors ?? rec.eyes.eyeshadow ?? []).join(', '),
        ...(rec.eyes.technique ?? [rec.eyes.liner, rec.eyes.mascara].filter(Boolean)),
      ],
    },
    {
      label: 'Lips',
      title: `${rec.lips.color} · ${rec.lips.finish}`,
      items: Array.isArray(rec.lips.technique) ? rec.lips.technique : [rec.lips.technique],
    },
    {
      label: 'Blush & Highlight',
      title: rec.blush.placement,
      items: [rec.highlighter.placement],
    },
  ];

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScreenHeader
        title="Your look"
        onBack={() => router.back()}
        rightLabel="Check it"
        onRight={() => router.push('/feedback/selfie')}
        borderless
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Headline block */}
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.hero}>
          <Text variant="overline" style={styles.heroSub}>{rec.faceShape} face · {rec.skinTone}</Text>
          <Text style={styles.heroHeadline}>Here&apos;s your look.</Text>
          <Text variant="body">{rec.overallVibe ?? 'A complete look, built for you.'}</Text>
        </Animated.View>

        {/* Color palette summary */}
        <Animated.View entering={FadeInDown.delay(60).springify()} style={styles.palette}>
          <PaletteChip label="Skin" value={rec.skinTone} />
          <PaletteChip label="Lips" value={rec.lips.color} />
          <PaletteChip label="Finish" value={rec.foundation.finish} />
        </Animated.View>

        {/* Expandable sections */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.sectionsCard}>
          {sections.map((s, i) => (
            <React.Fragment key={s.label}>
              {i > 0 && <Divider />}
              <ExpandableSection section={s} />
            </React.Fragment>
          ))}
        </Animated.View>

        {/* Tips */}
        {rec.tips.length > 0 && (
          <Animated.View entering={FadeInDown.delay(140).springify()} style={styles.tipsBlock}>
            <Text style={styles.tipsLabel}>Keep in mind</Text>
            <View style={styles.tipsList}>
              {rec.tips.map((tip, i) => (
                <View key={i} style={styles.tipRow}>
                  <View style={styles.tipDot} />
                  <Text variant="bodySmall" style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button label="Apply — then check it" onPress={() => router.push('/feedback/selfie')} />
      </View>
    </View>
  );
}

// ─── Expandable section with Reanimated height + opacity ─────────────────────

function ExpandableSection({ section }: { section: SectionBlock }) {
  const [open, setOpen] = useState(false);
  const measuredHeight = useRef(0);
  const contentHeight = useSharedValue(0);
  const contentOpacity = useSharedValue(0);

  const animatedContentStyle = useAnimatedStyle(() => ({
    height: contentHeight.value,
    opacity: contentOpacity.value,
    overflow: 'hidden',
  }));

  function toggle() {
    Haptics.selectionAsync();
    const next = !open;
    setOpen(next);
    contentHeight.value = withSpring(next ? measuredHeight.current : 0, SPRING_CONFIG);
    contentOpacity.value = withTiming(next ? 1 : 0, { duration: 160 });
  }

  function onContentLayout(e: LayoutChangeEvent) {
    const h = e.nativeEvent.layout.height;
    if (h > 0 && measuredHeight.current === 0) {
      measuredHeight.current = h;
    }
  }

  return (
    <PressableScale onPress={toggle} scale={0.985} style={styles.sectionRow}>
      <View style={styles.sectionLeft}>
        <Text style={styles.sectionLabel}>{section.label}</Text>
        <Text style={styles.sectionTitle}>{section.title}</Text>
        <Animated.View style={animatedContentStyle}>
          {/* Measured off-screen to get natural height, then animated in */}
          <View onLayout={onContentLayout} style={styles.sectionItems}>
            {section.items.filter(Boolean).map((item, i) => (
              <Text key={i} variant="bodySmall" style={styles.sectionItem}>{item}</Text>
            ))}
          </View>
        </Animated.View>
      </View>
      <Animated.View style={useAnimatedStyle(() => ({
        transform: [{ rotate: withSpring(open ? '180deg' : '0deg', SPRING_CONFIG) }],
      }))}>
        <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
      </Animated.View>
    </PressableScale>
  );
}

function PaletteChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipLabel}>{label}</Text>
      <Text style={styles.chipValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.screen },
  content: { paddingHorizontal: Spacing.screen, gap: Spacing.xxl, paddingTop: Spacing.xl },

  hero: { gap: Spacing.xs },
  heroSub: { marginBottom: Spacing.xxs },
  heroHeadline: {
    fontSize: 38,
    fontFamily: FontFamily.serifBold,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    lineHeight: 46,
  },

  palette: { flexDirection: 'row', gap: Spacing.xs },
  chip: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    gap: 2,
    ...Shadows.xs,
  },
  chipLabel: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: FontWeight.medium },
  chipValue: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.semibold },

  sectionsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.xs,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.cardPad,
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  sectionLeft: { flex: 1, gap: 3 },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.textMuted,
    letterSpacing: LetterSpacing.wider,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  sectionItems: { gap: 4, paddingTop: 6 },
  sectionItem: {
    color: Colors.textSecondary,
  },

  tipsBlock: { gap: Spacing.sm },
  tipsLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.textMuted,
    letterSpacing: LetterSpacing.widest,
    textTransform: 'uppercase',
  },
  tipsList: { gap: Spacing.xs },
  tipRow: { flexDirection: 'row', gap: Spacing.xs, alignItems: 'flex-start' },
  tipDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.accent,
    marginTop: 7,
  },
  tipText: { flex: 1 },

  footer: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.bg,
  },
});
