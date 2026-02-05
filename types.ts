
export interface NotificationSettings {
  morning: boolean;
  morningTime: string;
  noon: boolean;
  noonTime: string;
  evening: boolean;
  eveningTime: string;
  weighIn: boolean; // Weekly
  darkMode: boolean;
  soundEnabled: boolean; // New
  hapticsEnabled: boolean; // New
  reduceMotion: boolean; // New: Accessibility
}

export interface Integrations {
  googleFit: boolean;
  appleHealth: boolean;
}

export interface ChallengeProgress {
  id: string; // e.g., 'week-42'
  current: number;
  target: number;
  claimed: boolean;
}

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active';

export type ThemeOption = 'orange' | 'blue' | 'purple' | 'green' | 'pink';

export type LanguageCode = 'en' | 'fr';

export interface User {
  name: string;
  avatarSeed: string;
  avatarBg: string; // New: Background color for avatar
  avatarUrl?: string; // New: URL to uploaded avatar image
  currentWeight: number;
  goalWeight: number;
  activityLevel: ActivityLevel; // New: US-001
  activeHabits: string[]; // New: For customizable habits
  customHabitNames?: Record<string, string>; // New: Custom names for habits
  theme: ThemeOption; // New: Visual Theme
  xp: number;
  level: number;
  streak: number;
  lastStreak: number; // New: To allow recovery
  lastLogin: string; // New: Daily Login Bonus
  inventory: {
    streakFreeze: number;
  };
  integrations: Integrations;
  challenge: ChallengeProgress;
  completedOnboarding: boolean;
  joinedDate: string;
  notifications: NotificationSettings;
  referralCode?: string;
  referredBy?: string;
  preferredLanguage: LanguageCode;
  id: string;
}

export interface Habit {
  id: string;
  title: string;
  color: string;
  hex: string;
  iconName: string;
  description: string;
  shadowColor?: string;
  accentColor?: string;
}

export interface WeightEntry {
  id: number; // Unique ID
  date: string;
  weight: number;
  diff?: number; // Difference from previous entry
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  color: string;
}

export interface HistoryEntry {
  date: string; // ISO date string YYYY-MM-DD
  completedHabits: string[]; // Array of habit IDs
  note?: string; // Optional daily journal note
}

export interface Friend {
  id: string;
  name: string;
  avatarSeed: string;
  xp: number;
  isUser?: boolean;
}

export enum View {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  WEIGHT = 'WEIGHT',
  LEADERBOARD = 'LEADERBOARD',
  STATS = 'STATS',
  PROFILE = 'PROFILE',
  SETTINGS = 'SETTINGS',
}

// PWA Install Prompt Event Type
export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}