import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { PROVINCES } from '@/lib/stations';
import { readStationPrefs, saveStationPrefs } from '@/stations/source';

/** Pick the province for fuel prices, or go back to following the location. */
export default function ProvinceScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const current = readStationPrefs().province;

  const choose = (province: string | null) => {
    saveStationPrefs({ ...readStationPrefs(), province });
    router.back();
  };

  const options = [{ id: null, name: t('stations.provinceAuto') }, ...PROVINCES];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ title: t('stations.province') }} />
      <FlatList
        data={options}
        keyExtractor={(item) => item.id ?? 'auto'}
        contentInsetAdjustmentBehavior="automatic"
        renderItem={({ item }) => {
          const selected = item.id === current;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => choose(item.id)}
              android_ripple={{ color: theme.tintSoft }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.backgroundElement }]}>
              <ThemedText style={[styles.name, item.id === null && { color: theme.tint }]}>{item.name}</ThemedText>
              {selected && <SymbolView name={{ ios: 'checkmark', android: 'check' }} size={18} tintColor={theme.tint} />}
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: theme.backgroundSelected }]} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    minHeight: 48,
  },
  name: {
    flex: 1,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: Spacing.four,
  },
});
