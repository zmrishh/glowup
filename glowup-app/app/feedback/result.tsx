/**
 * Feedback result — score ring entry, animated count-up, celebratory haptic.
 * Correction rows expand/collapse with spring physics.
 * Haptics: notificationAsync on mount (success/warning); selectionAsync on expand.
 */

import React, { useEffect, useRef, useState } from 'react';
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
  ZoomIn,
  Easing,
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
import { ProgressRing } from '../../components/ui/ProgressRing';
import { ScreenHeader } from '../../components/layout/ScreenHeader';
import { PressableScale } from '../../components/ui/PressableScale';

const SPRING_CONFIG = { damping: 22, stiffness: 280, mass: 0.7 };

export default function FeedbackResultScreen() {
  const insets = useSafeAreaInsets();
  const { state } = useGlowUp();
  const fb = state.currentFeedback;
  const hasFiredHaptic = useRef(false);

  const score = fb?.score ?? fb?.overallScore ?? 0;

  useEffect(() => {
    if (!fb || hasFiredHaptic.current) return;
    hasFiredHaptic.current = true;
    const timer = setTimeout(() => {
      if (score >= 8) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [fb, score]);

  if (!fb) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <ScreenHeader title="Your score" onBack={() => router.back()} />
        <View style={styles.empty}>
          <Text variant="body">No feedback yet.</Text>
        </View>
      </View>
    );
  }

  const scoreLabel =
    score >= 8.5 ? 'Nailed it.' : score >= 7 ? 'Almost there.' : fb.corrections.length === 0 ? 'Good start.' : 'One thing to fix.';

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScreenHeader title="Your score" onBack={() => router.back()} borderless />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Score hero — enters with ZoomIn spring */}
        <Animated.View entering={ZoomIn.delay(120).springify()} style={styles.scoreHero}>
          <ProgressRing score={score} size={96} strokeWidth={7} />
          <View style={styles.scoreText}>
            <Text style={styles.scoreLabel}>{scoreLabel}</Text>
            <Text variant="body">{fb.overallImpression ?? ''}</Text>
          </View>
        </Animated.View>

        {/* What's working */}
        {fb.wellDone.length > 0 && (
          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.block}>
            <Text style={styles.blockTitle}>What&apos;s working</Text>
            <View style={styles.listCard}>
              {fb.wellDone.map((item, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Divider inset={Spacing.cardPad} />}
                  <View style={styles.wellDoneRow}>
                    <Ionicons name="checkmark" size={15} color={Colors.success} style={styles.checkIcon} />
                    <Text style={styles.wellDoneText}>{item}</Text>
                  </View>
                </React.Fragment>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Corrections */}
        {fb.corrections.length > 0 && (
          <Animated.View entering={FadeInDown.delay(260).springify()} style={styles.block}>
            <Text style={styles.blockTitle}>
              {fb.corrections.length === 1 ? 'One thing to fix' : `${fb.corrections.length} things to fix`}
            </Text>
            <View style={styles.listCard}>
              {fb.corrections.map((correction, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Divider />}
                  <CorrectionRow
                    item={correction.issue}
                    how={correction.howToFix}
                    priority={correction.priority ?? 'medium'}
                  />
                </React.Fragment>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          label="Try again"
          onPress={() => router.push('/feedback/selfie')}
          variant="secondary"
        />
      </View>
    </View>
  );
}

// ─── Animated correction row ─────────────────────────────────────────────────

function CorrectionRow({
  item,
  how,
  priority,
}: {
  item: string;
  how: string;
  priority: 'high' | 'medium' | 'low';
}) {
  const [open, setOpen] = useState(priority === 'high');
  const measuredHeight = useRef(0);
  const contentHeight = useSharedValue(priority === 'high' ? 1 : 0);
  const contentOpacity = useSharedValue(priority === 'high' ? 1 : 0);

  const animatedContentStyle = useAnimatedStyle(() => ({
    height: contentHeight.value === 1 ? undefined : contentHeight.value,
    opacity: contentOpacity.value,
    overflow: 'hidden',
  }));

  function toggle() {
    Haptics.selectionAsync();
    const next = !open;
    setOpen(next);
    if (next && measuredHeight.current === 0) {
      // Height not yet known — just fade in with auto height
      contentHeight.value = withSpring(1, SPRING_CONFIG);
    } else {
      contentHeight.value = withSpring(next ? measuredHeight.current : 0, SPRING_CONFIG);
    }
    contentOpacity.value = withTiming(next ? 1 : 0, { duration: 160, easing: Easing.out(Easing.ease) });
  }

  function onContentLayout(e: LayoutChangeEvent) {
    const h = e.nativeEvent.layout.height;
    if (h > 0 && measuredHeight.current === 0) {
      measuredHeight.current = h;
      if (open) contentHeight.value = h;
    }
  }

  const dotColor =
    priority === 'high' ? Colors.danger : priority === 'medium' ? Colors.warning : Colors.textMuted;

  return (
    <PressableScale onPress={toggle} scale={0.985} style={styles.correctionRow}>
      <View style={[styles.priorityDot, { backgroundColor: dotColor }]} />
      <View style={styles.correctionContent}>
        <Text style={styles.correctionIssue}>{item}</Text>
        <Animated.View style={animatedContentStyle}>
          <View onLayout={onContentLayout}>
            <Text variant="bodySmall" style={styles.correctionHow}>{how}</Text>
          </View>
        </Animated.View>
      </View>
      <Animated.View style={useAnimatedStyle(() => ({
        transform: [{ rotate: withSpring(open ? '180deg' : '0deg', SPRING_CONFIG) }],
      }))}>
        <Ionicons name="chevron-down" size={14} color={Colors.textMuted} />
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.screen },
  content: { paddingHorizontal: Spacing.screen, paddingTop: Spacing.xl, gap: Spacing.xxl },

  scoreHero: {
    flexDirection: 'row',
    gap: Spacing.lg,
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  scoreText: { flex: 1, gap: Spacing.xxs },
  scoreLabel: {
    fontSize: 30,
    fontFamily: FontFamily.serifBold,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },

  block: { gap: Spacing.sm },
  blockTitle: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.textMuted,
    letterSpacing: LetterSpacing.widest,
    textTransform: 'uppercase',
  },
  listCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.xs,
  },
  wellDoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.cardPad,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  checkIcon: { marginTop: 1 },
  wellDoneText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    lineHeight: 20,
  },

  correctionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.cardPad,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 7,
    flexShrink: 0,
  },
  correctionContent: { flex: 1, gap: 4 },
  correctionIssue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  correctionHow: { color: Colors.textSecondary },

  footer: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.bg,
  },
});
