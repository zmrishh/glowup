/**
 * Home — Yooma + Self Lóvi pattern.
 *
 * Layout:
 *   - Header: logo mark + app name + profile avatar
 *   - Greeting: large serif + contextual subtitle
 *   - Hero card: context-aware (no rec vs. has rec)
 *   - Explore: 2×2 feature cards with 3D illustration assets
 *   - Recent: horizontal scrollable history chips
 */

import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  FlatList,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useGlowUp } from '../../context/GlowUpContext';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { Radius } from '../../constants/radius';
import { Shadows } from '../../constants/shadows';
import { FontSize, FontWeight, FontFamily } from '../../constants/typography';
import { PressableScale } from '../../components/ui/PressableScale';
import type { HistoryEntry } from '../../types';

// ─── Greeting ────────────────────────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning.';
  if (h < 17) return 'Good afternoon.';
  return 'Good evening.';
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { state } = useGlowUp();
  const rec = state.currentRecommendation;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
        <View style={styles.logoMark}>
          <Ionicons name="sparkles" size={16} color={Colors.accent} />
        </View>
        <Text style={styles.appName}>GlowUp</Text>
        <PressableScale
          onPress={() => {
            Haptics.selectionAsync();
            router.push('/(tabs)/profile');
          }}
          scale={0.92}
          accessibilityLabel="Profile"
        >
          <View style={styles.avatar}>
            <Ionicons name="person" size={17} color={Colors.textSecondary} />
          </View>
        </PressableScale>
      </Animated.View>

      {/* ── Greeting ── */}
      <Animated.View entering={FadeInDown.delay(60).springify()} style={styles.greetingBlock}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.greetingSub}>
          {rec ? 'Your look is ready.' : "What's your look today?"}
        </Text>
      </Animated.View>

      {/* ── Hero ── */}
      <Animated.View entering={FadeInDown.delay(110).springify()}>
        {rec ? (
          <CurrentLookHeroCard
            lipColor={rec.lips.color}
            skinTone={rec.skinTone}
            vibe={rec.overallVibe}
            onPress={() => {
              Haptics.selectionAsync();
              router.push('/recommend/result');
            }}
          />
        ) : (
          <WelcomeHeroCard
            onPress={() => {
              Haptics.selectionAsync();
              router.push('/recommend/face');
            }}
          />
        )}
      </Animated.View>

      {/* ── Explore: 2×2 feature cards ── */}
      <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.section}>
        <Text style={styles.sectionTitle}>Explore</Text>
        <View style={styles.cardGrid}>
          <FeatureCard
            color={Colors.cardTerracotta}
            image={require('../../assets/cards/card-look.png')}
            title="Get my look"
            caption="Face + outfit → full makeup plan"
            onPress={() => {
              Haptics.selectionAsync();
              router.push('/recommend/face');
            }}
          />
          <FeatureCard
            color={Colors.cardSage}
            image={require('../../assets/cards/card-check.png')}
            title="Check it"
            caption="Selfie → score + corrections"
            onPress={rec ? () => {
              Haptics.selectionAsync();
              router.push('/feedback/selfie');
            } : undefined}
            disabled={!rec}
          />
          <FeatureCard
            color={Colors.cardGold}
            image={require('../../assets/cards/card-history.png')}
            title="History"
            caption="Your past looks"
            onPress={() => {
              Haptics.selectionAsync();
              router.push('/(tabs)/history');
            }}
          />
          <FeatureCard
            color={Colors.cardLavender}
            image={require('../../assets/cards/card-settings.png')}
            title="Settings"
            caption="Preferences & privacy"
            onPress={() => {
              Haptics.selectionAsync();
              router.push('/(tabs)/profile');
            }}
          />
        </View>
      </Animated.View>

      {/* ── Recent ── */}
      {state.history.length > 0 && (
        <Animated.View entering={FadeInDown.delay(210).springify()} style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Recent</Text>
            <PressableScale
              onPress={() => {
                Haptics.selectionAsync();
                router.push('/(tabs)/history');
              }}
              scale={0.94}
            >
              <Text style={styles.seeAll}>See all</Text>
            </PressableScale>
          </View>
          <FlatList
            data={state.history}
            keyExtractor={(e) => e.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.historyList}
            renderItem={({ item }) => <HistoryChip entry={item} />}
          />
        </Animated.View>
      )}
    </ScrollView>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function WelcomeHeroCard({ onPress }: { onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} scale={0.975} style={styles.heroCard}>
      <LinearGradient
        colors={[Colors.cardTerracotta, '#EAC8B4']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradient}
      >
        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>START HERE</Text>
          <Text style={styles.heroTitle}>{'Get your\nfirst look.'}</Text>
          <Text style={styles.heroSub}>Upload a face photo and outfit to begin.</Text>
        </View>
        <View style={styles.heroCTA}>
          <Text style={styles.heroCTAText}>Get started →</Text>
        </View>
        <View style={[styles.heroCircle, { width: 140, height: 140, right: -40, top: -40, opacity: 0.15 }]} />
        <View style={[styles.heroCircle, { width: 80, height: 80, right: 20, bottom: -20, opacity: 0.1 }]} />
      </LinearGradient>
    </PressableScale>
  );
}

function CurrentLookHeroCard({
  lipColor,
  skinTone,
  vibe,
  onPress,
}: {
  lipColor: string;
  skinTone: string;
  vibe?: string;
  onPress: () => void;
}) {
  return (
    <PressableScale onPress={onPress} scale={0.975} style={styles.heroCard}>
      <LinearGradient
        colors={['#2D1A10', '#5A2E18']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradient}
      >
        <View style={styles.heroContent}>
          <Text style={[styles.heroLabel, { color: 'rgba(255,255,255,0.55)' }]}>YOUR LOOK</Text>
          <Text style={[styles.heroTitle, { color: Colors.white }]}>
            {vibe ?? 'Your look is ready.'}
          </Text>
          <Text style={[styles.heroSub, { color: 'rgba(255,255,255,0.6)' }]}>
            {skinTone} · {lipColor}
          </Text>
        </View>
        <View style={[styles.heroCTA, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
          <Text style={[styles.heroCTAText, { color: Colors.white }]}>View details →</Text>
        </View>
        <View style={[styles.heroCircle, { width: 140, height: 140, right: -40, top: -40, opacity: 0.08, backgroundColor: '#fff' }]} />
      </LinearGradient>
    </PressableScale>
  );
}

function FeatureCard({
  color,
  image,
  title,
  caption,
  onPress,
  disabled = false,
}: {
  color: string;
  image: ReturnType<typeof require>;
  title: string;
  caption: string;
  onPress?: () => void;
  disabled?: boolean;
}) {
  return (
    <PressableScale
      onPress={onPress}
      scale={0.96}
      disabled={disabled}
      style={[
        styles.featureCard,
        { backgroundColor: color },
        disabled && styles.featureCardDisabled,
      ]}
    >
      <Image source={image} style={styles.featureImage} resizeMode="contain" />
      <View style={styles.featureText}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureCaption}>{caption}</Text>
      </View>
    </PressableScale>
  );
}

function HistoryChip({ entry }: { entry: HistoryEntry }) {
  const date = new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const scoreColor = entry.score
    ? entry.score >= 8 ? Colors.success : entry.score >= 6 ? Colors.warning : Colors.danger
    : Colors.textMuted;

  return (
    <PressableScale
      onPress={() => Haptics.selectionAsync()}
      scale={0.95}
      style={styles.historyChip}
    >
      <Text style={styles.chipDate}>{date}</Text>
      <Text style={styles.chipLip} numberOfLines={1}>{entry.lipColor}</Text>
      {entry.score !== undefined && (
        <Text style={[styles.chipScore, { color: scoreColor }]}>{entry.score.toFixed(1)}</Text>
      )}
    </PressableScale>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { paddingHorizontal: Spacing.screen, gap: Spacing.xxl },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  logoMark: {
    width: 30,
    height: 30,
    borderRadius: Radius.xs,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    flex: 1,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  greetingBlock: { gap: 3 },
  greeting: {
    fontFamily: FontFamily.serifBold,
    fontSize: 34,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    lineHeight: 40,
  },
  greetingSub: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },

  heroCard: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  heroGradient: {
    padding: Spacing.xl,
    minHeight: 180,
    justifyContent: 'space-between',
  },
  heroContent: { gap: Spacing.xs },
  heroLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: 'rgba(120,50,20,0.6)',
    letterSpacing: 1.4,
  },
  heroTitle: {
    fontFamily: FontFamily.serifBold,
    fontSize: 26,
    color: Colors.textPrimary,
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  heroSub: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  heroCTA: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.08)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
  },
  heroCTAText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  heroCircle: {
    position: 'absolute',
    borderRadius: 9999,
    backgroundColor: Colors.accent,
  },

  section: { gap: Spacing.md },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.accent,
  },

  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  featureCard: {
    width: '48.5%',
    borderRadius: Radius.lg,
    padding: Spacing.cardPad,
    minHeight: 130,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  featureCardDisabled: { opacity: 0.45 },
  featureImage: {
    width: 56,
    height: 56,
    marginBottom: Spacing.xxs,
  },
  featureText: { gap: 3 },
  featureTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  featureCaption: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    lineHeight: 15,
  },

  historyList: {
    gap: Spacing.xs,
    paddingRight: Spacing.screen,
  },
  historyChip: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minWidth: 120,
    gap: 3,
    ...Shadows.xs,
  },
  chipDate: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  chipLip: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  chipScore: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.3,
  },
});
