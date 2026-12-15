import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { IntroAnimation } from '@/components/intro-animation';
import { Colors } from '@/constants/theme';
import { migrateDbIfNeeded } from '@/db/migrations';
import { I18nProvider } from '@/i18n';

// The entry animation takes over from the native splash once it is on screen.
SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 250, fade: true });

export default function RootLayout() {
  const [showIntro, setShowIntro] = useState(true);
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = Colors[scheme];

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, primary: colors.tint, background: colors.background, text: colors.text },
      }}>
      <I18nProvider>
        <SQLiteProvider databaseName="car-check.db" onInit={migrateDbIfNeeded}>
          <StatusBar style={showIntro ? 'light' : 'auto'} />
          <View style={styles.root}>
            <AppTabs />
            {showIntro && (
              <IntroAnimation onReady={() => SplashScreen.hideAsync()} onFinish={() => setShowIntro(false)} />
            )}
          </View>
        </SQLiteProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
