import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';

export default function RefuelsScreen() {
  return (
    <Screen>
      <EmptyState
        icon="fuelpump.fill"
        title="Sin repostajes"
        message="Aquí aparecerán tus repostajes con litros, precio y kilómetros."
      />
    </Screen>
  );
}
