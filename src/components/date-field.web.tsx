import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/i18n';
import { toIsoDate } from '@/lib/format';

type Props = {
  label?: string;
  value: Date;
  onChange: (date: Date) => void;
  allowFuture?: boolean;
};

/**
 * Web placeholder: the app is not used on the web, but the native build also renders the
 * routes for the web once, and the SwiftUI/Compose pickers cannot load there.
 */
export function DateField({ label, value }: Props) {
  const { f } = useI18n();
  return <ThemedText>{[label, f.date(toIsoDate(value))].filter(Boolean).join(': ')}</ThemedText>;
}
