import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';

export default function WashesScreen() {
  return (
    <Screen>
      <EmptyState
        icon="drop.fill"
        title="Sin lavados"
        message="Aquí aparecerán los días que lavas el coche."
      />
    </Screen>
  );
}
