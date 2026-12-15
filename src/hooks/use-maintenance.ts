import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { loadMaintenanceState } from '@/db/maintenance';
import { allDues, type MaintenanceDue, type MaintenanceState } from '@/lib/maintenance';

/** Maintenance data and what is due, reloaded whenever the screen gains focus. */
export function useMaintenance() {
  const db = useSQLiteContext();
  const [data, setData] = useState<{ state: MaintenanceState; dues: MaintenanceDue[] } | null>(null);

  const reload = useCallback(() => {
    loadMaintenanceState(db).then((state) => setData({ state, dues: allDues(state) }));
  }, [db]);

  useFocusEffect(reload);

  return { state: data?.state ?? null, dues: data?.dues ?? null, reload };
}
