import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/hooks/use-theme';

/** SF Symbols on iOS, Material Symbols (`md`) on Android. */
export default function AppTabs() {
  const theme = useTheme();

  return (
    <NativeTabs tintColor={theme.tint} minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="refuels">
        <NativeTabs.Trigger.Label>Repostajes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon 
          sf={{ default: 'fuelpump', selected: 'fuelpump.fill' }}
          md="local_gas_station"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="washes">
        <NativeTabs.Trigger.Label>Lavados</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'drop', selected: 'drop.fill' }} md="water_drop" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Ajustes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon 
          sf={{ default: 'gearshape', selected: 'gearshape.fill' }}
          md="settings"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
