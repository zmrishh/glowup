/**
 * Onboarding — visual-first layout with spring dot indicators + text cross-fade.
 *
 * Structure per slide:
 *   - Full-bleed illustration: top 52% of screen (with gradient fades)
 *   - Spring-animated dot indicators: pill expands on active
 *   - Serif headline + body: cross-fades out/in on slide advance
 *   - Pill CTA pinned to bottom safe area
 */

import React, { useRef, useState } from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  type ListRenderItem,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useGlowUp } from '../context/GlowUpContext';
import { Colors } from '../constants/colors';
import { Spacing } from '../constants/spacing';
import { FontSize, FontWeight, FontFamily } from '../constants/typography';
import { Button } from '../components/ui/Button';
import { PressableScale } from '../components/ui/PressableScale';

const { width: W, height: H } = Dimensions.get('window');
const IMAGE_HEIGHT = H * 0.52;
const DOT_INACTIVE = 6;
const DOT_ACTIVE = 24;

interface Slide {
  id: string;
  image: ReturnType<typeof require>;
  line1: string;
  line2: string;
  body: string;
  cta: string;
}

const SLIDES: Slide[] = [
  {
    id: '1',
    image: require('../assets/onboarding/slide-1.png'),
    line1: 'Know your',
    line2: 'canvas.',
    body: 'We read your face. You get a plan.',
    cta: 'Continue',
  },
  {
    id: '2',
    image: require('../assets/onboarding/slide-2.png'),
    line1: 'Dress first.',
    line2: 'Then match.',
    body: 'Show us the outfit. We handle the rest.',
    cta: 'Continue',
  },
  {
    id: '3',
    image: require('../assets/onboarding/slide-3.png'),
    line1: 'Apply. Check.',
    line2: 'Perfect it.',
    body: 'One selfie. Instant corrections.',
    cta: "Let's go",
  },
];

// ─── Animated dot ─────────────────────────────────────────────────────────────

function AnimatedDot({ active }: { active: boolean }) {
  const width = useSharedValue(active ? DOT_ACTIVE : DOT_INACTIVE);

  React.useEffect(() => {
    width.value = withSpring(active ? DOT_ACTIVE : DOT_INACTIVE, {
      damping: 20,
      stiffness: 300,
    });
  }, [active]);

  const style = useAnimatedStyle(() => ({
    width: width.value,
    height: DOT_INACTIVE,
    borderRadius: DOT_INACTIVE / 2,
    backgroundColor: active ? Colors.accent : Colors.borderStrong,
  }));

  return <Animated.View style={style} />;
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { dispatch } = useGlowUp();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);

  // Text block cross-fade
  const textOpacity = useSharedValue(1);
  const textTranslateY = useSharedValue(0);

  function crossFadeText(callback: () => void) {
    textOpacity.value = withTiming(0, { duration: 120 }, (done) => {
      if (done) {
        textTranslateY.value = 10;
        callback();
        textOpacity.value = withTiming(1, { duration: 160 });
        textTranslateY.value = withSpring(0, { damping: 22, stiffness: 280 });
      }
    });
  }

  const textAnimStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  function advance() {
    if (index < SLIDES.length - 1) {
      const next = index + 1;
      Haptics.selectionAsync();
      crossFadeText(() => {
        listRef.current?.scrollToIndex({ index: next, animated: true });
        setIndex(next);
      });
    } else {
      finish();
    }
  }

  function finish() {
    dispatch({ type: 'SET_ONBOARDED' });
    router.replace('/(tabs)');
  }

  const renderSlide: ListRenderItem<Slide> = ({ item }) => (
    <View style={{ width: W, height: IMAGE_HEIGHT }}>
      <Image source={item.image} style={styles.image} resizeMode="cover" />
      <LinearGradient
        colors={[Colors.bg, 'transparent']}
        style={styles.fadeTop}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['transparent', Colors.bg]}
        style={styles.fadeBottom}
        pointerEvents="none"
      />
    </View>
  );

  const slide = SLIDES[index];

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 20 }]}>

      {/* Skip — floats above image */}
      {index < SLIDES.length - 1 && (
        <PressableScale
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            finish();
          }}
          scale={0.92}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={[styles.skipBtn, { top: insets.top + 14 }]}
          accessibilityLabel="Skip onboarding"
        >
          <Text style={styles.skipText}>Skip</Text>
        </PressableScale>
      )}

      {/* Full-bleed illustration carousel */}
      <FlatList
        ref={listRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(s) => s.id}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={{ height: IMAGE_HEIGHT, flexShrink: 0 }}
        getItemLayout={(_, i) => ({ length: W, offset: W * i, index: i })}
      />

      {/* Bottom: dots + headline + body + CTA */}
      <View style={styles.bottom}>

        {/* Spring-animated dot indicators */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <AnimatedDot key={i} active={i === index} />
          ))}
        </View>

        {/* Headline + body — cross-fades on slide change */}
        <Animated.View style={[styles.textBlock, textAnimStyle]}>
          <Text style={styles.headline}>
            {slide.line1}
            {'\n'}
            <Text style={styles.headlineItalic}>{slide.line2}</Text>
          </Text>
          <Text style={styles.body}>{slide.body}</Text>
        </Animated.View>

        {/* CTA */}
        <Button label={slide.cta} onPress={advance} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },

  skipBtn: {
    position: 'absolute',
    right: Spacing.screen,
    zIndex: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  skipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },

  image: {
    width: '100%',
    height: '100%',
  },
  fadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  fadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 160,
  },

  bottom: {
    flex: 1,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
    justifyContent: 'space-between',
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
  },

  textBlock: {
    gap: Spacing.sm,
    alignItems: 'center',
  },
  headline: {
    fontFamily: FontFamily.serifBold,
    fontSize: 38,
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.5,
    lineHeight: 46,
  },
  headlineItalic: {
    fontFamily: FontFamily.serifBoldItalic,
    fontSize: 38,
    color: Colors.accent,
    letterSpacing: -0.5,
    lineHeight: 46,
  },
  body: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
