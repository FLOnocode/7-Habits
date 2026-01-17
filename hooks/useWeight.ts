import { useCallback } from 'react';
import { supabaseService } from '../services/supabaseService';

export const useWeight = (
  authUserId: string | undefined,
  onDataUpdate: () => Promise<void>
) => {
  const addWeight = useCallback(
    async (weight: number) => {
      if (!authUserId) return;

      const todayStr = new Date().toLocaleDateString('en-CA');
      await supabaseService.addWeightEntry(authUserId, todayStr, weight);
      await onDataUpdate();
    },
    [authUserId, onDataUpdate]
  );

  const deleteWeight = useCallback(
    async (id: number) => {
      if (!authUserId) return;

      await supabaseService.deleteWeightEntry(authUserId, id);
      await onDataUpdate();
    },
    [authUserId, onDataUpdate]
  );

  return { addWeight, deleteWeight };
};
