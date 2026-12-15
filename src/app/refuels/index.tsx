import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AddAction } from '@/components/add-action';
import { EmptyState } from '@/components/empty-state';
import { PrimaryButton } from '@/components/primary-button';
import { RecordList } from '@/components/record-list';
import { RecordRow } from '@/components/record-row';
import { RefuelCard } from '@/components/refuel-card';
import { RefuelStats } from '@/components/refuel-stats';
import { Screen } from '@/components/screen';
import { StationsLink } from '@/components/stations-link';
import { useDeleteRecord } from '@/components/use-delete-record';
import { addRefuel, deleteRefuel, listRefuels, type Refuel } from '@/db/refuels';
import { useCollapseOnScroll } from '@/hooks/use-collapse-on-scroll';
import { useI18n } from '@/i18n';
import { groupByMonth } from '@/lib/group';
import { refuelTotal } from '@/lib/refuel';

export default function RefuelsScreen() {
  const db = useSQLiteContext();
  const { t, f } = useI18n();
  const fab = useCollapseOnScroll();
  const [refuels, setRefuels] = useState<Refuel[] | null>(null);

  const load = useCallback(() => {
    listRefuels(db).then(setRefuels);
  }, [db]);

  // Reload whenever the tab gains focus (e.g. after closing the form sheet).
  useFocusEffect(load);

  const { request: remove, snackbar } = useDeleteRecord<Refuel>({
    remove: (refuel) => deleteRefuel(db, refuel.id),
    restore: ({ id: _id, ...refuel }) => addRefuel(db, refuel),
    reload: load,
    confirm: (refuel) => ({
      title: t('refuels.deleteTitle'),
      message: t('refuels.deleteConfirm', { date: f.date(refuel.date) }),
      action: t('common.delete'),
      cancel: t('common.cancel'),
    }),
    deleted: { message: t('refuels.deleted'), undo: t('common.undo') },
  });

  const sections = useMemo(
    () => groupByMonth(refuels ?? [], (r) => r.date, (r) => refuelTotal(r.liters, r.pricePerLiter)),
    [refuels],
  );

  const add = () => router.push('/refuels/form');

  if (refuels === null) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  return (
    <View style={styles.root}>
      {refuels.length === 0 ? (
        <Screen>
          <EmptyState
            icon={{ ios: 'fuelpump.fill', android: 'local_gas_station' }}
            title={t('refuels.emptyTitle')}
            message={t('refuels.emptyMessage')}
          />
          <PrimaryButton title={t('refuels.add')} onPress={add} />
          <StationsLink />
        </Screen>
      ) : (
        <>
          <RecordList
            onScroll={fab.onScroll}
            sections={sections}
            keyOf={(refuel) => String(refuel.id)}
            header={
              <>
                <StationsLink />
                <RefuelStats refuels={refuels} />
              </>
            }
            renderItem={(refuel) => (
              <RecordRow
                href={{ pathname: '/refuels/form', params: { id: refuel.id } }}
                duplicateHref={{ pathname: '/refuels/form', params: { copy: refuel.id } }}
                onDelete={() => remove(refuel)}>
                <RefuelCard refuel={refuel} />
              </RecordRow>
            )}
          />
          <AddAction label={t('refuels.add')} onPress={add} expanded={fab.expanded} />
        </>
      )}
      {snackbar}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
