import React from 'react';
import { User } from '../types';
import { HABITS, ICON_MAP } from '../constants';
import { Flame, Trophy, TrendingUp, Calendar, Zap } from 'lucide-react';

interface DailyEngagementScreenProps {
  user: User;
  yesterdayPerfect: boolean;
  consistencyScore: number;
  onStart: () => void;
  onRemindLater: () => void;
}

const DailyEngagementScreen: React.FC<DailyEngagementScreenProps> = ({
  user,
  yesterdayPerfect,
  consistencyScore,
  onStart,
  onRemindLater
}) => {
  const reduceMotion = user.notifications.reduceMotion;
  const activeHabits = HABITS.filter(h => user.activeHabits.includes(h.id));

  const getMotivationalMessage = () => {
    if (yesterdayPerfect && user.streak > 1) {
      return {
        title: "Keep your streak going!",
        subtitle: `You completed 7/7 missions yesterday. Your ${user.streak}-day streak is amazing!`,
        icon: Flame,
        color: '#FF6B35'
      };
    }

    if (user.streak >= 7) {
      return {
        title: `${user.streak}-day streak!`,
        subtitle: "You're on fire! Keep it up to become unstoppable.",
        icon: Flame,
        color: '#FF6B35'
      };
    }

    if (consistencyScore >= 80) {
      return {
        title: "You're amazing!",
        subtitle: `${consistencyScore}% completion this week. Keep up the momentum!`,
        icon: Trophy,
        color: '#FFC107'
      };
    }

    if (consistencyScore >= 50) {
      return {
        title: "Great pace!",
        subtitle: "You're making progress. Every day counts toward your goal.",
        icon: TrendingUp,
        color: '#4CAF50'
      };
    }

    return {
      title: "Fresh start!",
      subtitle: "Today is a new opportunity to progress toward your goal.",
      icon: Zap,
      color: '#2196F3'
    };
  };

  const message = getMotivationalMessage();
  const MessageIcon = message.icon;

  const getDaysActive = () => {
    if (!user.joinedDate) return 0;
    const joinDate = new Date(user.joinedDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - joinDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysActive = getDaysActive();

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4 sm:p-0">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>

      <div className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden animate-pop max-h-[90vh] overflow-y-auto">

        {/* Header Section */}
        <div className="relative bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-800 px-4 sm:px-6 py-6 sm:py-8 text-center">
          <div className={`inline-flex items-center justify-center w-20 h-20 bg-white dark:bg-gray-900 rounded-full shadow-lg mb-4 ${reduceMotion ? '' : 'animate-bounce-short'}`}>
            <MessageIcon size={40} style={{ color: message.color }} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-gray-800 dark:text-white mb-2">
            {message.title}
          </h1>

          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed max-w-sm mx-auto">
            {message.subtitle}
          </p>

          {/* Stats Row */}
          <div className="flex justify-center gap-4 sm:gap-6 mt-6 flex-wrap">
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1 text-orange-500 font-bold text-lg sm:text-xl">
                <Flame size={20} />
                <span>{user.streak}</span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">days</span>
            </div>

            <div className="w-px bg-gray-300 dark:bg-gray-600"></div>

            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1 text-purple-500 font-bold text-lg sm:text-xl">
                <Trophy size={20} />
                <span>{user.level}</span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">level</span>
            </div>

            <div className="w-px bg-gray-300 dark:bg-gray-600"></div>

            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1 text-blue-500 font-bold text-lg sm:text-xl">
                <Calendar size={20} />
                <span>{daysActive}</span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">days active</span>
            </div>
          </div>
        </div>

        {/* Missions Section */}
        <div className="px-4 sm:px-6 py-4 sm:py-6">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <span>Today's missions</span>
            <span className="text-sm font-normal text-gray-500 dark:text-gray-400">({activeHabits.length}/7)</span>
          </h2>

          <div className="grid grid-cols-4 gap-3 mb-6">
            {activeHabits.slice(0, 7).map((habit) => {
              const Icon = ICON_MAP[habit.iconName];
              const customName = user.customHabitNames?.[habit.id];

              return (
                <div key={habit.id} className="flex flex-col items-center">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-md transition-transform hover:scale-105"
                    style={{
                      backgroundColor: `${habit.hex}15`,
                      border: `2px solid ${habit.hex}30`
                    }}
                  >
                    <Icon size={24} style={{ color: habit.hex }} />
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400 mt-1 text-center line-clamp-1">
                    {customName || habit.title}
                  </span>
                </div>
              );
            })}

            {activeHabits.length < 7 && (
              <div className="flex flex-col items-center opacity-30">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600">
                  <span className="text-2xl">+</span>
                </div>
                <span className="text-xs text-gray-400 mt-1">Add</span>
              </div>
            )}
          </div>

          {/* Encouragement Message */}
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-2xl p-4 mb-6 border border-orange-200 dark:border-orange-800">
            <p className="text-sm text-gray-700 dark:text-gray-300 text-center leading-relaxed">
              {consistencyScore >= 80
                ? "You're on the right track! Every habit brings you closer to your weight goal."
                : consistencyScore >= 50
                ? "Keep it up! Consistency is the key to success."
                : "Every small step counts. Start with one mission and build on that victory!"}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={onStart}
              className={`w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold text-lg py-3 sm:py-4 px-4 sm:px-6 rounded-2xl shadow-lg hover:shadow-xl transform transition-all active:scale-95 ${reduceMotion ? '' : 'hover:scale-[1.02]'}`}
            >
              Let's go!
            </button>

            <button
              onClick={onRemindLater}
              className="w-full bg-transparent text-gray-500 dark:text-gray-400 font-semibold text-sm py-3 px-4 sm:px-6 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Remind me later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyEngagementScreen;
