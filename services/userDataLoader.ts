import { User, HistoryEntry, WeightEntry, Badge } from '../types';
import { HABITS } from '../constants';
import { supabaseService } from './supabaseService';

export async function loadUserData(authUserId: string) {
  const profile = await supabaseService.getUserProfile(authUserId);

  if (!profile) {
    return null;
  }

  const mappedUser: User = {
    id: profile.id,
    name: profile.name,
    avatarSeed: profile.avatar_seed || 'adventurer',
    avatarBg: profile.avatar_bg || 'bg-gray-100',
    currentWeight: profile.current_weight || 0,
    goalWeight: profile.goal_weight || 0,
    activityLevel: profile.activity_level || 'sedentary',
    activeHabits: profile.active_habits || HABITS.map(h => h.id),
    customHabitNames: profile.custom_habit_names || {},
    theme: profile.theme || 'orange',
    xp: profile.xp || 0,
    level: profile.level || 1,
    streak: profile.streak || 0,
    lastStreak: profile.last_streak || 0,
    lastLogin: profile.last_login || '',
    inventory: { streakFreeze: profile.streak_freeze_count || 0 },
    integrations: profile.integrations || { googleFit: false, appleHealth: false },
    challenge: { id: 'warrior-week-1', current: 0, target: 35, claimed: false },
    completedOnboarding: true,
    joinedDate: profile.joined_date,
    notifications: profile.settings || {
      morning: true,
      morningTime: '09:00',
      noon: true,
      noonTime: '12:30',
      evening: true,
      eveningTime: '21:00',
      weighIn: true,
      darkMode: false,
      soundEnabled: true,
      hapticsEnabled: true,
      reduceMotion: false
    },
    referralCode: profile.referral_code || undefined,
    referredBy: profile.referred_by || undefined
  };

  const [logsData, weightsData, badgesData] = await Promise.all([
    supabaseService.getDailyLogs(authUserId),
    supabaseService.getWeightEntries(authUserId),
    supabaseService.getUserBadges(authUserId),
  ]);

  const history: HistoryEntry[] = logsData.map(log => ({
    date: log.date,
    completedHabits: log.completed_habits || [],
    note: log.note,
  }));

  const weightHistory: WeightEntry[] = weightsData.map((entry, index) => ({
    id: entry.id,
    date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
    weight: entry.weight,
    diff: entry.diff || 0,
  }));

  return {
    user: mappedUser,
    history,
    weightHistory,
    badges: badgesData
  };
}

export async function processLoginBonus(authUserId: string, profile: any) {
  const todayStr = new Date().toLocaleDateString('en-CA');
  const logsData = await supabaseService.getDailyLogs(authUserId);
  const activeCount = (profile.active_habits || HABITS.map(h => h.id)).length;

  const isNewLogin = profile.last_login !== todayStr && profile.last_login !== '';

  if (!isNewLogin) {
    return { newStreak: profile.streak, shouldShowLoginBonus: false, shouldShowLevelUp: false };
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toLocaleDateString('en-CA');

  const yesterdayLog = logsData.find(log => log.date === yesterdayStr);
  const yesterdayCompleted = yesterdayLog?.completed_habits?.length || 0;
  const yesterdayThreshold = Math.ceil(activeCount * 0.7);
  const yesterdayGoalMet = yesterdayCompleted >= yesterdayThreshold;

  let newStreak = profile.streak;
  let showStreakNotification = false;
  let shouldShowStreakFrozen = false;

  if (yesterdayGoalMet) {
    newStreak = profile.streak + 1;
    showStreakNotification = true;
    await supabaseService.updateStreak(authUserId, newStreak);
  } else if (profile.streak > 0) {
    if (profile.streak_freeze_count > 0) {
      await supabaseService.updateUserProfile(authUserId, {
        streak_freeze_count: profile.streak_freeze_count - 1
      });
      shouldShowStreakFrozen = true;
    } else {
      await supabaseService.updateUserProfile(authUserId, {
        last_streak: profile.streak,
        streak: 0
      });
      newStreak = 0;
    }
  }

  const result = await supabaseService.addXP(authUserId, 20);
  await supabaseService.updateUserProfile(authUserId, { last_login: todayStr });

  return {
    newStreak,
    xp: result.newXp,
    level: result.newLevel,
    shouldShowLoginBonus: true,
    shouldShowLevelUp: result.leveledUp,
    shouldShowStreakToast: showStreakNotification && newStreak > 1,
    shouldShowStreakFrozen
  };
}
