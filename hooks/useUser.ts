import { useCallback } from 'react';
import { User, NotificationSettings, Integrations, ThemeOption } from '../types';
import { supabaseService } from '../services/supabaseService';

export const useUser = (authUserId: string | undefined) => {
  const updateUser = useCallback(
    async (updates: Partial<User>) => {
      if (!authUserId) return;

      const dbUpdates: any = {};
      if (updates.name) dbUpdates.name = updates.name;
      if (updates.avatarSeed) dbUpdates.avatar_seed = updates.avatarSeed;
      if (updates.avatarBg) dbUpdates.avatar_bg = updates.avatarBg;
      if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl;
      if (updates.currentWeight !== undefined) dbUpdates.current_weight = updates.currentWeight;
      if (updates.goalWeight !== undefined) dbUpdates.goal_weight = updates.goalWeight;
      if (updates.activityLevel) dbUpdates.activity_level = updates.activityLevel;
      if (updates.theme) dbUpdates.theme = updates.theme;
      if (updates.referralCode !== undefined) dbUpdates.referral_code = updates.referralCode;

      await supabaseService.updateUserProfile(authUserId, dbUpdates);
    },
    [authUserId]
  );

  const updateSettings = useCallback(
    async (settings: NotificationSettings) => {
      if (!authUserId) return;

      await supabaseService.updateUserProfile(authUserId, { settings });
    },
    [authUserId]
  );

  const updateIntegrations = useCallback(
    async (integrations: Integrations) => {
      if (!authUserId) return;

      await supabaseService.updateUserProfile(authUserId, { integrations });
    },
    [authUserId]
  );

  const updateTheme = useCallback(
    async (theme: ThemeOption) => {
      if (!authUserId) return;

      await supabaseService.updateUserProfile(authUserId, { theme });
    },
    [authUserId]
  );

  return { updateUser, updateSettings, updateIntegrations, updateTheme };
};
