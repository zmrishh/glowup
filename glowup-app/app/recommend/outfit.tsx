import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { screenStore } from '../../services/screenStore';
import { getRecommendation } from '../../services/api';
import { useGlowUp } from '../../context/GlowUpContext';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { FontFamily } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { Text } from '../../components/ui/Text';
import { ScreenHeader } from '../../components/layout/ScreenHeader';
import { ImageUploadZone } from '../../components/ImageUploadZone';

export default function OutfitScreen() {
  const insets = useSafeAreaInsets();
  const { dispatch } = useGlowUp();
  const [uri, setUri] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  function handleImage(base64: string, imageUri: string) {
    screenStore.outfitBase64 = base64;
    screenStore.outfitUri = imageUri;
    setUri(imageUri);
  }

  async function analyze() {
    if (!screenStore.faceBase64 || !screenStore.outfitBase64) {
      Alert.alert('Missing photo', 'Go back and add both photos.');
      return;
    }

    setLoading(true);
    try {
      const result = await getRecommendation(screenStore.faceBase64, screenStore.outfitBase64);
      dispatch({ type: 'SET_RECOMMENDATION', payload: result });
      router.push('/recommend/result');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      Alert.alert('Analysis failed', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScreenHeader title="Your outfit" onBack={() => router.back()} borderless />

      <View style={styles.body}>
        <Text variant="title" style={styles.headline}>Now the fit.</Text>
        <Text variant="body" style={styles.sub}>
          Full outfit, good lighting. We match the makeup to what you're wearing.
        </Text>

        <ImageUploadZone
          icon="shirt-outline"
          prompt="Add outfit photo"
          sub="Camera or library"
          onImage={handleImage}
          currentUri={uri}
          onClear={() => { screenStore.outfitBase64 = null; screenStore.outfitUri = null; setUri(undefined); }}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          label={loading ? 'Analyzing...' : 'Get my look'}
          onPress={analyze}
          disabled={!uri}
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
