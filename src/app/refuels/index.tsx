import { router, Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { headerButtons } from '@/components/header-items';
import { PrimaryButton } from '@/components/primary-button';
import { RefuelCard } from '@/components/refuel-card';
import { RefuelStats } from '@/components/refuel-stats';
import { Screen } from '@/components/screen';
import { deleteRefuel, listRefuels, type Refuel } from '@/db/refuels';
import { formatDate } from '@/lib/format';

export default function RefuelsScreen() {
  const db = useSQLiteContext();
  const [refuels, setRefuels] = useState<Refuel[] | null>(null);

  const load = useCallback(() => {
    listRefuels(db).then(setRefuels);
  }, [db]);

  // Reload whenever the tab gains focus (e.g. after closing the "new" sheet).
  useFocusEffect(load);

  const confirmDelete = (refuel: Refuel) => {
    Alert.alert('Eliminar repostaje', `¿Eliminar el repostaje del ${formatDate(refuel.date)}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => deleteRefuel(db, refuel.id).then(load),
      },
    ]);
  };

  const add = () => router.push('/refuels/form');

  return (
    <Screen>
      <Stack.Screen
        options={{
          ...headerButtons({ right: [{ label: 'Añadir repostaje', icon: { ios: 'plus', android: 'add' }, onPress: add }] }),
        }}
      />
      {refuels === null ? (
        <ActivityIndicator />
      ) : refuels.length === 0 ? (
        <>
          <EmptyState
            icon={{ ios: 'fuelpump.fill', android: 'local_gas_station' }}
            title="Sin repostajes"
            message="Apunta el primero: fecha, litros, precio y kilómetros."
          />
          <PrimaryButton title="Añadir repostaje" onPress={add} />
        </>
      ) : (
        <>
          <PrimaryButton title="Añadir repostaje" onPress={add} />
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
