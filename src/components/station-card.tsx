import { StyleSheet, View } from 'react-native';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import type { NearbyStation } from '@/lib/stations';

/** One station: brand, address, distance and the price of the chosen fuel. */
export function StationCard({ station, cheapest }: { station: NearbyStation; cheapest: boolean }) {
  const theme = useTheme();
  const { t, f } = useI18n();
  const place = [station.address, station.town].filter(Boolean).join(', ');

  return (
    <GlassCard style={styles.card}>
      <View style={styles.text}>
        <ThemedText type="smallBold" style={styles.brand} numberOfLines={1}>
          {station.brand || t('stations.title')}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
          {place}
        </ThemedText>
        {(station.distanceKm !== null || station.schedule) && (
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
            {[station.distanceKm !== null && f.distance(station.distanceKm), station.schedule].filter(Boolean).join(' · ')}
          </ThemedText>
        )}
      </View>
      <View style={styles.priceColumn}>
        <ThemedText type="subtitle" style={[styles.price, cheapest && { color: theme.tint }]}>
          {f.pricePerLiter(station.price)}
        </ThemedText>
        {cheapest && (
          <View style={[styles.badge, { backgroundColor: theme.tintSoft }]}>
            <ThemedText type="small" style={{ color: theme.tint }}>
              {t('stations.cheapestBadge')}
            </ThemedText>
          </View>
        )}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
  brand: {
    fontSize: 16,
  },
  priceColumn: {
    alignItems: 'flex-end',
    gap: Spacing.one,
  },
  price: {
    fontSize: 20,
    fontVariant: ['tabular-nums'],
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
  },
});
