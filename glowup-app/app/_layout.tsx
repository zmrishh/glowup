import React from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { GlowUpProvider } from '../context/GlowUpContext';
import { Colors } from '../constants/colors';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    RedditSans_400Regular: require('@expo-google-fonts/reddit-sans/400Regular/RedditSans_400Regular.ttf'),
    RedditSans_400Regular_Italic: require('@expo-google-fonts/reddit-sans/400Regular_Italic/RedditSans_400Regular_Italic.ttf'),
    RedditSans_600SemiBold: require('@expo-google-fonts/reddit-sans/600SemiBold/RedditSans_600SemiBold.ttf'),
    RedditSans_700Bold: require('@expo-google-fonts/reddit-sans/700Bold/RedditSans_700Bold.ttf'),
    RedditSans_700Bold_Italic: require('@expo-google-fonts/reddit-sans/700Bold_Italic/RedditSans_700Bold_Italic.ttf'),
    Caveat_400Regular: require('@expo-google-fonts/caveat/400Regular/Caveat_400Regular.ttf'),
    Caveat_500Medium: require('@expo-google-fonts/caveat/500Medium/Caveat_500Medium.ttf'),
    Caveat_600SemiBold: require('@expo-google-fonts/caveat/600SemiBold/Caveat_600SemiBold.ttf'),
  });

  // Keep rendering — Expo Router handles splash screen until layout mounts
  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GlowUpProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.bg },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="recommend/face" />
            <Stack.Screen name="recommend/outfit" />
            <Stack.Screen name="recommend/result" />
            <Stack.Screen name="feedback/selfie" />
            <Stack.Screen name="feedback/result" />
          </Stack>
        </GlowUpProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
