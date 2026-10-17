import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useLanguage } from './contexts/LanguageContext';
import { Auth } from './components/Auth';
import Onboarding from './components/Onboarding';
import HabitTracker from './components/HabitTracker';
import WeightChart from './components/WeightChart';
import Leaderboard from './components/Leaderboard';
import Statistics from './components/Statistics';
import Profile from './components/Profile';
import Settings from './components/Settings';
import Confetti from './components/Confetti';
import CelebrationScreen from './components/CelebrationScreen';
import DailyEngagementScreen from './components/DailyEngagementScreen';
import { IconWrapper } from './components/IconWrapper';
import { User, View, HistoryEntry, WeightEntry, Badge, NotificationSettings, Integrations, BeforeInstallPromptEvent, ThemeOption, LanguageCode } from './types';
import { Calendar, Users, User as UserIcon, BarChart2, Trophy, Share2, WifiOff, HeartCrack, ShieldCheck } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWeightScale } from '@fortawesome/free-solid-svg-icons';

const WeightScaleIcon = ({ size = 24, className = '', ...props }: any) => (
  <FontAwesomeIcon icon={faWeightScale} className={className} style={{ fontSize: size }} {...props} />
);
import { HABITS, THEMES } from './constants';
import { supabaseService } from './services/supabaseService';
import { supabase } from './lib/supabase';
import { calculateBadges } from './utils/badgeUtils';
import { sendAppEmail } from './services/emailService';

const MainApp: React.FC = () => {
  const { user: authUser } = useAuth();
  const { setLanguage } = useLanguage();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [loading, setLoading] = useState(true);
  const [referralCode, setReferralCode] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [completedHabits, setCompletedHabits] = useState<string[]>([]);
  const [streakProtected, setStreakProtected] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [lastCompletedHabit, setLastCompletedHabit] = useState<string | null>(null);

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState<Badge | null>(null);
  const [showStreakToast, setShowStreakToast] = useState(false);
  const [showShopToast, setShowShopToast] = useState(false);
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [showStreakLostModal, setShowStreakLostModal] = useState(false);
  const [showNudgeToast, setShowNudgeToast] = useState(false);
  const [showChallengeToast, setShowChallengeToast] = useState(false);
  const [showLoginBonus, setShowLoginBonus] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showCelebrationScreen, setShowCelebrationScreen] = useState(false);
  const [showEngagementScreen, setShowEngagementScreen] = useState(false);
  const [engagementData, setEngagementData] = useState<{ yesterdayPerfect: boolean; consistencyScore: number } | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inviteCode = urlParams.get('invite');
    if (inviteCode) {
      setReferralCode(inviteCode);
    }
  }, []);

  useEffect(() => {
    if (!authUser) return;
    loadUserData();
  }, [authUser]);

  const loadUserData = async () => {
    if (!authUser) return;

    try {
      let profile = await supabaseService.getUserProfile(authUser.id);

      if (!profile) {
        setCurrentView(View.ONBOARDING);
        setLoading(false);
        return;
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
        referredBy: profile.referred_by || undefined,
        preferredLanguage: profile.preferred_language || 'en'
      };

      setUser(mappedUser);
      if (profile.preferred_language) {
        setLanguage(profile.preferred_language);
      }

      const todayStr = new Date().toLocaleDateString('en-CA');
      const [logsData, weightsData, badgesData] = await Promise.all([
        supabaseService.getDailyLogs(authUser.id),
        supabaseService.getWeightEntries(authUser.id),
        supabaseService.getUserBadges(authUser.id),
      ]);

      setHistory(logsData.map(log => ({
        date: log.date,
        completedHabits: log.completed_habits || [],
        note: log.note,
      })));

      setWeightHistory(weightsData.map((entry, index) => ({
        id: entry.id,
        date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
        weight: entry.weight,
        diff: entry.diff || 0,
      })));

      setBadges(badgesData);

      const todayLog = logsData.find(log => log.date === todayStr);
      setCompletedHabits(todayLog?.completed_habits || []);

      const activeCount = (profile.active_habits || HABITS.map(h => h.id)).length;
      const threshold = Math.ceil(activeCount * 0.7);
      const todayCompleted = todayLog?.completed_habits?.length || 0;
      setStreakProtected(todayCompleted >= threshold);

      const isNewLogin = profile.last_login !== todayStr && profile.last_login !== '';
      if (isNewLogin) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toLocaleDateString('en-CA');

        const yesterdayLog = logsData.find(log => log.date === yesterdayStr);
        const yesterdayCompleted = yesterdayLog?.completed_habits?.length || 0;
        const yesterdayThreshold = Math.ceil(activeCount * 0.7);
        const yesterdayGoalMet = yesterdayCompleted >= yesterdayThreshold;

        let newStreak = profile.streak;
        let showStreakNotification = false;

        if (yesterdayGoalMet) {
          newStreak = profile.streak + 1;
          showStreakNotification = true;
          await supabaseService.updateStreak(authUser.id, newStreak);
        } else if (profile.streak > 0) {
          if (profile.streak_freeze_count > 0) {
            await supabaseService.updateUserProfile(authUser.id, {
              streak_freeze_count: profile.streak_freeze_count - 1
            });
            setShowFreezeModal(true);
          } else {
            await supabaseService.updateUserProfile(authUser.id, {
              last_streak: profile.streak,
              streak: 0
            });
            newStreak = 0;
            setShowStreakLostModal(true);
          }
        }

        const result = await supabaseService.addXP(authUser.id, 20);
        await supabaseService.updateUserProfile(authUser.id, { last_login: todayStr });

        setUser(prev => prev ? {
          ...prev,
          xp: result.newXp,
          level: result.newLevel,
          streak: newStreak
        } : null);

        setShowLoginBonus(true);
        playSound('success');

        if (result.leveledUp) {
          setTimeout(() => {
            setShowLevelUp(true);
            playSound('levelUp');
          }, 500);
        }

        if (showStreakNotification && newStreak > 1) {
          setTimeout(() => {
            setShowStreakToast(true);
            setTimeout(() => setShowStreakToast(false), 3000);
          }, 1500);
        }

        const engagementKey = `engagementShown_${todayStr}`;
        const engagementShown = localStorage.getItem(engagementKey);
        const remindLaterKey = `engagementRemindLater_${todayStr}`;
        const remindLaterTime = localStorage.getItem(remindLaterKey);

        const shouldShowEngagement = !engagementShown && (!remindLaterTime || Date.now() > parseInt(remindLaterTime));

        if (shouldShowEngagement) {
          const yesterdayCompleted = yesterdayLog?.completed_habits?.length || 0;
          const yesterdayPerfect = yesterdayCompleted === activeCount && activeCount > 0;

          const last7Days = logsData.filter(log => {
            const logDate = new Date(log.date);
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            return logDate >= sevenDaysAgo;
          });

          const totalPossible = last7Days.length * activeCount;
          const totalCompleted = last7Days.reduce((sum, log) => sum + (log.completed_habits?.length || 0), 0);
          const consistencyScore = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

          setEngagementData({ yesterdayPerfect, consistencyScore });

          setTimeout(() => {
            setShowEngagementScreen(true);
          }, 2000);
        }
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading user data:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    const theme = THEMES[user?.theme || 'orange'] || THEMES.orange;
    const root = document.documentElement;
    root.style.setProperty('--color-brand-primary', theme.primary);
    root.style.setProperty('--color-brand-light', theme.light);
    root.style.setProperty('--color-brand-dark', theme.dark);
    root.style.setProperty('--color-brand-bg', theme.bg);
  }, [user?.theme]);

  useEffect(() => {
    if (user?.notifications.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user?.notifications.darkMode]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showLevelUp) setShowLevelUp(false);
        if (unlockedBadge) setUnlockedBadge(null);
        if (showLoginBonus) setShowLoginBonus(false);
        if (showFreezeModal) setShowFreezeModal(false);
        if (showCelebrationScreen) setShowCelebrationScreen(false);
        if (showEngagementScreen) handleEngagementRemindLater();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showLevelUp, unlockedBadge, showLoginBonus, showFreezeModal, showCelebrationScreen, showEngagementScreen]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const habitStreaks = useMemo(() => {
    const streaks: Record<string, number> = {};
    HABITS.forEach(habit => {
      let currentStreak = 0;
      let checkDate = new Date();
      checkDate.setDate(checkDate.getDate() - 1);

      for (let i = 0; i < 365; i++) {
        const dateStr = checkDate.toLocaleDateString('en-CA');
        const entry = history.find(h => h.date === dateStr);
        if (entry && entry.completedHabits.includes(habit.id)) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }

      if (completedHabits.includes(habit.id)) {
        currentStreak++;
      }

      streaks[habit.id] = currentStreak;
    });
    return streaks;
  }, [history, completedHabits]);

  const calculatedBadges = useMemo(() => {
    if (!user) return badges;

    return calculateBadges({
      user,
      history,
      completedHabits,
      habitStreaks,
      weightHistory,
    });
  }, [user, history, completedHabits, habitStreaks, weightHistory]);

  useEffect(() => {
    if (!authUser || !user || calculatedBadges.length === 0) return;

    const badgesChanged = JSON.stringify(calculatedBadges.map(b => ({ id: b.id, unlocked: b.unlocked }))) !==
                          JSON.stringify(badges.map(b => ({ id: b.id, unlocked: b.unlocked })));

    if (!badgesChanged) return;

    const syncBadgesWithDB = async () => {
      try {
        const previousBadges = badges;
        await supabaseService.syncBadges(authUser.id, calculatedBadges);

        const newlyUnlocked = calculatedBadges.find(badge =>
          badge.unlocked && !previousBadges.find(b => b.id === badge.id && b.unlocked)
        );

        if (newlyUnlocked) {
          setUnlockedBadge(newlyUnlocked);
          playSound('levelUp');
          triggerHaptic();
          setTimeout(() => setUnlockedBadge(null), 5000);

          if (authUser.email) {
            void sendAppEmail({
              type: 'badge_congrats',
              to: authUser.email,
              userName: user?.name,
              badgeName: newlyUnlocked.name,
              badgeDescription: newlyUnlocked.description,
            });
          }
        }

        setBadges(calculatedBadges);
      } catch (error) {
        console.error('Error syncing badges:', error);
      }
    };

    syncBadgesWithDB();
  }, [calculatedBadges, authUser, user]);

  const playSound = (type: 'success' | 'levelUp') => {
    if (!user?.notifications.soundEnabled) return;
    const audio = new Audio(
      type === 'success'
        ? 'https://assets.mixkit.co/active_storage/sfx/2578/2578-preview.mp3'
        : 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'
    );
    audio.volume = 0.5;
    audio.play().catch(e => console.log('Audio autoplay blocked'));
  };

  const triggerHaptic = () => {
    if (user?.notifications.hapticsEnabled && navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  const handleOnboardingComplete = async (data: Partial<User>) => {
    if (!authUser) return;

    try {
      const todayStr = new Date().toLocaleDateString('en-CA');

      const profile = await supabaseService.createUserProfile(
        authUser.id,
        authUser.email || '',
        data.name || 'User'
      );

      const updates: any = {
        current_weight: data.currentWeight,
        goal_weight: data.goalWeight,
        activity_level: data.activityLevel,
        active_habits: data.activeHabits || HABITS.map(h => h.id),
        theme: data.theme || 'orange',
        last_login: todayStr,
      };

      if (referralCode) {
        const referrer = await supabaseService.getUserByReferralCode(referralCode);
        if (referrer) {
          updates.referred_by = referrer.id;
          await supabaseService.addXP(referrer.id, 50);
        }
      }

      const updatedProfile = await supabaseService.updateUserProfile(authUser.id, updates);

      let weightEntry = null;
      if (data.currentWeight) {
        weightEntry = await supabaseService.addWeightEntry(authUser.id, todayStr, data.currentWeight);
      }

      const mappedUser: User = {
        id: updatedProfile.id,
        name: updatedProfile.name,
        avatarSeed: updatedProfile.avatar_seed || 'adventurer',
        avatarBg: updatedProfile.avatar_bg || 'bg-gray-100',
        currentWeight: updatedProfile.current_weight || data.currentWeight || 0,
        goalWeight: updatedProfile.goal_weight || data.goalWeight || 0,
        activityLevel: updatedProfile.activity_level || data.activityLevel || 'sedentary',
        activeHabits: updatedProfile.active_habits || data.activeHabits || HABITS.map(h => h.id),
        customHabitNames: updatedProfile.custom_habit_names || {},
        theme: updatedProfile.theme || data.theme || 'orange',
        xp: updatedProfile.xp || 0,
        level: updatedProfile.level || 1,
        streak: updatedProfile.streak || 0,
        lastStreak: updatedProfile.last_streak || 0,
        lastLogin: updatedProfile.last_login || todayStr,
        inventory: { streakFreeze: updatedProfile.streak_freeze_count || 0 },
        integrations: updatedProfile.integrations || { googleFit: false, appleHealth: false },
        challenge: { id: 'warrior-week-1', current: 0, target: 35, claimed: false },
        completedOnboarding: true,
        joinedDate: updatedProfile.joined_date,
        notifications: {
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
        referralCode: updatedProfile.referral_code || undefined,
        referredBy: updatedProfile.referred_by || undefined,
        preferredLanguage: updatedProfile.preferred_language || 'en'
      };

      setUser(mappedUser);
      setHistory([]);

      const weightData = weightEntry ? [{
        id: weightEntry.id,
        date: new Date(weightEntry.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
        weight: weightEntry.weight,
        diff: weightEntry.diff || 0,
      }] : [];

      setWeightHistory(weightData);
      setBadges(BADGES.map(badge => ({ ...badge, unlocked: false })));
      setCompletedHabits([]);

      setCurrentView(View.DASHBOARD);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 6000);
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  };

  const handleToggleHabit = async (habitId: string) => {
    if (!authUser || !user) return;

    const exists = completedHabits.includes(habitId);
    const newHabits = exists
      ? completedHabits.filter(h => h !== habitId)
      : [...completedHabits, habitId];

    setCompletedHabits(newHabits);

    const activeCount = user.activeHabits.length;
    const threshold = Math.ceil(activeCount * 0.7);

    try {
      const todayStr = new Date().toLocaleDateString('en-CA');
      await supabaseService.upsertDailyLog(authUser.id, todayStr, newHabits);

      if (exists) {
        const result = await supabaseService.addXP(authUser.id, -10);
        setUser(u => u ? { ...u, xp: result.newXp, level: result.newLevel } : null);
      } else {
        playSound('success');
        triggerHaptic();

        const result = await supabaseService.addXP(authUser.id, 10);
        setUser(u => u ? { ...u, xp: result.newXp, level: result.newLevel } : null);
        setLastCompletedHabit(habitId);

        if (result.leveledUp) {
          setTimeout(() => {
            setShowLevelUp(true);
            playSound('levelUp');
          }, 500);
        }

        if (newHabits.length === activeCount && activeCount > 0) {
          const celebrationKey = `celebrationShown_${todayStr}`;
          const alreadyShown = localStorage.getItem(celebrationKey);

          if (!alreadyShown) {
            localStorage.setItem(celebrationKey, 'true');

            // Clean up old celebration flags (older than 7 days)
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            for (let i = 0; i < localStorage.length; i++) {
              const key = localStorage.key(i);
              if (key?.startsWith('celebrationShown_')) {
                const dateStr = key.replace('celebrationShown_', '');
                const keyDate = new Date(dateStr);
                if (keyDate < sevenDaysAgo) {
                  localStorage.removeItem(key);
                }
              }
            }

            // Show celebration screen
            setShowCelebrationScreen(true);
          }

          if (!user.notifications.reduceMotion) {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 5000);
            triggerHaptic();
          }
        }
      }

      await loadUserData();
    } catch (error) {
      console.error('Error toggling habit:', error);
      setCompletedHabits(exists ? [...completedHabits, habitId] : completedHabits.filter(h => h !== habitId));
    }
  };

  const handleAddWeight = async (weight: number) => {
    if (!authUser) return;

    try {
      triggerHaptic();
      const todayStr = new Date().toLocaleDateString('en-CA');
      await supabaseService.addWeightEntry(authUser.id, todayStr, weight);
      await loadUserData();
    } catch (error) {
      console.error('Error adding weight:', error);
    }
  };

  const handleDeleteWeight = async (id: number) => {
    if (!authUser) return;

    try {
      await supabaseService.deleteWeightEntry(authUser.id, id);
      triggerHaptic();
      await loadUserData();
    } catch (error) {
      console.error('Error deleting weight:', error);
    }
  };

  const handleUpdateUser = async (updates: Partial<User>) => {
    if (!authUser || !user) return;

    try {
      const dbUpdates: any = {};
      if (updates.name) dbUpdates.name = updates.name;
      if (updates.avatarSeed) dbUpdates.avatar_seed = updates.avatarSeed;
      if (updates.avatarBg) dbUpdates.avatar_bg = updates.avatarBg;
      if (updates.currentWeight !== undefined) dbUpdates.current_weight = updates.currentWeight;
      if (updates.goalWeight !== undefined) dbUpdates.goal_weight = updates.goalWeight;
      if (updates.activityLevel) dbUpdates.activity_level = updates.activityLevel;
      if (updates.theme) dbUpdates.theme = updates.theme;
      if (updates.referralCode !== undefined) dbUpdates.referral_code = updates.referralCode;

      await supabaseService.updateUserProfile(authUser.id, dbUpdates);
      setUser(u => u ? { ...u, ...updates } : null);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleSaveNote = async (note: string) => {
    if (!authUser) return;

    try {
      const todayStr = new Date().toLocaleDateString('en-CA');
      await supabaseService.upsertDailyLog(authUser.id, todayStr, completedHabits, note);
      await loadUserData();
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleUpdateSettings = async (settings: NotificationSettings) => {
    if (!authUser || !user) return;

    try {
      await supabaseService.updateUserProfile(authUser.id, { settings });
      setUser(u => u ? { ...u, notifications: settings } : null);
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  const handleUpdateIntegrations = async (integrations: Integrations) => {
    if (!authUser || !user) return;

    try {
      await supabaseService.updateUserProfile(authUser.id, { integrations });
      setUser(u => u ? { ...u, integrations } : null);
    } catch (error) {
      console.error('Error updating integrations:', error);
    }
  };

  const handleUpdateHabits = async (activeHabits: string[]) => {
    if (!authUser || !user) return;

    try {
      await supabaseService.updateUserProfile(authUser.id, { active_habits: activeHabits });
      setUser(u => u ? { ...u, activeHabits } : null);
    } catch (error) {
      console.error('Error updating habits:', error);
    }
  };

  const handleRenameHabit = async (id: string, name: string) => {
    if (!authUser || !user) return;

    try {
      const newCustomNames = { ...(user.customHabitNames || {}), [id]: name };
      await supabaseService.updateUserProfile(authUser.id, { custom_habit_names: newCustomNames });
      setUser(u => u ? { ...u, customHabitNames: newCustomNames } : null);
    } catch (error) {
      console.error('Error renaming habit:', error);
    }
  };

  const handleUpdateTheme = async (theme: ThemeOption) => {
    if (!authUser || !user) return;

    try {
      await supabaseService.updateUserProfile(authUser.id, { theme });
      setUser(u => u ? { ...u, theme } : null);
    } catch (error) {
      console.error('Error updating theme:', error);
    }
  };

  const handleUpdateLanguage = async (language: LanguageCode) => {
    if (!authUser || !user) return;

    try {
      setLanguage(language);
      await supabaseService.updatePreferredLanguage(authUser.id, language);
      setUser(u => u ? { ...u, preferredLanguage: language } : null);
    } catch (error) {
      console.error('Error updating language:', error);
    }
  };

  const handleBuyItem = async (cost: number, itemName: string) => {
    if (!authUser || !user) return;

    try {
      const itemType = itemName as 'freeze' | 'restore';
      const updates = await supabaseService.buyItem(authUser.id, cost, itemType);

      playSound('success');
      triggerHaptic();
      setShowShopToast(true);
      setTimeout(() => setShowShopToast(false), 2000);

      if (itemType === 'restore') {
        setShowStreakToast(true);
        setTimeout(() => setShowStreakToast(false), 3000);
      }

      await loadUserData();
    } catch (error) {
      console.error('Error buying item:', error);
    }
  };

  const handleNudge = async (friendName: string) => {
    if (!authUser || !user) return;

    try {
      const result = await supabaseService.addXP(authUser.id, 5);
      setUser(u => u ? { ...u, xp: result.newXp, level: result.newLevel } : null);
      setShowNudgeToast(true);
      triggerHaptic();
      setTimeout(() => setShowNudgeToast(false), 2000);
    } catch (error) {
      console.error('Error nudging friend:', error);
    }
  };

  const handleClaimChallenge = async () => {
    if (!authUser || !user) return;

    try {
      if (user.challenge.current >= user.challenge.target && !user.challenge.claimed) {
        const result = await supabaseService.addXP(authUser.id, 500);
        setUser(u => u ? {
          ...u,
          xp: result.newXp,
          level: result.newLevel,
          challenge: { ...u.challenge, claimed: true }
        } : null);
        playSound('success');
        triggerHaptic();
        setShowChallengeToast(true);
        setTimeout(() => setShowChallengeToast(false), 3000);
      }
    } catch (error) {
      console.error('Error claiming challenge:', error);
    }
  };

  const handleLogout = async () => {
    if (!authUser) return;
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleResetData = async () => {
    if (!authUser) return;
    try {
      await supabaseService.resetUserData(authUser.id);
      setCurrentView(View.ONBOARDING);
      setUser(null);
      setCompletedHabits([]);
      setHistory([]);
      setWeightHistory([]);
      setBadges([]);
    } catch (error) {
      console.error('Error resetting data:', error);
    }
  };

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const handleExportData = () => {
    const data = { user, history, weightHistory, badges };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `7habits_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEngagementStart = () => {
    const todayStr = new Date().toLocaleDateString('en-CA');
    const engagementKey = `engagementShown_${todayStr}`;
    localStorage.setItem(engagementKey, 'true');

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('engagementShown_') || key?.startsWith('engagementRemindLater_')) {
        const dateStr = key.replace('engagementShown_', '').replace('engagementRemindLater_', '');
        const keyDate = new Date(dateStr);
        if (keyDate < sevenDaysAgo) {
          localStorage.removeItem(key);
        }
      }
    }

    setShowEngagementScreen(false);
    playSound('success');
    triggerHaptic();
  };

  const handleEngagementRemindLater = () => {
    const todayStr = new Date().toLocaleDateString('en-CA');
    const remindLaterKey = `engagementRemindLater_${todayStr}`;
    const threeHoursLater = Date.now() + (3 * 60 * 60 * 1000);
    localStorage.setItem(remindLaterKey, threeHoursLater.toString());

    setShowEngagementScreen(false);
  };

  const handleShareLevelUp = async () => {
    if (!user) return;
    const text = `⭐ I just reached Level ${user.level} on 7Habits! #7HabitsApp`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Level Up!', text }); } catch (e) {}
    }
  };

  const renderView = () => {
    if (!user) return null;

    switch (currentView) {
      case View.DASHBOARD:
        return (
          <HabitTracker
            user={user}
            completedHabits={completedHabits}
            onToggleHabit={handleToggleHabit}
            history={history}
            habitStreaks={habitStreaks}
            onSaveNote={handleSaveNote}
          />
        );
      case View.WEIGHT:
        return (
          <WeightChart
            user={user}
            weightHistory={weightHistory}
            onAddWeight={handleAddWeight}
            onDeleteWeight={handleDeleteWeight}
          />
        );
      case View.LEADERBOARD:
        return (
          <Leaderboard
            user={user}
            onBuyItem={handleBuyItem}
            onNudge={handleNudge}
            onClaimChallenge={handleClaimChallenge}
          />
        );
      case View.STATS:
        return <Statistics user={user} history={history} />;
      case View.PROFILE:
        return (
          <Profile
            user={user}
            badges={badges}
            onUpdateUser={handleUpdateUser}
            onOpenSettings={() => setCurrentView(View.SETTINGS)}
          />
        );
      case View.SETTINGS:
        return (
          <Settings
            user={user}
            onUpdateSettings={handleUpdateSettings}
            onUpdateIntegrations={handleUpdateIntegrations}
            onUpdateHabits={handleUpdateHabits}
            onUpdateTheme={handleUpdateTheme}
            onRenameHabit={handleRenameHabit}
            onBack={() => setCurrentView(View.PROFILE)}
            onResetData={handleResetData}
            onLogout={handleLogout}
            showInstallButton={!!deferredPrompt}
            onInstallApp={handleInstallApp}
            onExportData={handleExportData}
            onUpdateLanguage={handleUpdateLanguage}
          />
        );
      default:
        return null;
    }
  };

  const getWeeklyCompletionData = () => {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0 = Sunday, 6 = Saturday
    const weekDays: boolean[] = new Array(7).fill(false);

    // Check each day of the week
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (currentDayOfWeek - i));
      const dateStr = date.toLocaleDateString('en-CA');

      const entry = history.find(h => h.date === dateStr);
      if (entry) {
        const activeCount = user.activeHabits.length;
        const isPerfectDay = entry.completedHabits.length === activeCount && activeCount > 0;
        weekDays[i] = isPerfectDay;
      }
    }

    // Include today's completion
    if (completedHabits.length === user.activeHabits.length && user.activeHabits.length > 0) {
      weekDays[currentDayOfWeek] = true;
    }

    return { weekDays, currentDayOfWeek };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (currentView === View.ONBOARDING) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className={`h-screen w-full max-w-md mx-auto flex flex-col shadow-2xl overflow-hidden relative transition-colors duration-500 ${user.notifications.darkMode ? 'dark bg-brand-darkBg text-gray-100' : 'bg-gray-50 text-gray-900'}`}>

      {!isOnline && (
        <div className="absolute top-0 left-0 w-full z-[100] bg-gray-800 text-white text-xs font-bold text-center py-2 flex items-center justify-center gap-2">
          <WifiOff size={14} /> You are offline. Data saved locally.
        </div>
      )}

      {showConfetti && <Confetti />}

      <div key={currentView} className="flex-1 flex flex-col overflow-hidden animate-fade-in-up">
        {renderView()}
      </div>

      {lastCompletedHabit && (
        <div
          className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-orange font-black text-4xl pointer-events-none z-50 shadow-sm ${user.notifications.reduceMotion ? 'opacity-100 transition-opacity duration-1000' : 'animate-bounce-short'}`}
          onAnimationEnd={() => setLastCompletedHabit(null)}
          key={lastCompletedHabit}
        >
          +10 XP
        </div>
      )}

      {showStreakToast && (
        <div className={`fixed top-24 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 z-50 ${user.notifications.reduceMotion ? 'opacity-100' : 'animate-bounce-short'}`}>
          <span>🔥</span>
          <span className="font-bold">{user.lastStreak === 0 && user.streak > 0 ? 'Streak Restored!' : 'Streak Extended!'}</span>
        </div>
      )}

      {showShopToast && (
        <div className={`fixed top-24 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 z-50 ${user.notifications.reduceMotion ? 'opacity-100' : 'animate-bounce-short'}`}>
          <span>🛍️</span>
          <span className="font-bold">Item Purchased!</span>
        </div>
      )}

      {showNudgeToast && (
        <div className={`fixed top-24 left-1/2 -translate-x-1/2 bg-purple-500 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 z-50 ${user.notifications.reduceMotion ? 'opacity-100' : 'animate-bounce-short'}`}>
          <span>👋</span>
          <span className="font-bold">Nudged! +5 XP</span>
        </div>
      )}

      {showChallengeToast && (
        <div className={`fixed top-24 left-1/2 -translate-x-1/2 bg-yellow-500 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 z-50 ${user.notifications.reduceMotion ? 'opacity-100' : 'animate-bounce-short'}`}>
          <span>⚔️</span>
          <span className="font-bold">Challenge Completed! +500 XP</span>
        </div>
      )}

      {showLoginBonus && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop">
          <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-8 text-center max-w-xs mx-4 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(#FFC107_1px,transparent_1px)] [background-size:16px_16px]"></div>
            <div className={`text-6xl mb-4 ${user.notifications.reduceMotion ? '' : 'animate-bounce-short'}`}>☀️</div>
            <h2 className="text-2xl font-extrabold text-gray-800 dark:text-white mb-2">Daily Bonus!</h2>
            <div className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 font-black text-xl py-2 rounded-xl mb-6">
              +20 XP
            </div>
            <button
              onClick={() => setShowLoginBonus(false)}
              className="w-full bg-brand-orange text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-brand-dark transform transition active:scale-95"
            >
              Let's Start!
            </button>
          </div>
        </div>
      )}

      {showFreezeModal && (
        <div className="absolute inset-0 z-[65] flex items-center justify-center bg-blue-900/40 backdrop-blur-sm animate-pop">
          <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-8 text-center max-w-xs mx-4 shadow-2xl relative overflow-hidden border-4 border-blue-200 dark:border-blue-800">
            <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(#3B82F6_1px,transparent_1px)] [background-size:16px_16px]"></div>
            <div className="w-24 h-24 mx-auto bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4 text-blue-500">
              <ShieldCheck size={48} />
            </div>
            <h2 className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mb-2">Streak Frozen!</h2>
            <p className="text-gray-500 dark:text-gray-300 font-medium leading-relaxed mb-6">
              You missed a day, but your Streak Freeze protected you. Your streak is safe! ❄️
            </p>
            <button
              onClick={() => setShowFreezeModal(false)}
              className="w-full bg-blue-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-blue-600 transform transition active:scale-95"
            >
              Phew, thanks!
            </button>
          </div>
        </div>
      )}

      {showCelebrationScreen && (() => {
        const { weekDays, currentDayOfWeek } = getWeeklyCompletionData();
        return (
          <CelebrationScreen
            streak={user.streak}
            currentDayOfWeek={currentDayOfWeek}
            completedDays={weekDays}
            onClose={() => setShowCelebrationScreen(false)}
            reduceMotion={user.notifications.reduceMotion}
          />
        );
      })()}

      {showEngagementScreen && user && engagementData && (
        <DailyEngagementScreen
          user={user}
          yesterdayPerfect={engagementData.yesterdayPerfect}
          consistencyScore={engagementData.consistencyScore}
          onStart={handleEngagementStart}
          onRemindLater={handleEngagementRemindLater}
        />
      )}

      {showStreakLostModal && (
        <div className="absolute inset-0 z-[65] flex items-center justify-center bg-red-900/40 backdrop-blur-sm animate-pop">
          <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-8 text-center max-w-xs mx-4 shadow-2xl relative overflow-hidden border-4 border-red-200 dark:border-red-800">
            <div className="w-24 h-24 mx-auto bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4 text-red-500">
              <HeartCrack size={48} />
            </div>
            <h2 className="text-2xl font-extrabold text-red-600 dark:text-red-400 mb-2">Oh no! Streak Broken</h2>
            <p className="text-gray-500 dark:text-gray-300 font-medium leading-relaxed mb-6">
              You missed yesterday. Your <strong>{user.lastStreak} day streak</strong> is gone.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  handleBuyItem(1000, 'restore');
                  setShowStreakLostModal(false);
                }}
                disabled={user.xp < 1000}
                className="w-full bg-brand-orange text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:bg-brand-dark transform transition active:scale-95 disabled:opacity-50 disabled:bg-gray-400 flex flex-col items-center leading-none gap-1"
              >
                <span>Restore Streak</span>
                <span className="text-[10px] opacity-90">Cost: 1000 XP (You have {user.xp})</span>
              </button>
              <button
                onClick={() => setShowStreakLostModal(false)}
                className="w-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-bold py-3 px-8 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                Accept Fate
              </button>
            </div>
          </div>
        </div>
      )}

      {showLevelUp && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop">
          <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-8 text-center max-w-xs mx-4 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(#FF6B35_1px,transparent_1px)] [background-size:16px_16px]"></div>
            <div className={`text-6xl mb-4 ${user.notifications.reduceMotion ? '' : 'animate-bounce-short'}`}>⭐</div>
            <h2 className="text-3xl font-extrabold text-brand-orange mb-2">LEVEL UP!</h2>
            <p className="text-gray-500 dark:text-gray-300 font-bold text-lg mb-6">You are now Level {user.level}</p>
            <div className="flex gap-2">
              <button
                onClick={handleShareLevelUp}
                className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-bold py-3 px-4 rounded-xl shadow-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <Share2 size={20} />
              </button>
              <button
                onClick={() => setShowLevelUp(false)}
                className="flex-1 bg-brand-orange text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-brand-dark transform transition active:scale-95"
              >
                Awesome!
              </button>
            </div>
          </div>
        </div>
      )}

      {unlockedBadge && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop">
          <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-8 text-center max-w-xs mx-4 shadow-2xl border-4 border-yellow-400">
            <div className="w-24 h-24 mx-auto bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mb-4 text-yellow-500">
              <Trophy size={48} />
            </div>
            <div className="inline-block bg-yellow-400 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-2">
              New Badge Unlocked
            </div>
            <h2 className="text-2xl font-extrabold text-gray-800 dark:text-white mb-2">{unlockedBadge.name}</h2>
            <p className="text-gray-500 dark:text-gray-300 mb-6">{unlockedBadge.description}</p>
            <button
              onClick={() => setUnlockedBadge(null)}
              className="bg-gray-800 dark:bg-white dark:text-gray-900 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-gray-700 transform transition active:scale-95"
            >
              Collect
            </button>
          </div>
        </div>
      )}

      {currentView !== View.SETTINGS && (
        <div className="absolute bottom-0 w-full bg-white dark:bg-brand-cardDark border-t border-gray-200 dark:border-gray-800 px-4 py-4 flex justify-around items-center z-40 rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
          <NavButton
            icon={Calendar}
            label="Today"
            color="#FF6B35"
            active={currentView === View.DASHBOARD}
            onClick={() => setCurrentView(View.DASHBOARD)}
          />
          <NavButton
            icon={WeightScaleIcon}
            label="Weight"
            color="#2196F3"
            active={currentView === View.WEIGHT}
            onClick={() => setCurrentView(View.WEIGHT)}
          />
          <NavButton
            icon={BarChart2}
            label="Stats"
            color="#10B981"
            active={currentView === View.STATS}
            onClick={() => setCurrentView(View.STATS)}
          />
          <NavButton
            icon={Users}
            label="Social"
            color="#9333EA"
            active={currentView === View.LEADERBOARD}
            onClick={() => setCurrentView(View.LEADERBOARD)}
          />
          <NavButton
            icon={UserIcon}
            label="Profile"
            color="#EC4899"
            active={currentView === View.PROFILE}
            onClick={() => setCurrentView(View.PROFILE)}
          />
        </div>
      )}
    </div>
  );
};

const NavButton = ({ icon, label, color, active, onClick }: any) => (
  <button
    onClick={onClick}
    aria-label={label}
    className={`flex flex-col items-center gap-2 transition-all duration-300 ${active ? '-translate-y-1' : 'hover:scale-105'}`}
  >
    <IconWrapper
      icon={icon}
      color={active ? color : '#9CA3AF'}
      size="sm"
      variant={active ? 'gradient' : 'flat'}
      animate={active}
      className={`transition-all duration-300 ${!active && 'opacity-60 hover:opacity-100'}`}
    />
    <span className={`text-[10px] font-bold transition-all duration-300 ${active ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`} style={{ color: active ? color : '#9CA3AF' }}>
      {label}
    </span>
  </button>
);

const App: React.FC = () => {
  const { user: authUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return <Auth />;
  }

  return <MainApp />;
};

export default App;
