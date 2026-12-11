import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';

/** Placeholder until maintenance records (oil, tyres) exist. */
export default function MaintenanceScreen() {
  return (
    <Screen>
      <EmptyState
        icon={{ ios: 'wrench.and.screwdriver.fill', android: 'build' }}
        title="En mantenimiento"
        message="Pronto podrás apuntar aquí cambios de aceite, neumáticos y revisiones."
      />
    </Screen>
  );
}
