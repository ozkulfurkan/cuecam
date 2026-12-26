import {
  DarkTheme,
  DefaultTheme,
  ErrorBoundary as ExpoErrorBoundary,
  Stack,
  ThemeProvider as NavigationThemeProvider,
} from 'expo-router';
import * as Sentry from '@sentry/react-native';
import { lockAsync } from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { APP_LOCK } from '@/features/camera/orientation';
import { useOnboardingCompleted } from '@/features/onboarding/onboardingStore';
import { I18nProvider, useI18n } from '@/i18n/I18nProvider';
import { buildSentryOptions } from '@/lib/monitoring';
import { ThemeProvider, useTheme } from '@/theme';

// Initialised before the first render so startup crashes are reported too.
Sentry.init(buildSentryOptions({ dsn: process.env.EXPO_PUBLIC_SENTRY_DSN, isDev: __DEV__ }));

// React 19 handles render errors itself, so they never reach the global handler
// Sentry listens on. This boundary (it also covers every nested route) reports
// them, with the current route attached, and shows Expo Router's retry screen.
export const ErrorBoundary = Sentry.wrapExpoRouterErrorBoundary(ExpoErrorBoundary);

// app.config.ts allows rotation for the recorder; everything else is portrait.
// The recorder unlocks itself while open (useRecorderOrientationLock).
lockAsync(APP_LOCK).catch(Sentry.captureException);

function RootStack() {
  const { scheme, colors } = useTheme();
  const { t } = useI18n();
  const onboarded = useOnboardingCompleted();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.surface,
      border: colors.border,
      text: colors.text,
      notification: colors.record,
    },
  };

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          // Pushed screens (the editor) get a flat header in the page color.
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.accent,
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Until the intro is done it is the only route; completing it (or
            restarting it from Settings) flips the guards and navigates. */}
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" />
          {/* Recording covers the whole screen, outside the tab bar. */}
          <Stack.Screen name="record" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen
            name="script/[id]"
            options={{
              headerShown: true,
              title: t('editor.title'),
              // iOS 26 draws a see-through "liquid glass" header by default and
              // lays the screen out underneath it, so the title field slid under
              // the bar. A solid, non-transparent header keeps the content below
              // it. Android headers are always opaque; this only pins the color.
              headerTransparent: false,
              headerStyle: { backgroundColor: colors.background },
              // iOS shows the previous route's name next to the back arrow,
              // which here is the "(tabs)" group; show the arrow alone.
              // Android has no back title, so the option is ignored there.
              headerBackButtonDisplayMode: 'minimal',
            }}
          />
          <Stack.Screen name="recording/[id]" options={{ presentation: 'fullScreenModal' }} />
        </Stack.Protected>
      </Stack>
    </NavigationThemeProvider>
  );
}

function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider>
        <I18nProvider>
          <RootStack />
        </I18nProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

export default Sentry.wrap(RootLayout);

const styles = StyleSheet.create({
  root: { flex: 1 },
});
