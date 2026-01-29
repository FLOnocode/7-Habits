
import { 
  Droplets, 
  Footprints, 
  Carrot, 
  Dumbbell, 
  Salad, 
  Ban, 
  CandyOff, 
  Flame, 
  Trophy, 
  Target, 
  Zap,
  CalendarCheck,
  Share2
} from 'lucide-react';
import { Habit, Badge, WeightEntry, Friend, ThemeOption } from './types';
import React from 'react';

export const HABITS: Habit[] = [
  {
    id: 'water',
    title: '2L Water',
    color: 'blue',
    hex: '#2196F3',
    iconName: 'Droplets',
    description: 'Stay hydrated',
    shadowColor: 'rgba(33, 150, 243, 0.3)',
    accentColor: '#64B5F6'
  },
  {
    id: 'steps',
    title: '10k Steps',
    color: 'purple',
    hex: '#9C27B0',
    iconName: 'Footprints',
    description: 'Keep moving',
    shadowColor: 'rgba(156, 39, 176, 0.3)',
    accentColor: '#BA68C8'
  },
  {
    id: 'fruit',
    title: '5 Fruits/Veg',
    color: 'yellow',
    hex: '#FFC107',
    iconName: 'Carrot',
    description: 'Eat fresh',
    shadowColor: 'rgba(255, 193, 7, 0.3)',
    accentColor: '#FFD54F'
  },
  {
    id: 'sport',
    title: 'Workout',
    color: 'red',
    hex: '#F44336',
    iconName: 'Dumbbell',
    description: 'Get sweaty',
    shadowColor: 'rgba(244, 67, 54, 0.3)',
    accentColor: '#EF5350'
  },
  {
    id: 'meal',
    title: 'Healthy Meal',
    color: 'green',
    hex: '#4CAF50',
    iconName: 'Salad',
    description: 'Nutritious food',
    shadowColor: 'rgba(76, 175, 80, 0.3)',
    accentColor: '#81C784'
  },
  {
    id: 'junk',
    title: 'No Junk',
    color: 'brown',
    hex: '#795548',
    iconName: 'Ban',
    description: 'Avoid fast food',
    shadowColor: 'rgba(121, 85, 72, 0.3)',
    accentColor: '#A1887F'
  },
  {
    id: 'sugar',
    title: 'No Sugar',
    color: 'gray',
    hex: '#757575',
    iconName: 'CandyOff',
    description: 'Skip sweets',
    shadowColor: 'rgba(117, 117, 117, 0.3)',
    accentColor: '#9E9E9E'
  }
];

export const MOCK_WEIGHT_DATA: WeightEntry[] = [
  { date: 'Oct 02', weight: 85.0 },
  { date: 'Oct 09', weight: 84.2 },
  { date: 'Oct 16', weight: 83.8 },
  { date: 'Oct 23', weight: 84.0 },
  { date: 'Oct 30', weight: 83.1 },
  { date: 'Nov 06', weight: 82.5 },
  { date: 'Nov 13', weight: 81.8 },
].map((entry, index, array) => {
  if (index === 0) return { ...entry, diff: 0, id: 1000 + index };
  const prev = array[index - 1];
  return { ...entry, diff: Number((entry.weight - prev.weight).toFixed(1)), id: 1000 + index };
});

export const BADGES: Badge[] = [
  { id: '1', name: 'First Steps', description: 'Complete your first day', icon: 'Flame', unlocked: false, color: 'text-orange-500' },
  { id: '2', name: 'Hydration Master', description: '30 days of water', icon: 'Droplets', unlocked: false, color: 'text-blue-500' },
  { id: '3', name: 'Week Warrior', description: '7 day streak', icon: 'Trophy', unlocked: false, color: 'text-yellow-500' },
  { id: '4', name: 'Goal Crusher', description: 'Reach goal weight', icon: 'Target', unlocked: false, color: 'text-red-500' },
  { id: '5', name: 'Speedrun', description: 'Complete all habits in one day', icon: 'Zap', unlocked: false, color: 'text-purple-500' },
  { id: '6', name: 'Consistent', description: '14 day streak', icon: 'CalendarCheck', unlocked: false, color: 'text-green-500' },
];

export const MOCK_FRIENDS: Friend[] = [
  { id: 'f1', name: 'Sophie', avatarSeed: 'Sophie', xp: 2450 },
  { id: 'f2', name: 'Marc', avatarSeed: 'Marc', xp: 1890 },
  { id: 'f3', name: 'Julie', avatarSeed: 'Julie', xp: 1200 },
  { id: 'f4', name: 'Thomas', avatarSeed: 'Thomas', xp: 3100 },
  { id: 'f5', name: 'Emma', avatarSeed: 'Emma', xp: 850 },
];

export const MOTIVATIONAL_QUOTES = [
  "Believe you can and you're halfway there.",
  "It does not matter how slowly you go as long as you do not stop.",
  "Your only limit is your mind.",
  "Don't stop when you're tired. Stop when you're done.",
  "The hard days are what make you stronger.",
  "Small steps every day add up to big results.",
  "You don't have to be great to start, but you have to start to be great."
];

export const ICON_MAP: Record<string, React.FC<any>> = {
  Droplets, Footprints, Carrot, Dumbbell, Salad, Ban, CandyOff, Flame, Trophy, Target, Zap, CalendarCheck, Share2
};

export const LEVELS = [0, 100, 300, 600, 1000, 1500, 2100];

// Theme Definitions (RGB values for Tailwind variables)
export const THEMES: Record<ThemeOption, { primary: string; light: string; dark: string; bg: string }> = {
  orange: {
    primary: '255 107 53', // #FF6B35
    light: '255 165 0',    // #FFA500
    dark: '232 90 45',     // #E85A2D
    bg: '255 248 240',     // #FFF8F0
  },
  blue: {
    primary: '59 130 246', // #3B82F6
    light: '96 165 250',   // #60A5FA
    dark: '37 99 235',     // #2563EB
    bg: '239 246 255',     // #EFF6FF
  },
  purple: {
    primary: '147 51 234', // #9333EA
    light: '168 85 247',   // #A855F7
    dark: '126 34 206',    // #7E22CE
    bg: '250 245 255',     // #FAF5FF
  },
  green: {
    primary: '34 197 94',  // #22C55E
    light: '74 222 128',   // #4ADE80
    dark: '21 128 61',     // #15803D
    bg: '240 253 244',     // #F0FDF4
  },
  pink: {
    primary: '236 72 153', // #EC4899
    light: '244 114 182',  // #F472B6
    dark: '219 39 119',    // #DB2777
    bg: '253 242 248',     // #FDF2F8
  }
};