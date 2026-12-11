import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { Colors } from '@/constants/theme';
import { migrateDbIfNeeded } from '@/db/migrations';

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = Colors[scheme];

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, primary: colors.tint, background: colors.background, text: colors.text },
      }}>
      <SQLiteProvider databaseName="car-check.db" onInit={migrateDbIfNeeded}>
        <StatusBar style="auto" />
        <AppTabs />
      </SQLiteProvider>
    </ThemeProvider>
  );
}
