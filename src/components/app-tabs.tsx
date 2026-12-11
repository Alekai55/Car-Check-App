import { NativeTabs } from 'expo-router/native-tabs';
import { Platform } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

/**
 * SF Symbols on iOS. On Android, Material Symbols as PNGs (`assets/images/tabs`): outlined
 * by default and filled when selected, as Material 3 asks. The bundled symbol font has no
 * filled variants, hence the images.
 */
const md = {
  refuels: {
    default: require('@/../assets/images/tabs/local-gas-station.png'),
    selected: require('@/../assets/images/tabs/local-gas-station-filled.png'),
  },
  washes: {
    default: require('@/../assets/images/tabs/water-drop.png'),
    selected: require('@/../assets/images/tabs/water-drop-filled.png'),
  },
  vehicle: {
    default: require('@/../assets/images/tabs/directions-car.png'),
    selected: require('@/../assets/images/tabs/directions-car-filled.png'),
  },
};

export default function AppTabs() {
  const theme = useTheme();

  return (
    <NativeTabs tintColor={theme.tint} minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="refuels">
        <NativeTabs.Trigger.Label>Repostajes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'fuelpump', selected: 'fuelpump.fill' }} src={md.refuels} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="washes">
        <NativeTabs.Trigger.Label>Lavados</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'drop', selected: 'drop.fill' }} src={md.washes} />
      </NativeTabs.Trigger>

      {/* iOS only for now: trying a fourth tab. */}
      <NativeTabs.Trigger name="maintenance" hidden={Platform.OS !== 'ios'}>
        <NativeTabs.Trigger.Label>Mantenimiento</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'list.clipboard', selected: 'list.clipboard.fill' }} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Ajustes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} src={md.vehicle} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
