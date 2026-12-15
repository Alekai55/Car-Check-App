import { StyleSheet } from 'react-native';

import { FormField } from '@/components/form-field';
import { GlassCard } from '@/components/glass-card';
import { OptionalDateField } from '@/components/optional-date-field';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';
import type { VehicleForm } from '@/lib/vehicle';

type Props = {
  form: VehicleForm;
  onChange: <K extends keyof VehicleForm>(field: K, value: VehicleForm[K]) => void;
  /** Called from the keyboard's last "done" key. */
  onSubmit?: () => void;
};

/** Model, plate and odometer fields, shared by the Vehicle tab and the welcome screen. */
export function VehicleFields({ form, onChange, onSubmit }: Props) {
  const { t } = useI18n();

  return (
    <GlassCard style={styles.card}>
      <FormField
        label={t('vehicle.model')}
        value={form.model}
        onChangeText={(text) => onChange('model', text)}
        placeholder={t('vehicle.modelPlaceholder')}
        autoCapitalize="words"
        returnKeyType="next"
      />
      <FormField
        label={t('vehicle.plate')}
        value={form.plate}
        onChangeText={(text) => onChange('plate', text)}
        placeholder="0000ABC"
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="next"
      />
      <FormField
        label={t('vehicle.currentKm')}
        value={form.currentKm}
        onChangeText={(text) => onChange('currentKm', text)}
        placeholder={t('vehicle.kmPlaceholder')}
        keyboardType="number-pad"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
      />
      <OptionalDateField
        label={t('vehicle.registrationDate')}
        value={form.registrationDate}
        onChange={(date) => onChange('registrationDate', date)}
      />
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 0,
    paddingVertical: Spacing.two,
  },
});
