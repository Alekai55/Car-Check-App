import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { PrimaryButton } from '@/components/primary-button';
import { RefuelCard } from '@/components/refuel-card';
import { RefuelStats } from '@/components/refuel-stats';
import { Screen } from '@/components/screen';
import { deleteRefuel, listRefuels, type Refuel } from '@/db/refuels';
import { useI18n } from '@/i18n';

export default function RefuelsScreen() {
  const db = useSQLiteContext();
  const { t, f } = useI18n();
  const [refuels, setRefuels] = useState<Refuel[] | null>(null);

  const load = useCallback(() => {
    listRefuels(db).then(setRefuels);
  }, [db]);

  // Reload whenever the tab gains focus (e.g. after closing the "new" sheet).
  useFocusEffect(load);

  const confirmDelete = (refuel: Refuel) => {
    Alert.alert(t('refuels.deleteTitle'), t('refuels.deleteConfirm', { date: f.date(refuel.date) }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => deleteRefuel(db, refuel.id).then(load),
      },
    ]);
  };

  const add = () => router.push('/refuels/form');

  return (
    <Screen>
      {refuels === null ? (
        <ActivityIndicator />
      ) : refuels.length === 0 ? (
        <>
          <EmptyState
            icon={{ ios: 'fuelpump.fill', android: 'local_gas_station' }}
            title={t('refuels.emptyTitle')}
            message={t('refuels.emptyMessage')}
          />
          <PrimaryButton title={t('refuels.add')} onPress={add} />
        </>
      ) : (
        <>
          <PrimaryButton title={t('refuels.add')} onPress={add} />
          <RefuelStats refuels={refuels} />
          {refuels.map((refuel) => (
            <RefuelCard
              key={refuel.id}
              refuel={refuel}
              onPress={() => router.push({ pathname: '/refuels/form', params: { id: refuel.id } })}
              onLongPress={() => confirmDelete(refuel)}
            />
          ))}
        </>
      )}
    </Screen>
  );
}
