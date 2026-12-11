import { NativeTabs } from 'expo-router/native-tabs';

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
  maintenance: {
    default: require('@/../assets/images/tabs/assignment.png'),
    selected: require('@/../assets/images/tabs/assignment-filled.png'),
  },
  settings: {
    default: require('@/../assets/images/tabs/settings.png'),
    selected: require('@/../assets/images/tabs/settings-filled.png'),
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

      <NativeTabs.Trigger name="maintenance">
        <NativeTabs.Trigger.Label>Mantenimiento</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'list.clipboard', selected: 'list.clipboard.fill' }} src={md.maintenance} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Ajustes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} src={md.settings} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
