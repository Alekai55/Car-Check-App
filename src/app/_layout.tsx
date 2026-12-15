import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import Storage from 'expo-sqlite/kv-store';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import AppTabs from '@/components/app-tabs';
import { IntroAnimation } from '@/components/intro-animation';
import { WelcomeGate } from '@/components/welcome';
import { migrateDbIfNeeded } from '@/db/migrations';
import { useOrientationLock } from '@/hooks/use-orientation-lock';
import { QuickActionsSync } from '@/hooks/use-quick-actions';
import { RemindersSync } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';
import { I18nProvider } from '@/i18n';

// The entry animation (first launch) or the app itself takes over from the native splash.
SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 250, fade: true });

/** The logo animation plays once, the first time the app is opened, like a real app's intro. */
const INTRO_SEEN_KEY = 'introSeen';

export default function RootLayout() {
  const [showIntro, setShowIntro] = useState(() => Storage.getItemSync(INTRO_SEEN_KEY) === null);
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = useTheme();
  useOrientationLock();

  // Without the intro, the native splash simply fades into the app.
  useEffect(() => {
    if (!showIntro) SplashScreen.hideAsync();
  }, [showIntro]);

  const finishIntro = () => {
    Storage.setItemSync(INTRO_SEEN_KEY, '1');
    setShowIntro(false);
  };

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, primary: colors.tint, background: colors.background, text: colors.text },
      }}>
      <I18nProvider>
        <SQLiteProvider databaseName="car-check.db" onInit={migrateDbIfNeeded}>
          <StatusBar style={showIntro ? 'light' : 'auto'} />
          <GestureHandlerRootView style={[styles.root, { backgroundColor: colors.background }]}>
            <WelcomeGate>
              <AppTabs />
              <RemindersSync />
              <QuickActionsSync />
            </WelcomeGate>
            {showIntro && <IntroAnimation onReady={() => SplashScreen.hideAsync()} onFinish={finishIntro} />}
          </GestureHandlerRootView>
        </SQLiteProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
