import React, { useEffect } from 'react';
import { Flame, X } from 'lucide-react';

interface CelebrationScreenProps {
  streak: number;
  currentDayOfWeek: number; // 0 = Sunday, 6 = Saturday
  completedDays: boolean[]; // Array of 7 booleans for last 7 days (Sun-Sat)
  onClose: () => void;
  reduceMotion?: boolean;
}

const CelebrationScreen: React.FC<CelebrationScreenProps> = ({
  streak,
  currentDayOfWeek,
  completedDays,
  onClose,
  reduceMotion = false,
}) => {
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 6000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6"
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-brand-cardDark rounded-3xl p-8 shadow-2xl relative max-w-md w-full ${
          reduceMotion ? '' : 'animate-pop'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        </button>

        {/* Motivational Message */}
        <div className="text-center mb-6">
          <h2 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">
            A streak is born! Train every day to build a habit.
          </h2>
        </div>

        {/* Fire Icon with Glow */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div
              className={`absolute inset-0 rounded-full blur-2xl opacity-30 ${
                reduceMotion ? '' : 'animate-pulse-slow'
              }`}
              style={{
                backgroundColor: 'rgb(var(--color-brand-primary))',
              }}
            />
            <Flame
              className={`w-32 h-32 relative z-10 ${reduceMotion ? '' : 'animate-pulse-slow'}`}
              style={{
                color: 'rgb(var(--color-brand-primary))',
                fill: 'rgb(var(--color-brand-light))',
                filter: 'drop-shadow(0 4px 20px rgba(var(--color-brand-primary), 0.4))',
              }}
            />
          </div>
        </div>

        {/* Streak Counter */}
        <div className="text-center mb-8">
          <div
            className="text-8xl font-black mb-2"
            style={{
              color: 'rgb(var(--color-brand-primary))',
            }}
          >
            {streak}
          </div>
          <p
            className="text-3xl font-bold"
            style={{
              color: 'rgb(var(--color-brand-primary))',
            }}
          >
            day{streak !== 1 ? 's' : ''} !
          </p>
        </div>

        {/* Weekly Calendar */}
        <div className="space-y-3">
          <div className="flex justify-center gap-2">
            {dayLabels.map((label, index) => (
              <div key={index} className="text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase mb-2">
                  {label}
                </p>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-2">
            {completedDays.map((completed, index) => {
              const isToday = index === currentDayOfWeek;
              const isFuture = !isToday && (
                (currentDayOfWeek < index && index - currentDayOfWeek <= 6) ||
                (currentDayOfWeek > index && currentDayOfWeek - index > 0)
              );

              return (
                <div
                  key={index}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    completed && isToday
                      ? 'border-4 shadow-lg'
                      : completed
                      ? 'bg-gray-200 dark:bg-gray-700'
                      : 'bg-gray-100 dark:bg-gray-800'
                  } ${isFuture ? 'opacity-30' : ''}`}
                  style={
                    completed && isToday
                      ? {
                          backgroundColor: 'rgb(var(--color-brand-primary))',
                          borderColor: 'rgb(var(--color-brand-light))',
                        }
                      : {}
                  }
                >
                  {completed && (
                    <svg
                      className="w-6 h-6"
                      style={{
                        color: isToday
                          ? 'white'
                          : 'rgb(var(--color-brand-primary))',
                      }}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Encouragement Text */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
            Keep going! Complete your missions tomorrow to continue your streak.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CelebrationScreen;
