import { DatePickerDialog, Host } from '@expo/ui/jetpack-compose';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, toIsoDate } from '@/lib/format';

type Props = { label?: string; value: Date; onChange: (date: Date) => void };

/**
 * Android version of the date row: tapping the date opens the Material 3 date dialog
 * (Jetpack Compose, `@expo/ui`). Same API as `date-field.tsx` (SwiftUI, iOS).
 */
export function DateField({ label = 'Fecha', value, onChange }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  // Material 3 works with UTC days; the app works with local calendar days.
  const initialDate = new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate())).toISOString();

  return (
    <View style={[styles.row, { borderBottomColor: theme.backgroundSelected }]}>
      <ThemedText>{label}</ThemedText>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatDate(toIsoDate(value))}`}
        android_ripple={{ color: theme.tintSoft }}
        style={[styles.value, { backgroundColor: theme.backgroundSelected }]}>
        <ThemedText style={{ color: theme.tint }}>{formatDate(toIsoDate(value))}</ThemedText>
      </Pressable>
      {open && (
        <Host>
          <DatePickerDialog
            initialDate={initialDate}
            selectableDates={{ end: new Date() }}
            color={theme.tint}
            confirmButtonLabel="Aceptar"
            dismissButtonLabel="Cancelar"
            onDateSelected={(utcDay) => {
              setOpen(false);
              onChange(new Date(utcDay.getUTCFullYear(), utcDay.getUTCMonth(), utcDay.getUTCDate()));
            }}
            onDismissRequest={() => setOpen(false)}
          />
        </Host>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  value: {
    borderRadius: 8,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    overflow: 'hidden',
  },
});
