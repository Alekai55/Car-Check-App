import { router, Stack } from 'expo-router';
import { ActivityIndicator, Linking, Platform, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SegmentedField } from '@/components/segmented-field';
import { StationCard } from '@/components/station-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useStations } from '@/hooks/use-stations';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { FUELS, mapsUrl, priceRange, provinceName, type Fuel, type StationSort } from '@/lib/stations';

/**
 * Fuel prices around the user, from the Ministry's open data. Tapping a station opens
 * directions in the maps app.
 */
export default function StationsScreen() {
  const theme = useTheme();
  const { t, f } = useI18n();
  const { status, prefs, setPrefs, location, allowLocation, hasOrigin, refresh, refreshing, provinces } = useStations();

  const fuelOptions = Object.fromEntries(FUELS.map((fuel) => [fuel, t(`stations.fuel.${fuel}` as TranslationKey)])) as Record<
    Fuel,
    string
  >;
  const sortOptions: Record<StationSort, string> = { cheapest: t('stations.cheapest'), nearest: t('stations.nearest') };
  const provinceLabel = prefs.province
    ? provinceName(prefs.province)
    : provinces
      ? `${t('stations.provinceAuto')} (${provinces.map(provinceName).join(', ')})`
      : '—';

  const range = status.kind === 'ready' ? priceRange(status.stations) : null;

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.tint} />}>
      <Stack.Screen options={{ title: t('stations.title') }} />

      <GlassCard style={styles.controls}>
        <SegmentedField
          label={`${t('stations.fuel')} · ${t(`stations.fuelName.${prefs.fuel}` as TranslationKey)}`}
          value={prefs.fuel}
          options={fuelOptions}
          onChange={(fuel) => setPrefs({ fuel })}
          last={!hasOrigin}
        />
        {hasOrigin && (
          <SegmentedField
            label={t('stations.order')}
            value={prefs.sort}
            options={sortOptions}
            onChange={(sort) => setPrefs({ sort })}
            last
          />
        )}
      </GlassCard>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('stations.province')}: ${provinceLabel}`}
        onPress={() => router.push('/refuels/province')}
        style={({ pressed }) => [styles.provinceRow, pressed && { opacity: 0.6 }]}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.provinceText}>
          {t('stations.province')}: {provinceLabel}
        </ThemedText>
        <ThemedText type="smallBold" style={{ color: theme.tint }}>
          {t('stations.change')}
        </ThemedText>
      </Pressable>

      {location !== 'granted' && location !== 'checking' && (
        <GlassCard style={styles.notice}>
          <ThemedText themeColor="textSecondary">
            {t(location === 'denied' ? 'stations.locationDenied' : 'stations.locationWhy')}
          </ThemedText>
          {location === 'undetermined' && <PrimaryButton title={t('stations.allowLocation')} onPress={allowLocation} />}
          {location === 'denied' && (
            <PrimaryButton title={t('stations.allowLocation')} variant="secondary" onPress={() => Linking.openSettings()} />
          )}
        </GlassCard>
      )}

      {status.kind === 'loading' && (
        <View style={styles.loading}>
          <ActivityIndicator color={theme.tint} />
          <ThemedText type="small" themeColor="textSecondary">
            {t('stations.loading')}
          </ThemedText>
        </View>
      )}

      {status.kind === 'needsPlace' && (
        <GlassCard style={styles.notice}>
          <ThemedText themeColor="textSecondary">{t('stations.needsPlace')}</ThemedText>
          <PrimaryButton title={t('stations.chooseProvince')} variant="secondary" onPress={() => router.push('/refuels/province')} />
        </GlassCard>
      )}

      {status.kind === 'error' && (
        <GlassCard style={styles.notice}>
          <ThemedText themeColor="textSecondary">{t('stations.error')}</ThemedText>
          <PrimaryButton title={t('stations.retry')} onPress={refresh} />
        </GlassCard>
      )}

      {status.kind === 'ready' && status.stations.length === 0 && (
        <ThemedText themeColor="textSecondary" style={styles.footer}>
          {t('stations.empty')}
        </ThemedText>
      )}

      {status.kind === 'ready' &&
        status.stations.map((station) => (
          <Pressable
            key={station.id}
            accessibilityRole="link"
            accessibilityHint={t('stations.openHint')}
            onPress={() => Linking.openURL(mapsUrl(station, Platform.OS))}
            android_ripple={{ color: theme.tintSoft, foreground: true }}
            style={({ pressed }) => [styles.row, pressed && Platform.OS === 'ios' && { opacity: 0.7 }]}>
            <StationCard station={station} cheapest={range !== null && range.min < range.max && station.price === range.min} />
          </Pressable>
        ))}

      {status.kind === 'ready' && (
        <ThemedText type="small" themeColor="textSecondary" style={styles.footer}>
          {t('stations.source', { date: f.dateTime(status.updatedAt) })}
        </ThemedText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  controls: {
    gap: 0,
    paddingVertical: Spacing.two,
  },
  provinceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  provinceText: {
    flex: 1,
  },
  notice: {
    gap: Spacing.three,
  },
  loading: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.five,
  },
  row: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  footer: {
    textAlign: 'center',
    marginHorizontal: Spacing.three,
  },
});
