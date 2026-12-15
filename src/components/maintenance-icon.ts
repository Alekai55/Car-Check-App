import type { SymbolViewProps } from 'expo-symbols';

import type { MaintenanceType } from '@/lib/maintenance';

/** SF Symbol (iOS) and Material Symbol (Android) for each maintenance item. */
export const MAINTENANCE_ICONS: Record<MaintenanceType, SymbolViewProps['name']> = {
  oil: { ios: 'drop.halffull', android: 'oil_barrel' },
  tires: { ios: 'circle.circle', android: 'tire_repair' },
  tire_pressure: { ios: 'gauge.with.dots.needle.33percent', android: 'speed' },
  coolant: { ios: 'snowflake', android: 'ac_unit' },
  brake_fluid: { ios: 'exclamationmark.brakesignal', android: 'car_crash' },
  itv: { ios: 'checkmark.seal', android: 'verified' },
};
