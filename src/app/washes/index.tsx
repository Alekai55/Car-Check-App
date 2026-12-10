import { router, Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { GlassCard } from '@/components/glass-card';
import { headerButtons } from '@/components/header-items';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { WashCard } from '@/components/wash-card';
import { Spacing } from '@/constants/theme';
import { deleteWash, listWashes, type Wash } from '@/db/washes';
import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/format';
import { daysSince, formatDaysAgo } from '@/lib/wash';

export default function WashesScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [washes, setWashes] = useState<Wash[] | null>(null);

  const load = useCallback(() => {
    listWashes(db).then(setWashes);
  }, [db]);

  useFocusEffect(load);

  const confirmDelete = (wash: Wash) => {
    Alert.alert('Eliminar lavado', `¿Eliminar el lavado del ${formatDate(wash.date)}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteWash(db, wash.id).then(load) },
    ]);
  };

  const last = washes?.[0];

  const add = () => router.push('/washes/form');

  return (
    <Screen>
      <Stack.Screen
        options={{
          ...headerButtons({ right: [{ label: 'Añadir lavado', icon: { ios: 'plus', android: 'add' }, onPress: add }] }),
        }}
      />
      {washes === null ? (
        <ActivityIndicator />
      ) : !last ? (
        <>
          <EmptyState icon={{ ios: 'drop.fill', android: 'water_drop' }} title="Sin lavados" message="Apunta el día que lavas el coche." />
          <PrimaryButton title="Añadir lavado" onPress={add} />
        </>
      ) : (
        <>
          <PrimaryButton title="Añadir lavado" onPress={add} />
          <GlassCard style={styles.summary}>
            <SymbolView name={{ ios: 'sparkles', android: 'auto_awesome' }} size={32} tintColor={theme.tint} />
            <View style={styles.summaryText}>
              <ThemedText type="small" themeColor="textSecondary">
                Último lavado
              </ThemedText>
              <ThemedText type="subtitle">{formatDaysAgo(daysSince(last.date))}</ThemedText>
            </View>
            <ThemedText themeColor="textSecondary">
              {washes.length} {washes.length === 1 ? 'lavado' : 'lavados'}
            </ThemedText>
          </GlassCard>
          {washes.map((wash) => (
            <WashCard
              key={wash.id}
              wash={wash}
              onPress={() => router.push({ pathname: '/washes/form', params: { id: wash.id } })}
              onLongPress={() => confirmDelete(wash)}
            />
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  summaryText: {
    flex: 1,
  },
});
