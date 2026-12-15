import { ThemedText } from '@/components/themed-text';

type Props<T extends string> = {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
  last?: boolean;
};

/** Web placeholder (see `date-field.web.tsx`): shows the current choice. */
export function SegmentedField<T extends string>({ label, value, options }: Props<T>) {
  return (
    <ThemedText>
      {label}: {options[value]}
    </ThemedText>
  );
}
