import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  const theme = useTheme();

  return (
    <NativeTabs tintColor={theme.tint} minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="refuels">
        <NativeTabs.Trigger.Label>Repostajes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'fuelpump', selected: 'fuelpump.fill' }} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="washes">
        <NativeTabs.Trigger.Label>Lavados</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'drop', selected: 'drop.fill' }} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Ajustes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
