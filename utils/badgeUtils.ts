import { User, Badge, HistoryEntry, WeightEntry } from '../types';
import { BADGES } from '../constants';

interface BadgeCalculationData {
  user: User;
  history: HistoryEntry[];
  completedHabits: string[];
  habitStreaks: Record<string, number>;
  weightHistory: WeightEntry[];
}

export function calculateBadges(data: BadgeCalculationData): Badge[] {
  const { user, history, completedHabits, habitStreaks, weightHistory } = data;

  return BADGES.map(badge => {
    let unlocked = false;

    switch (badge.id) {
      case '1': // First Steps - Complete your first day (70% of habits)
        unlocked = checkFirstSteps(user, history, completedHabits);
        break;

      case '2': // Hydration Master - 30 days of water habit
        unlocked = habitStreaks['water'] >= 30;
        break;

      case '3': // Week Warrior - 7 day streak
        unlocked = user.streak >= 7;
        break;

      case '4': // Goal Crusher - Reach goal weight
        unlocked = checkGoalCrusher(user, weightHistory);
        break;

      case '5': // Speedrun - All habits completed (at least one perfect day)
        unlocked = checkSpeedrun(user, history, completedHabits);
        break;

      case '6': // Consistent - 14 day streak
        unlocked = user.streak >= 14;
        break;

      default:
        unlocked = false;
    }

    return {
      ...badge,
      unlocked
    };
  });
}

function checkFirstSteps(user: User, history: HistoryEntry[], completedHabits: string[]): boolean {
  const activeCount = user.activeHabits.length;
  const threshold = Math.ceil(activeCount * 0.7);

  const todayCount = completedHabits.length;
  if (todayCount >= threshold) {
    return true;
  }

  const hasCompletedDay = history.some(entry => {
    return entry.completedHabits.length >= threshold;
  });

  return hasCompletedDay;
}

function checkGoalCrusher(user: User, weightHistory: WeightEntry[]): boolean {
  if (!user.currentWeight || !user.goalWeight) return false;

  if (weightHistory.length === 0) {
    return user.currentWeight <= user.goalWeight;
  }

  const latestWeight = weightHistory[weightHistory.length - 1];
  return latestWeight.weight <= user.goalWeight;
}

function checkSpeedrun(user: User, history: HistoryEntry[], completedHabits: string[]): boolean {
  const activeCount = user.activeHabits.length;

  const todayPerfect = completedHabits.length === activeCount && activeCount > 0;
  if (todayPerfect) {
    return true;
  }

  const hasPerfectDay = history.some(entry => {
    return entry.completedHabits.length === activeCount && activeCount > 0;
  });

  return hasPerfectDay;
}
