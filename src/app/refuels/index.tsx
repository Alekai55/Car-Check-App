import { router, Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { HeaderButton } from '@/components/header-button';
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

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton icon="plus" accessibilityLabel="Añadir repostaje" onPress={() => router.push('/refuels/form')} />
          ),
        }}
      />
      {refuels === null ? (
        <ActivityIndicator />
      ) : refuels.length === 0 ? (
        <EmptyState
          icon="fuelpump.fill"
          title="Sin repostajes"
          message="Pulsa + para apuntar el primero: fecha, litros, precio y kilómetros."
        />
      ) : (
        <>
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
