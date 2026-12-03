import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';

export default function SettingsScreen() {
  return (
    <Screen>
      <EmptyState
        icon="car.fill"
        title="Tu coche"
        message="Pronto podrás guardar aquí la matrícula, el modelo y los kilómetros."
      />
    </Screen>
  );
}
