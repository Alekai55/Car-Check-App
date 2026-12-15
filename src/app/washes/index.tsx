import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AddAction } from '@/components/add-action';
import { EmptyState } from '@/components/empty-state';
import { GlassCard } from '@/components/glass-card';
import { PrimaryButton } from '@/components/primary-button';
import { RecordList } from '@/components/record-list';
import { RecordRow } from '@/components/record-row';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useDeleteRecord } from '@/components/use-delete-record';
import { WashCard } from '@/components/wash-card';
import { Spacing } from '@/constants/theme';
import { addWash, deleteWash, listWashes, type Wash } from '@/db/washes';
import { useCollapseOnScroll } from '@/hooks/use-collapse-on-scroll';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { groupByMonth } from '@/lib/group';
import { daysSince, timeAgo } from '@/lib/time';

export default function WashesScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { t, tm, f } = useI18n();
  const fab = useCollapseOnScroll();
  const [washes, setWashes] = useState<Wash[] | null>(null);

  const load = useCallback(() => {
    listWashes(db).then(setWashes);
  }, [db]);

  useFocusEffect(load);

  const { request: remove, snackbar } = useDeleteRecord<Wash>({
    remove: (wash) => deleteWash(db, wash.id),
    restore: ({ id: _id, ...wash }) => addWash(db, wash),
    reload: load,
    confirm: (wash) => ({
      title: t('washes.deleteTitle'),
      message: t('washes.deleteConfirm', { date: f.date(wash.date) }),
      action: t('common.delete'),
      cancel: t('common.cancel'),
    }),
    deleted: { message: t('washes.deleted'), undo: t('common.undo') },
  });

  const sections = useMemo(() => groupByMonth(washes ?? [], (w) => w.date, (w) => w.price), [washes]);

  const add = () => router.push('/washes/form');
  const last = washes?.[0];

  if (washes === null) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  return (
    <View style={styles.root}>
      {!last ? (
        <Screen>
          <EmptyState
            icon={{ ios: 'drop.fill', android: 'water_drop' }}
            title={t('washes.emptyTitle')}
            message={t('washes.emptyMessage')}
          />
          <PrimaryButton title={t('washes.add')} onPress={add} />
        </Screen>
      ) : (
        <>
          <RecordList
            onScroll={fab.onScroll}
            sections={sections}
            keyOf={(wash) => String(wash.id)}
            header={
              <GlassCard style={styles.summary}>
                <SymbolView name={{ ios: 'sparkles', android: 'auto_awesome' }} size={32} tintColor={theme.tint} />
                <View style={styles.summaryText} accessible>
                  <ThemedText type="small" themeColor="textSecondary">
                    {t('washes.last')}
                  </ThemedText>
                  <ThemedText type="subtitle">{tm(timeAgo(daysSince(last.date)))}</ThemedText>
                </View>
                <ThemedText themeColor="textSecondary">{t('washes.count', { count: washes.length })}</ThemedText>
              </GlassCard>
            }
            renderItem={(wash) => (
              <RecordRow
                href={{ pathname: '/washes/form', params: { id: wash.id } }}
                duplicateHref={{ pathname: '/washes/form', params: { copy: wash.id } }}
                onDelete={() => remove(wash)}>
                <WashCard wash={wash} />
              </RecordRow>
            )}
          />
          <AddAction label={t('washes.add')} onPress={add} expanded={fab.expanded} />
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
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  summaryText: {
    flex: 1,
  },
});
