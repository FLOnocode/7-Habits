import { useCallback } from 'react';
import { supabaseService } from '../services/supabaseService';
import { HABITS } from '../constants';

export const useHabits = (
  authUserId: string | undefined,
  onDataUpdate: () => Promise<void>
) => {
  const toggleHabit = useCallback(
    async (habitId: string, completedHabits: string[], activeHabits: string[]) => {
      if (!authUserId) return;

      const exists = completedHabits.includes(habitId);
      const newHabits = exists
        ? completedHabits.filter(h => h !== habitId)
        : [...completedHabits, habitId];

      const todayStr = new Date().toLocaleDateString('en-CA');
      await supabaseService.upsertDailyLog(authUserId, todayStr, newHabits);

      if (exists) {
        await supabaseService.addXP(authUserId, -10);
      } else {
        await supabaseService.addXP(authUserId, 10);
      }

      await onDataUpdate();
    },
    [authUserId, onDataUpdate]
  );

  const renameHabit = useCallback(
    async (habitId: string, name: string, customHabitNames: Record<string, string>) => {
      if (!authUserId) return;

      const newCustomNames = { ...customHabitNames, [habitId]: name };
      await supabaseService.updateUserProfile(authUserId, {
        custom_habit_names: newCustomNames
      });
    },
    [authUserId]
  );

  const updateActiveHabits = useCallback(
    async (activeHabits: string[]) => {
      if (!authUserId) return;

      await supabaseService.updateUserProfile(authUserId, {
        active_habits: activeHabits
      });
    },
    [authUserId]
  );

  return { toggleHabit, renameHabit, updateActiveHabits };
};
