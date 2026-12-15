import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { GlassCard } from '@/components/glass-card';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { WashCard } from '@/components/wash-card';
import { Spacing } from '@/constants/theme';
import { deleteWash, listWashes, type Wash } from '@/db/washes';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { daysSince, timeAgo } from '@/lib/wash';

export default function WashesScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { t, tm, f } = useI18n();
  const [washes, setWashes] = useState<Wash[] | null>(null);

  const load = useCallback(() => {
    listWashes(db).then(setWashes);
  }, [db]);

  useFocusEffect(load);

  const confirmDelete = (wash: Wash) => {
    Alert.alert(t('washes.deleteTitle'), t('washes.deleteConfirm', { date: f.date(wash.date) }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => deleteWash(db, wash.id).then(load) },
    ]);
  };

  const last = washes?.[0];

  const add = () => router.push('/washes/form');

  return (
    <Screen>
      {washes === null ? (
        <ActivityIndicator />
      ) : !last ? (
        <>
          <EmptyState icon={{ ios: 'drop.fill', android: 'water_drop' }} title={t('washes.emptyTitle')} message={t('washes.emptyMessage')} />
          <PrimaryButton title={t('washes.add')} onPress={add} />
        </>
      ) : (
        <>
          <PrimaryButton title={t('washes.add')} onPress={add} />
          <GlassCard style={styles.summary}>
            <SymbolView name={{ ios: 'sparkles', android: 'auto_awesome' }} size={32} tintColor={theme.tint} />
            <View style={styles.summaryText}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('washes.last')}
              </ThemedText>
              <ThemedText type="subtitle">{tm(timeAgo(daysSince(last.date)))}</ThemedText>
            </View>
            <ThemedText themeColor="textSecondary">
              {t('washes.count', { count: washes.length })}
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
