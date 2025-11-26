
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from './contexts/AuthContext';
import { Auth } from './components/Auth';
import Onboarding from './components/Onboarding';
import HabitTracker from './components/HabitTracker';
import WeightChart from './components/WeightChart';
import Leaderboard from './components/Leaderboard';
import Statistics from './components/Statistics';
import Profile from './components/Profile';
import Settings from './components/Settings';
import Confetti from './components/Confetti';
import { User, View, HistoryEntry, WeightEntry, Badge, NotificationSettings, Integrations, BeforeInstallPromptEvent, ThemeOption } from './types';
import { LayoutDashboard, Scale, Users, User as UserIcon, BarChart2, Trophy, Copy, CalendarCheck, Share2, WifiOff, Snowflake, Heart, HeartCrack, ShieldCheck } from 'lucide-react';
import { HABITS, MOCK_WEIGHT_DATA, BADGES, THEMES } from './constants';

const INITIAL_NOTIFICATIONS: NotificationSettings = {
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
};

const INITIAL_USER: User = {
  name: '', 
  avatarSeed: 'adventurer', 
  avatarBg: 'bg-gray-100', // Default light gray
  currentWeight: 0,
  goalWeight: 0,
  activityLevel: 'sedentary',
  activeHabits: HABITS.map(h => h.id), // Default to all habits active
  customHabitNames: {},
  theme: 'orange',
  xp: 0,
  level: 1,
  streak: 0,
  lastStreak: 0,
  lastLogin: '', // Initialize empty
  inventory: { streakFreeze: 0 },
  integrations: { googleFit: false, appleHealth: false },
  challenge: { id: 'warrior-week-1', current: 0, target: 35, claimed: false },
  completedOnboarding: false,
  joinedDate: new Date().toISOString(),
  notifications: INITIAL_NOTIFICATIONS
};

// Generate Mock History for the calendar (last 30 days)
const generateMockHistory = (): HistoryEntry[] => {
    const history: HistoryEntry[] = [];
    const today = new Date();
    
    for (let i = 1; i <= 30; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toLocaleDateString('en-CA'); // YYYY-MM-DD
        
        // Randomly complete 3 to 7 habits
        const numHabits = Math.floor(Math.random() * 5) + 3; 
        const shuffledHabits = [...HABITS].sort(() => 0.5 - Math.random());
        const completed = shuffledHabits.slice(0, numHabits).map(h => h.id);
        
        history.push({
            date: dateStr,
            completedHabits: completed,
            note: Math.random() > 0.8 ? "Felt great today!" : undefined // Random notes
        });
    }
    return history;
};

const MainApp: React.FC = () => {
  // Network Status State
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // State initialization with Lazy Loading for Persistence
  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('7habits_user');
    if (saved) {
        const parsed = JSON.parse(saved);
        // Migration for existing users
        if (!parsed.avatarSeed) parsed.avatarSeed = parsed.name || 'adventurer';
        if (!parsed.avatarBg) parsed.avatarBg = 'bg-gray-100';
        if (!parsed.inventory) parsed.inventory = { streakFreeze: 0 };
        if (parsed.lastStreak === undefined) parsed.lastStreak = 0;
        if (!parsed.lastLogin) parsed.lastLogin = new Date().toLocaleDateString('en-CA');
        // Migration for Settings
        if (!parsed.notifications?.darkMode) parsed.notifications = { ...parsed.notifications, darkMode: false };
        if (parsed.notifications.soundEnabled === undefined) parsed.notifications.soundEnabled = true;
        if (parsed.notifications.hapticsEnabled === undefined) parsed.notifications.hapticsEnabled = true;
        if (parsed.notifications.reduceMotion === undefined) parsed.notifications.reduceMotion = false;

        if (!parsed.integrations) parsed.integrations = { googleFit: false, appleHealth: false };
        if (!parsed.challenge) parsed.challenge = { id: 'warrior-week-1', current: 0, target: 35, claimed: false };
        if (!parsed.activityLevel) parsed.activityLevel = 'sedentary';
        if (!parsed.activeHabits) parsed.activeHabits = HABITS.map(h => h.id); 
        if (!parsed.theme) parsed.theme = 'orange'; // Default theme migration
        if (!parsed.customHabitNames) parsed.customHabitNames = {}; 
        return parsed;
    }
    return INITIAL_USER;
  });

  const [currentView, setCurrentView] = useState<View>(() => {
     // If user exists in local storage and finished onboarding, go to dashboard
     const savedUser = localStorage.getItem('7habits_user');
     if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed.completedOnboarding) return View.DASHBOARD;
     }
     return View.ONBOARDING;
  });

  // Track today's habits separately (also persisted)
  const [completedHabits, setCompletedHabits] = useState<string[]>(() => {
    const savedDate = localStorage.getItem('7habits_date');
    const today = new Date().toLocaleDateString('en-CA');
    
    // If it's a new day, reset habits
    if (savedDate !== today) {
        return [];
    }
    
    const saved = localStorage.getItem('7habits_completed');
    return saved ? JSON.parse(saved) : [];
  });

  const [streakProtected, setStreakProtected] = useState(() => {
     const savedDate = localStorage.getItem('7habits_date');
     const today = new Date().toLocaleDateString('en-CA');
     if (savedDate !== today) return false;
     return localStorage.getItem('7habits_protected') === 'true';
  });
  
  // Data States
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
      const saved = localStorage.getItem('7habits_history');
      return saved ? JSON.parse(saved) : [];
  });

  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>(() => {
      const saved = localStorage.getItem('7habits_weight');
      const data = saved ? JSON.parse(saved) : MOCK_WEIGHT_DATA;
      // Migration for ID
      if (data.length > 0 && data[0].id === undefined) {
         return data.map((d: any, i: number) => ({ ...d, id: Date.now() + i }));
      }
      return data;
  });

  const [badges, setBadges] = useState<Badge[]>(() => {
      const saved = localStorage.getItem('7habits_badges');
      return saved ? JSON.parse(saved) : BADGES;
  });

  const [lastCompletedHabit, setLastCompletedHabit] = useState<string | null>(null);

  // Gamification Modal States
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState<Badge | null>(null);
  const [showStreakToast, setShowStreakToast] = useState(false);
  const [showShopToast, setShowShopToast] = useState(false);
  // Replaced toast with Modal for Freeze
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [showStreakLostModal, setShowStreakLostModal] = useState(false);
  
  const [showNudgeToast, setShowNudgeToast] = useState(false);
  const [showChallengeToast, setShowChallengeToast] = useState(false);
  const [showLoginBonus, setShowLoginBonus] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // --- Theme Injection Effect ---
  useEffect(() => {
    const theme = THEMES[user.theme] || THEMES.orange;
    const root = document.documentElement;
    root.style.setProperty('--color-brand-primary', theme.primary);
    root.style.setProperty('--color-brand-light', theme.light);
    root.style.setProperty('--color-brand-dark', theme.dark);
    root.style.setProperty('--color-brand-bg', theme.bg);
  }, [user.theme]);

  // --- Helpers ---

  const playSound = (type: 'success' | 'levelUp') => {
    if (!user.notifications.soundEnabled) return;
    const audio = new Audio(
      type === 'success' 
        ? 'https://assets.mixkit.co/active_storage/sfx/2578/2578-preview.mp3' // Short soft ding
        : 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3' // Level up chime
    );
    audio.volume = 0.5;
    audio.play().catch(e => console.log('Audio autoplay blocked'));
  };

  const triggerHaptic = () => {
    if (user.notifications.hapticsEnabled && navigator.vibrate) {
        navigator.vibrate(50); // Short 50ms vibration
    }
  };
  
  const handleShareLevelUp = async () => {
    const text = `⭐ I just reached Level ${user.level} on 7Habits! #7HabitsApp`;
    if (navigator.share) {
        try { await navigator.share({ title: 'Level Up!', text }); } catch (e) {}
    } else {
        // Fallback or just log
    }
  };

  // --- Persistence Effects ---

  // Network Detection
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
  
  // Keyboard Navigation
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Escape') {
              if (showLevelUp) setShowLevelUp(false);
              if (unlockedBadge) setUnlockedBadge(null);
              if (showLoginBonus) setShowLoginBonus(false);
              if (showFreezeModal) setShowFreezeModal(false);
          }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showLevelUp, unlockedBadge, showLoginBonus, showFreezeModal]);

  // Capture Install Prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Save User
  useEffect(() => {
    localStorage.setItem('7habits_user', JSON.stringify(user));
  }, [user]);

  // Save Habits & Daily State
  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA');
    localStorage.setItem('7habits_date', today);
    localStorage.setItem('7habits_completed', JSON.stringify(completedHabits));
    localStorage.setItem('7habits_protected', String(streakProtected));
  }, [completedHabits, streakProtected]);

  // Save Collections
  useEffect(() => {
    localStorage.setItem('7habits_history', JSON.stringify(history));
    localStorage.setItem('7habits_weight', JSON.stringify(weightHistory));
    localStorage.setItem('7habits_badges', JSON.stringify(badges));
  }, [history, weightHistory, badges]);

  // Dark Mode Application
  useEffect(() => {
    if (user.notifications.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user.notifications.darkMode]);

  // Challenge Progress Calculation (Last 7 Days)
  useEffect(() => {
    const calculateChallengeProgress = () => {
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - 6); // Last 7 days including today
        const startStr = startOfWeek.toLocaleDateString('en-CA');
        const endStr = today.toLocaleDateString('en-CA');

        let count = 0;
        // Filter history for dates within the range
        history.forEach(entry => {
            if (entry.date >= startStr && entry.date <= endStr) {
                count += entry.completedHabits.length;
            }
        });

        // Update user state only if value changed to avoid loops
        if (count !== user.challenge.current) {
            setUser(u => ({
                ...u,
                challenge: { ...u.challenge, current: count }
            }));
        }
    };

    if (user.completedOnboarding) {
        calculateChallengeProgress();
    }
  }, [history, user.completedOnboarding, user.challenge.current]);

  // Daily Login Bonus & Streak Check
  useEffect(() => {
    if (!user.completedOnboarding) return;

    const todayStr = new Date().toLocaleDateString('en-CA');
    
    // 1. Login Bonus Logic
    if (user.lastLogin !== todayStr) {
        // Award Bonus
        const { newXp, newLevel } = checkLevelUp(user.xp, 20); // +20 XP Daily
        setUser(u => ({ 
            ...u, 
            xp: newXp, 
            level: newLevel,
            lastLogin: todayStr 
        }));
        setShowLoginBonus(true);
        playSound('success');
    }

    // 2. Streak Logic (Freeze / Broken)
    const checkStreak = () => {
        const lastDateStr = localStorage.getItem('7habits_date');
        if (!lastDateStr) return; 

        const today = new Date();
        const lastDate = new Date(lastDateStr); // YYYY-MM-DD parsing depends on timezone, but en-CA is reliable
        
        // Calculate difference in days (ignoring time)
        const diffTime = Math.abs(today.setHours(0,0,0,0) - lastDate.setHours(0,0,0,0));
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

        if (diffDays === 1) {
            // Consecutive day, all good
        } else if (diffDays > 1) {
            // Missed at least one full day
            if (user.inventory.streakFreeze > 0 && diffDays === 2 && user.streak > 0) {
                // Consumed Freeze
                setUser(u => ({
                    ...u,
                    inventory: {
                        ...u.inventory,
                        streakFreeze: u.inventory.streakFreeze - 1
                    }
                }));
                setShowFreezeModal(true); // INTERSTITIAL MODAL
            } else if (user.streak > 0) {
                // Streak Lost
                setUser(u => ({ ...u, streak: 0, lastStreak: u.streak }));
                setShowStreakLostModal(true); // INTERSTITIAL MODAL
            }
        }
    };

    checkStreak();
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initialize Mock History only if empty (First time run)
  useEffect(() => {
    if (history.length === 0 && user.completedOnboarding) {
        setHistory(generateMockHistory());
    }
  }, [user.completedOnboarding]);

  // Calculate Individual Habit Streaks
  const habitStreaks = useMemo(() => {
    const streaks: Record<string, number> = {};
    HABITS.forEach(habit => {
        let currentStreak = 0;
        
        // Check backwards from yesterday
        let checkDate = new Date();
        checkDate.setDate(checkDate.getDate() - 1); // Start from yesterday
        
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
        
        // Add today if done
        if (completedHabits.includes(habit.id)) {
            currentStreak++;
        }
        
        streaks[habit.id] = currentStreak;
    });
    return streaks;
  }, [history, completedHabits]);


  const handleOnboardingComplete = (data: Partial<User>) => {
    const todayStr = new Date().toLocaleDateString('en-CA');
    const updatedUser = { 
        ...user, 
        ...data, 
        avatarSeed: data.name || 'adventurer', 
        avatarBg: 'bg-gray-100',
        completedOnboarding: true,
        streak: 1, 
        xp: 0,
        level: 1,
        lastLogin: todayStr,
        inventory: { streakFreeze: 0 },
        joinedDate: new Date().toISOString()
    };
    setUser(updatedUser);
    setCurrentView(View.DASHBOARD);
    setHistory(generateMockHistory());
    
    // Initialize Weight History with actual user input
    if (data.currentWeight) {
        const initialEntry: WeightEntry = {
            id: Date.now(),
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
            weight: data.currentWeight,
            diff: 0
        };
        setWeightHistory([initialEntry]);
    }
    
    // Immediate Celebration
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 6000);
  };

  const handleResetData = () => {
    localStorage.removeItem('7habits_user');
    localStorage.removeItem('7habits_date');
    localStorage.removeItem('7habits_completed');
    localStorage.removeItem('7habits_history');
    localStorage.removeItem('7habits_weight');
    localStorage.removeItem('7habits_badges');
    localStorage.removeItem('7habits_protected');
    
    // Reset States
    setUser(INITIAL_USER);
    setCompletedHabits([]);
    setHistory([]);
    setWeightHistory(MOCK_WEIGHT_DATA);
    setBadges(BADGES);
    setStreakProtected(false);
    setCurrentView(View.ONBOARDING);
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
    const data = {
      user,
      history,
      weightHistory,
      badges
    };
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

  // --- Gamification Engine ---

  const checkLevelUp = (currentXp: number, addedXp: number) => {
    const newXp = currentXp + addedXp;
    const oldLevel = Math.floor(currentXp / 100);
    const newLevel = Math.floor(newXp / 100);

    if (newLevel > oldLevel) {
      setTimeout(() => {
        setShowLevelUp(true);
        playSound('levelUp');
      }, 500);
    }
    return { newXp, newLevel };
  };

  const checkBadges = (updatedUser: User, updatedHistory: HistoryEntry[], updatedWeightHistory: WeightEntry[]) => {
    const newBadges = [...badges];
    let badgeFound = false;

    // Badge Logic
    const checkCondition = (id: string, condition: boolean) => {
      const badgeIndex = newBadges.findIndex(b => b.id === id);
      if (badgeIndex > -1 && !newBadges[badgeIndex].unlocked && condition) {
        newBadges[badgeIndex].unlocked = true;
        setUnlockedBadge(newBadges[badgeIndex]);
        badgeFound = true;
        triggerHaptic(); // Vibrate on badge unlock
      }
    };

    checkCondition('1', updatedHistory.length > 0);
    checkCondition('2', updatedUser.xp > 1300);
    checkCondition('3', updatedUser.streak >= 7);
    
    const currentW = updatedWeightHistory[updatedWeightHistory.length - 1].weight;
    if (updatedUser.goalWeight > 0) {
      checkCondition('4', currentW <= updatedUser.goalWeight);
    }
    checkCondition('6', updatedUser.streak >= 14);

    if (badgeFound) {
      setBadges(newBadges);
    }
  };

  // --- Actions ---

  const handleToggleHabit = (habitId: string) => {
    setCompletedHabits(prev => {
      const exists = prev.includes(habitId);
      let newHabits;
      let newStreak = user.streak;
      let streakToast = false;
      let protectedState = streakProtected;
      
      const activeCount = user.activeHabits.length;
      // Dynamic Threshold: 70% of active habits
      const threshold = Math.ceil(activeCount * 0.7);

      if (exists) {
        // Unchecking
        newHabits = prev.filter(h => h !== habitId);
        // If drops below threshold, lose today's credit
        if (newHabits.length < threshold && protectedState) {
           newStreak = Math.max(0, newStreak - 1);
           protectedState = false;
        }

        // --- FIX XP EXPLOIT ---
        // Deduct 10 XP if user unchecks a habit
        const newXp = Math.max(0, user.xp - 10);
        
        setStreakProtected(protectedState);
        const updatedUser = { ...user, xp: newXp, streak: newStreak };
        setUser(updatedUser);

        const todayStr = new Date().toLocaleDateString('en-CA');
        const historyIndex = history.findIndex(h => h.date === todayStr);
        let newHistory = [...history];
        if (historyIndex > -1) {
            newHistory[historyIndex].completedHabits = newHabits;
            setHistory(newHistory);
        }
        return newHabits;
      } else {
        // Checking
        newHabits = [...prev, habitId];
        playSound('success');
        triggerHaptic();
        
        // Add XP & Check Level
        const { newXp, newLevel } = checkLevelUp(user.xp, 10);
        
        // Streak Logic: If hitting threshold
        if (newHabits.length === threshold && !protectedState) {
            newStreak += 1;
            protectedState = true;
            streakToast = true;
            triggerHaptic(); // Double vibrate for streak
        }

        // Perfect Day Logic (All Active)
        if (newHabits.length === activeCount) {
            if (!user.notifications.reduceMotion) {
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 5000); 
            }
            triggerHaptic();
        }

        const updatedUser = { ...user, xp: newXp, level: newLevel, streak: newStreak };
        setUser(updatedUser);
        setLastCompletedHabit(habitId);
        
        if (streakToast) {
            setShowStreakToast(true);
            setTimeout(() => setShowStreakToast(false), 3000);
        }
        
        checkBadges(updatedUser, history, weightHistory);
        setStreakProtected(protectedState);
        
        const todayStr = new Date().toLocaleDateString('en-CA');
        const historyIndex = history.findIndex(h => h.date === todayStr);
        let newHistory = [...history];
        
        if (historyIndex > -1) {
            newHistory[historyIndex].completedHabits = newHabits;
        } else {
            newHistory.push({ date: todayStr, completedHabits: newHabits });
        }
        setHistory(newHistory);
        return newHabits;
      }
    });
  };

  const handleUpdateHabits = (activeHabits: string[]) => {
    setUser(u => ({ ...u, activeHabits }));
  };
  
  const handleRenameHabit = (id: string, name: string) => {
      setUser(u => ({
          ...u,
          customHabitNames: {
              ...(u.customHabitNames || {}),
              [id]: name
          }
      }));
  };
  
  const handleUpdateTheme = (theme: ThemeOption) => {
    setUser(u => ({ ...u, theme }));
  };

  const handleAddWeight = (weight: number) => {
    triggerHaptic();
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    const id = Date.now();
    
    const newHistory = [
        ...weightHistory,
        { 
          id,
          date: dateStr, 
          weight: weight, 
          diff: Number((weight - weightHistory[weightHistory.length - 1].weight).toFixed(1)) 
        }
    ];

    setWeightHistory(newHistory);
    const updatedUser = { ...user, currentWeight: weight };
    setUser(updatedUser);
    checkBadges(updatedUser, history, newHistory);
  };
  
  const handleDeleteWeight = (id: number) => {
      // 1. Remove the entry by ID
      const filtered = weightHistory.filter(entry => entry.id !== id);
      
      if (filtered.length === 0) {
          // Reset to default if all deleted
          setWeightHistory(MOCK_WEIGHT_DATA);
          setUser({ ...user, currentWeight: MOCK_WEIGHT_DATA[MOCK_WEIGHT_DATA.length - 1].weight });
          return;
      }
      
      // 2. Recalculate Diffs for the entire array to ensure consistency
      const recalculated = filtered.map((entry, index, array) => {
        if (index === 0) return { ...entry, diff: 0 };
        const prev = array[index - 1];
        return { ...entry, diff: Number((entry.weight - prev.weight).toFixed(1)) };
      });
      
      setWeightHistory(recalculated);
      
      // 3. Update User current weight to the last entry
      const lastEntry = recalculated[recalculated.length - 1];
      setUser({ ...user, currentWeight: lastEntry.weight });
      triggerHaptic();
  };

  const handleUpdateUser = (updates: Partial<User>) => {
    setUser(u => ({ ...u, ...updates }));
  };
  
  const handleSaveNote = (note: string) => {
    const todayStr = new Date().toLocaleDateString('en-CA');
    const historyIndex = history.findIndex(h => h.date === todayStr);
    let newHistory = [...history];
    
    if (historyIndex > -1) {
        newHistory[historyIndex].note = note;
    } else {
        newHistory.push({ date: todayStr, completedHabits: [], note });
    }
    setHistory(newHistory);
  };

  const handleUpdateSettings = (settings: NotificationSettings) => {
    setUser(u => ({ ...u, notifications: settings }));
  };
  
  const handleUpdateIntegrations = (integrations: Integrations) => {
      setUser(u => ({ ...u, integrations }));
  };

  const handleBuyItem = (cost: number, itemName: string) => {
    if (user.xp >= cost) {
        if (itemName === 'freeze') {
             setUser(prev => ({
                ...prev,
                xp: prev.xp - cost,
                inventory: { ...prev.inventory, streakFreeze: (prev.inventory.streakFreeze || 0) + 1 }
            }));
        } else if (itemName === 'restore') {
            setUser(prev => ({
                ...prev,
                xp: prev.xp - cost,
                streak: prev.lastStreak || 0, // Restore old streak
                lastStreak: 0 // Clear backup
            }));
            setShowStreakToast(true); // Reusing streak toast for recovery feedback
        }

        playSound('success'); 
        triggerHaptic();
        setShowShopToast(true);
        setTimeout(() => setShowShopToast(false), 2000);
    }
  };

  // Helper for Modal Restoration
  const handleRestoreStreakFromModal = () => {
    if (user.xp >= 1000) {
        handleBuyItem(1000, 'restore');
        setShowStreakLostModal(false);
    }
  };

  const handleNudge = (friendName: string) => {
    const { newXp, newLevel } = checkLevelUp(user.xp, 5);
    setUser(u => ({ ...u, xp: newXp, level: newLevel }));
    setShowNudgeToast(true);
    triggerHaptic();
    setTimeout(() => setShowNudgeToast(false), 2000);
  };
  
  const handleClaimChallenge = () => {
     if (user.challenge.current >= user.challenge.target && !user.challenge.claimed) {
         const { newXp, newLevel } = checkLevelUp(user.xp, 500);
         setUser(u => ({
             ...u,
             xp: newXp,
             level: newLevel,
             challenge: { ...u.challenge, claimed: true }
         }));
         playSound('success');
         triggerHaptic();
         setShowChallengeToast(true);
         setTimeout(() => setShowChallengeToast(false), 3000);
     }
  };

  const renderView = () => {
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
            showInstallButton={!!deferredPrompt}
            onInstallApp={handleInstallApp}
            onExportData={handleExportData}
          />
        );
      default:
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
    }
  };

  if (currentView === View.ONBOARDING) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className={`h-screen w-full max-w-md mx-auto flex flex-col shadow-2xl overflow-hidden relative transition-colors duration-500 ${user.notifications.darkMode ? 'dark bg-brand-darkBg text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      
      {/* Offline Banner */}
      {!isOnline && (
        <div className="absolute top-0 left-0 w-full z-[100] bg-gray-800 text-white text-xs font-bold text-center py-2 flex items-center justify-center gap-2">
           <WifiOff size={14} /> You are offline. Data saved locally.
        </div>
      )}

      {/* Confetti Overlay */}
      {showConfetti && <Confetti />}

      {/* Main Content Area - Animated Transition */}
      <div key={currentView} className="flex-1 flex flex-col overflow-hidden animate-fade-in-up">
        {renderView()}
      </div>

      {/* Floating XP Animation */}
      {lastCompletedHabit && (
        <div 
          className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-orange font-black text-4xl pointer-events-none z-50 shadow-sm ${user.notifications.reduceMotion ? 'opacity-100 transition-opacity duration-1000' : 'animate-bounce-short'}`}
          onAnimationEnd={() => setLastCompletedHabit(null)}
          key={lastCompletedHabit}
        >
          +10 XP
        </div>
      )}

      {/* Toasts - Using simpler fades if reduced motion */}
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

      {/* showFreezeToast removed in favor of modal, but code kept clean */}
      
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

      {/* Daily Login Bonus Modal */}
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
      
      {/* Frozen Streak Modal (Ice Crack) */}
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

      {/* Streak Lost Modal (Heartbreak) */}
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
                        onClick={handleRestoreStreakFromModal}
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

      {/* Level Up Modal */}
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

      {/* Badge Unlocked Modal */}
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

      {/* Bottom Navigation */}
      {currentView !== View.SETTINGS && (
        <div className="absolute bottom-0 w-full bg-white dark:bg-brand-cardDark border-t border-gray-200 dark:border-gray-800 px-4 py-4 flex justify-between items-center z-40 rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
          <NavButton 
            icon={LayoutDashboard} 
            label="Today" 
            active={currentView === View.DASHBOARD} 
            onClick={() => setCurrentView(View.DASHBOARD)} 
          />
          <NavButton 
            icon={Scale} 
            label="Weight" 
            active={currentView === View.WEIGHT} 
            onClick={() => setCurrentView(View.WEIGHT)} 
          />
          <NavButton 
            icon={BarChart2} 
            label="Stats" 
            active={currentView === View.STATS} 
            onClick={() => setCurrentView(View.STATS)} 
          />
          <NavButton 
            icon={Users} 
            label="Social" 
            active={currentView === View.LEADERBOARD} 
            onClick={() => setCurrentView(View.LEADERBOARD)} 
          />
          <NavButton 
            icon={UserIcon} 
            label="Profile" 
            active={currentView === View.PROFILE} 
            onClick={() => setCurrentView(View.PROFILE)} 
          />
        </div>
      )}
    </div>
  );
};

const NavButton = ({ icon: Icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    aria-label={label}
    className={`flex flex-col items-center gap-1 transition-all duration-300 w-12 ${active ? 'text-brand-orange -translate-y-1' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
  >
    <div className="relative">
        <Icon size={24} strokeWidth={active ? 3 : 2} fill={active ? "currentColor" : "none"} className={active ? "opacity-20" : ""} />
        {active && <Icon size={24} strokeWidth={2.5} className="absolute top-0 left-0" />}
    </div>
    <span className={`text-[9px] font-bold ${active ? 'opacity-100' : 'opacity-0'} absolute -bottom-3 transition-opacity`}>{label}</span>
    {active && <div className="absolute -bottom-4 w-1 h-1 bg-brand-orange rounded-full left-1/2 -translate-x-1/2"></div>}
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
