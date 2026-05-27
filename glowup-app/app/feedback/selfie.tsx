import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { screenStore } from '../../services/screenStore';
import { getFeedback } from '../../services/api';
import { useGlowUp } from '../../context/GlowUpContext';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { FontFamily } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { Text } from '../../components/ui/Text';
import { ScreenHeader } from '../../components/layout/ScreenHeader';
import { ImageUploadZone } from '../../components/ImageUploadZone';

export default function SelfieScreen() {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useGlowUp();
  const [uri, setUri] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  function handleImage(base64: string, imageUri: string) {
    screenStore.selfieBase64 = base64;
    screenStore.selfieUri = imageUri;
    setUri(imageUri);
  }

  async function analyze() {
    if (!screenStore.selfieBase64 || !state.currentRecommendation) {
      Alert.alert('Missing data', 'Complete a recommendation first.');
      return;
    }

    setLoading(true);
    try {
      const result = await getFeedback(screenStore.selfieBase64, state.currentRecommendation);
      dispatch({ type: 'SET_FEEDBACK', payload: result });
      router.push('/feedback/result');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      Alert.alert('Check failed', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScreenHeader title="Check it" onBack={() => router.back()} borderless />

      <View style={styles.body}>
        <Text variant="title" style={styles.headline}>Show the result.</Text>
        <Text variant="body" style={styles.sub}>
          Same lighting as the outfit. Face forward, relaxed.
        </Text>

        <ImageUploadZone
          icon="camera-outline"
          prompt="Add selfie"
          sub="After applying makeup"
          onImage={handleImage}
          currentUri={uri}
          onClear={() => { screenStore.selfieBase64 = null; screenStore.selfieUri = null; setUri(undefined); }}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          label={loading ? 'Checking...' : 'Get my score'}
          onPress={analyze}
          disabled={!uri || !state.currentRecommendation}
          loading={loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  body: {
    flex: 1,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xl,
    gap: Spacing.sm,
  },
  headline: { fontFamily: FontFamily.serifBold, fontSize: 34, letterSpacing: -0.3, lineHeight: 40, color: '#1C1917' },
  sub: { marginBottom: Spacing.xl },
  footer: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.bg,
  },
});
