/**
 * ImageUploadZone — dashed upload zone with @gorhom/bottom-sheet source picker.
 * After image selection: full-bleed image with fade-in cross-transition.
 */

import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Radius } from '../constants/radius';
import { Spacing } from '../constants/spacing';
import { FontSize, FontWeight } from '../constants/typography';
import { Shadows } from '../constants/shadows';
import { Text } from './ui/Text';
import { PressableScale } from './ui/PressableScale';

interface ImageUploadZoneProps {
  icon: keyof typeof Ionicons.glyphMap;
  prompt: string;
  sub: string;
  onImage: (base64: string, uri: string) => void;
  currentUri?: string;
  onClear?: () => void;
}

export function ImageUploadZone({
  icon,
  prompt,
  sub,
  onImage,
  currentUri,
  onClear,
}: ImageUploadZoneProps) {
  const [loading, setLoading] = useState(false);
  const sheetRef = useRef<BottomSheet>(null);
  const imageOpacity = useSharedValue(currentUri ? 1 : 0);

  const imageAnimStyle = useAnimatedStyle(() => ({
    opacity: imageOpacity.value,
  }));

  async function pick(source: 'camera' | 'library') {
    sheetRef.current?.close();
    setLoading(true);
    try {
      let result: ImagePicker.ImagePickerResult;

      if (source === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Camera access needed', 'Allow camera access in Settings to take a photo.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
          base64: true,
          allowsEditing: true,
          aspect: [4, 5],
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Library access needed', 'Allow photo library access in Settings.');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
          base64: true,
          allowsEditing: true,
          aspect: [4, 5],
        });
      }

      if (!result.canceled && result.assets[0]?.base64) {
        imageOpacity.value = 0;
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onImage(result.assets[0].base64, result.assets[0].uri);
        imageOpacity.value = withTiming(1, { duration: 300 });
      }
    } finally {
      setLoading(false);
    }
  }

  function openSheet() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sheetRef.current?.snapToIndex(0);
  }

  if (currentUri) {
    return (
      <>
        <Animated.View style={[styles.imageWrap, imageAnimStyle]}>
          <Image source={{ uri: currentUri }} style={styles.image} resizeMode="cover" />
          <View style={styles.imageOverlay}>
            <PressableScale onPress={openSheet} scale={0.94} style={styles.overlayBtn}>
              <Text style={styles.overlayBtnText}>Change</Text>
            </PressableScale>
            <PressableScale onPress={onClear} scale={0.92} style={styles.clearBtn}>
              <Ionicons name="close" size={16} color={Colors.white} />
            </PressableScale>
          </View>
        </Animated.View>

        <PhotoSourceSheet ref={sheetRef} onPick={pick} />
      </>
    );
  }

  return (
    <>
      <PressableScale onPress={openSheet} scale={0.98} style={styles.zone}>
        {loading ? (
          <ActivityIndicator color={Colors.accent} />
        ) : (
          <>
            <Ionicons name={icon} size={28} color={Colors.textMuted} />
            <Text style={styles.zonePrompt}>{prompt}</Text>
            <Text style={styles.zoneSub}>{sub}</Text>
          </>
        )}
      </PressableScale>

      <PhotoSourceSheet ref={sheetRef} onPick={pick} />
    </>
  );
}

// ─── Bottom Sheet ─────────────────────────────────────────────────────────────

const PhotoSourceSheet = React.forwardRef<BottomSheet, { onPick: (s: 'camera' | 'library') => void }>(
  function PhotoSourceSheet({ onPick }, ref) {
    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={['28%']}
        enablePanDownToClose
        backgroundStyle={styles.sheetBg}
        handleIndicatorStyle={styles.sheetHandle}
      >
        <BottomSheetView style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Add photo</Text>
          <PressableScale
            onPress={() => onPick('camera')}
            scale={0.97}
            style={styles.sheetOption}
          >
            <Ionicons name="camera-outline" size={20} color={Colors.textPrimary} />
            <Text style={styles.sheetOptionText}>Take photo</Text>
          </PressableScale>
          <PressableScale
            onPress={() => onPick('library')}
            scale={0.97}
            style={styles.sheetOption}
          >
            <Ionicons name="image-outline" size={20} color={Colors.textPrimary} />
            <Text style={styles.sheetOptionText}>Photo library</Text>
          </PressableScale>
        </BottomSheetView>
      </BottomSheet>
    );
  },
);

const styles = StyleSheet.create({
  zone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.borderStrong,
    borderRadius: Radius.lg,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surfaceSubtle,
    paddingVertical: Spacing.xxl,
  },
  zonePrompt: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginTop: Spacing.xxs,
  },
  zoneSub: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  imageWrap: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    height: 320,
  },
  image: { width: '100%', height: '100%' },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.overlayLight,
  },
  overlayBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
  },
  overlayBtnText: {
    fontSize: FontSize.sm,
    color: Colors.white,
    fontWeight: FontWeight.medium,
  },
  clearBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sheetBg: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    ...Shadows.md,
  },
  sheetHandle: {
    backgroundColor: Colors.border,
    width: 36,
  },
  sheetContent: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xl,
    gap: Spacing.xs,
  },
  sheetTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
  },
  sheetOptionText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
});
