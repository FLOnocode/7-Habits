import { supabase } from '../lib/supabase';
import { User, HistoryEntry, WeightEntry, Badge } from '../types';
import { BADGES } from '../constants';

export const supabaseService = {
  async getUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async createUserProfile(userId: string, email: string, name: string) {
    const { data, error } = await supabase
      .from('users')
      .insert({
        id: userId,
        email,
        name,
        avatar_seed: Math.random().toString(36).substring(7),
        avatar_bg: 'bg-gray-100',
        theme: 'orange',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateUserProfile(userId: string, updates: Partial<any>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getDailyLogs(userId: string, startDate?: string, endDate?: string) {
    let query = supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (startDate) query = query.gte('date', startDate);
    if (endDate) query = query.lte('date', endDate);

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async upsertDailyLog(userId: string, date: string, completedHabits: string[], note?: string) {
    const { data, error } = await supabase
      .from('daily_logs')
      .upsert({
        user_id: userId,
        date,
        completed_habits: completedHabits,
        note,
      }, {
        onConflict: 'user_id,date'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getWeightEntries(userId: string) {
    const { data, error } = await supabase
      .from('weight_entries')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async addWeightEntry(userId: string, date: string, weight: number) {
    const entries = await this.getWeightEntries(userId);
    const lastWeight = entries.length > 0 ? entries[entries.length - 1].weight : weight;
    const diff = Number((weight - lastWeight).toFixed(1));

    const { data, error } = await supabase
      .from('weight_entries')
      .insert({
        user_id: userId,
        date,
        weight,
        diff,
      })
      .select()
      .single();

    if (error) throw error;

    await supabase
      .from('users')
      .update({ current_weight: weight })
      .eq('id', userId);

    return data;
  },

  async deleteWeightEntry(userId: string, id: number) {
    const { error } = await supabase
      .from('weight_entries')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;

    const entries = await this.getWeightEntries(userId);
    if (entries.length > 0) {
      const lastEntry = entries[entries.length - 1];
      await supabase
        .from('users')
        .update({ current_weight: lastEntry.weight })
        .eq('id', userId);
    }
  },

  async getUserBadges(userId: string) {
    const { data, error } = await supabase
      .from('user_badges')
      .select('badge_id, unlocked_at')
      .eq('user_id', userId);

    if (error) throw error;

    const unlockedIds = new Set((data || []).map(b => b.badge_id));
    return BADGES.map(badge => ({
      ...badge,
      unlocked: unlockedIds.has(badge.id),
    }));
  },

  async unlockBadge(userId: string, badgeId: string) {
    const { error } = await supabase
      .from('user_badges')
      .insert({
        user_id: userId,
        badge_id: badgeId,
      });

    if (error && error.code !== '23505') throw error;
  },

  async lockBadge(userId: string, badgeId: string) {
    const { error } = await supabase
      .from('user_badges')
      .delete()
      .eq('user_id', userId)
      .eq('badge_id', badgeId);

    if (error) throw error;
  },

  async syncBadges(userId: string, badges: Badge[]) {
    const currentBadges = await this.getUserBadges(userId);

    for (const badge of badges) {
      const wasUnlocked = currentBadges.find(b => b.id === badge.id)?.unlocked || false;

      if (badge.unlocked && !wasUnlocked) {
        await this.unlockBadge(userId, badge.id);
      } else if (!badge.unlocked && wasUnlocked) {
        await this.lockBadge(userId, badge.id);
      }
    }
  },

  async getFriends(userId: string) {
    const { data, error } = await supabase
      .from('friendships')
      .select(`
        *,
        user1:users!friendships_user_id_1_fkey(id, name, avatar_seed, xp),
        user2:users!friendships_user_id_2_fkey(id, name, avatar_seed, xp)
      `)
      .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`)
      .eq('status', 'accepted');

    if (error) throw error;

    return (data || []).map((friendship: any) => {
      const friend = friendship.user_id_1 === userId ? friendship.user2 : friendship.user1;
      return {
        id: friend.id,
        name: friend.name,
        avatarSeed: friend.avatar_seed,
        xp: friend.xp,
      };
    });
  },

  async getLeaderboard(userId: string, limit: number = 10) {
    const friends = await this.getFriends(userId);
    const friendIds = friends.map(f => f.id);

    const { data: currentUser } = await supabase
      .from('users')
      .select('id, name, avatar_seed, xp')
      .eq('id', userId)
      .single();

    const { data: topUsers, error } = await supabase
      .from('users')
      .select('id, name, avatar_seed, xp')
      .in('id', [...friendIds, userId])
      .order('xp', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return topUsers || [];
  },

  async addXP(userId: string, amount: number) {
    const { data: user } = await supabase
      .from('users')
      .select('xp, level')
      .eq('id', userId)
      .single();

    if (!user) throw new Error('User not found');

    const newXp = user.xp + amount;
    const newLevel = Math.floor(newXp / 100) + 1;

    const { data, error } = await supabase
      .from('users')
      .update({
        xp: newXp,
        level: newLevel,
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return {
      newXp,
      newLevel,
      leveledUp: newLevel > user.level,
    };
  },

  async updateStreak(userId: string, streak: number, lastStreak?: number) {
    const updates: any = { streak };
    if (lastStreak !== undefined) {
      updates.last_streak = lastStreak;
    }

    const { error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId);

    if (error) throw error;
  },

  async buyItem(userId: string, cost: number, itemType: 'freeze' | 'restore') {
    const { data: user } = await supabase
      .from('users')
      .select('xp, streak_freeze_count, last_streak, streak')
      .eq('id', userId)
      .single();

    if (!user) throw new Error('User not found');
    if (user.xp < cost) throw new Error('Insufficient XP');

    const updates: any = { xp: user.xp - cost };

    if (itemType === 'freeze') {
      updates.streak_freeze_count = user.streak_freeze_count + 1;
    } else if (itemType === 'restore') {
      updates.streak = user.last_streak || 0;
      updates.last_streak = 0;
    }

    const { error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId);

    if (error) throw error;

    return updates;
  },

  async checkReferralCodeAvailability(code: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('users')
      .select('referral_code')
      .eq('referral_code', code)
      .maybeSingle();

    if (error) throw error;
    return data === null;
  },

  validateReferralCode(code: string): { valid: boolean; error?: string } {
    if (!code || code.trim().length === 0) {
      return { valid: false, error: 'Code cannot be empty' };
    }

    if (code.length < 3) {
      return { valid: false, error: 'Code must be at least 3 characters' };
    }

    if (code.length > 20) {
      return { valid: false, error: 'Code must be 20 characters or less' };
    }

    if (!/^[a-zA-Z0-9]+$/.test(code)) {
      return { valid: false, error: 'Code can only contain letters and numbers' };
    }

    return { valid: true };
  },

  async updateReferralCode(userId: string, code: string): Promise<{ success: boolean; error?: string }> {
    const validation = this.validateReferralCode(code);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const isAvailable = await this.checkReferralCodeAvailability(code);
    if (!isAvailable) {
      return { success: false, error: 'This code is already taken' };
    }

    const { error } = await supabase
      .from('users')
      .update({ referral_code: code.toLowerCase() })
      .eq('id', userId);

    if (error) {
      return { success: false, error: 'Failed to update referral code' };
    }

    return { success: true };
  },

  async getUserByReferralCode(code: string) {
    const { data, error } = await supabase
      .from('users')
      .select('id, name')
      .eq('referral_code', code.toLowerCase())
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async resetUserData(userId: string) {
    const { error: logsError } = await supabase
      .from('daily_logs')
      .delete()
      .eq('user_id', userId);

    if (logsError) throw logsError;

    const { error: weightsError } = await supabase
      .from('weight_entries')
      .delete()
      .eq('user_id', userId);

    if (weightsError) throw weightsError;

    const { error: badgesError } = await supabase
      .from('user_badges')
      .delete()
      .eq('user_id', userId);

    if (badgesError) throw badgesError;

    const { error } = await supabase
      .from('users')
      .update({
        xp: 0,
        level: 1,
        streak: 0,
        last_streak: 0,
        streak_freeze_count: 0,
        current_weight: null,
        goal_weight: null,
        activity_level: null,
        last_login: '',
      })
      .eq('id', userId);

    if (error) throw error;
  },

  async uploadAvatarImage(userId: string, file: File): Promise<{ success: boolean; url?: string; error?: string }> {
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validImageTypes.includes(file.type)) {
      return { success: false, error: 'Invalid image format. Please use JPEG, PNG, GIF, or WebP' };
    }

    const maxSizeMB = 5;
    if (file.size > maxSizeMB * 1024 * 1024) {
      return { success: false, error: `Image must be smaller than ${maxSizeMB}MB` };
    }

    try {
      const timestamp = Date.now();
      const extension = file.type.split('/')[1];
      const filePath = `${userId}/${timestamp}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        return { success: false, error: 'Failed to upload image' };
      }

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      if (!data.publicUrl) {
        return { success: false, error: 'Failed to generate image URL' };
      }

      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: data.publicUrl })
        .eq('id', userId);

      if (updateError) {
        return { success: false, error: 'Failed to update profile' };
      }

      return { success: true, url: data.publicUrl };
    } catch (error) {
      return { success: false, error: 'An error occurred during upload' };
    }
  },

  async removeAvatarImage(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('users')
        .update({ avatar_url: null })
        .eq('id', userId);

      if (error) {
        return { success: false, error: 'Failed to remove avatar' };
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'An error occurred' };
    }
  },

  async updatePreferredLanguage(userId: string, language: 'en' | 'fr') {
    const { error } = await supabase
      .from('users')
      .update({ preferred_language: language })
      .eq('id', userId);

    if (error) throw error;
  },
};
