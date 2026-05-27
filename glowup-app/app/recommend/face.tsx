import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { screenStore } from '../../services/screenStore';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { FontSize, FontFamily } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { Text } from '../../components/ui/Text';
import { ScreenHeader } from '../../components/layout/ScreenHeader';
import { ImageUploadZone } from '../../components/ImageUploadZone';

export default function FaceScreen() {
  const insets = useSafeAreaInsets();
  const [uri, setUri] = useState<string | undefined>();

  function handleImage(base64: string, imageUri: string) {
    screenStore.faceBase64 = base64;
    screenStore.faceUri = imageUri;
    setUri(imageUri);
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScreenHeader title="Your face" onBack={() => router.back()} borderless />

      <View style={styles.body}>
        <Text variant="title" style={styles.headline}>Start here.</Text>

        <Text variant="body" style={styles.sub}>
          A clear, well-lit photo facing forward. No sunglasses.
        </Text>

        <ImageUploadZone
          icon="person-outline"
          prompt="Add face photo"
          sub="Camera or library"
          onImage={handleImage}
          currentUri={uri}
          onClear={() => { screenStore.faceBase64 = null; screenStore.faceUri = null; setUri(undefined); }}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          label="Next — add outfit"
          onPress={() => router.push('/recommend/outfit')}
          disabled={!uri}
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
  headline: { marginBottom: 0, fontFamily: FontFamily.serifBold, fontSize: 34, letterSpacing: -0.3, lineHeight: 40 },
  sub: { marginBottom: Spacing.xl },
  footer: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.bg,
  },
});
