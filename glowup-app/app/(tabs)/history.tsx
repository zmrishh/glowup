import React from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useGlowUp } from '../../context/GlowUpContext';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { Radius } from '../../constants/radius';
import { Shadows } from '../../constants/shadows';
import { FontSize, FontWeight, FontFamily } from '../../constants/typography';
import { EmptyState } from '../../components/ui/EmptyState';
import { PressableScale } from '../../components/ui/PressableScale';
import type { HistoryEntry } from '../../types';

function scoreColor(s: number) {
  return s >= 8 ? Colors.success : s >= 6 ? Colors.warning : Colors.danger;
}

function scoreBg(s: number) {
  return s >= 8 ? Colors.successLight : s >= 6 ? Colors.warningLight : Colors.dangerLight;
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { state } = useGlowUp();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.count}>{state.history.length} looks</Text>
      </View>

      {state.history.length === 0 ? (
        <EmptyState
          icon="time-outline"
          title="Nothing here yet."
          body="Your completed looks will appear here."
          action={{ label: 'Get my look', onPress: () => router.push('/recommend/face') }}
        />
      ) : (
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
        >
          {state.history.map((entry) => (
            <HistoryCard key={entry.id} entry={entry} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function HistoryCard({ entry }: { entry: HistoryEntry }) {
  const date = new Date(entry.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <PressableScale
      onPress={() => Haptics.selectionAsync()}
      scale={0.975}
      style={styles.card}
    >
      {/* Top row: date + score badge */}
      <View style={styles.cardTop}>
        <Text style={styles.cardDate}>{date}</Text>
        {entry.score !== undefined && (
          <View style={[styles.scoreBadge, { backgroundColor: scoreBg(entry.score) }]}>
            <Text style={[styles.scoreText, { color: scoreColor(entry.score) }]}>
              {entry.score.toFixed(1)}
            </Text>
          </View>
        )}
      </View>

      {/* Lip color — the identity of the look */}
      <Text style={styles.cardLip}>{entry.lipColor}</Text>

      {/* Meta row */}
      <View style={styles.cardMeta}>
        {entry.skinTone ? (
          <View style={styles.metaChip}>
            <Ionicons name="color-palette-outline" size={12} color={Colors.textMuted} />
            <Text style={styles.metaText}>{entry.skinTone}</Text>
          </View>
        ) : null}
        {entry.faceShape ? (
          <View style={styles.metaChip}>
            <Ionicons name="person-circle-outline" size={12} color={Colors.textMuted} />
            <Text style={styles.metaText}>{entry.faceShape}</Text>
          </View>
        ) : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  header: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.xs,
  },
  title: {
    fontFamily: FontFamily.serifBold,
    fontSize: 30,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    flex: 1,
  },
  count: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  list: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xl,
    gap: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.cardPad,
    gap: Spacing.xs,
    overflow: 'hidden',
    ...Shadows.xs,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardDate: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontWeight: FontWeight.medium,
  },
  scoreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  scoreText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.3,
  },
  cardLip: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  cardMeta: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: 2,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  metaText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
});
