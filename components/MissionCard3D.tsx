import React from 'react';
import { IconWrapper } from './IconWrapper';
import { LucideIcon } from 'lucide-react';

interface Stat {
  label: string;
  value: string;
}

interface ChartData {
  type: 'trend' | 'weekly' | 'completion';
  data: any[];
}

interface MissionCard3DProps {
  title: string;
  description: string;
  progress: number;
  status: 'active' | 'completed' | 'locked';
  stats: Stat[];
  color: string;
  chartData?: ChartData;
  icon?: LucideIcon;
  onToggle?: () => void;
}

const MissionCard3D: React.FC<MissionCard3DProps> = ({
  title,
  description,
  progress,
  status,
  stats,
  color,
  chartData,
  icon: Icon,
  onToggle,
}) => {
  // Calculate trend emoji based on performance
  const getTrendData = () => {
    if (!chartData) {
      return { emoji: '📊', message: 'Continue comme ça!', trend: 'stable' };
    }

    const data = chartData.data || [];
    const completed = data.filter((d: any) => d.value === 1).length;
    const total = data.length;
    const completionRate = total > 0 ? (completed / total) * 100 : 0;

    // Determine emoji and message based on performance
    if (completionRate === 100) {
      return {
        emoji: '🔥',
        message: 'Zéro erreur. Avoue que tu as des superpouvoirs.',
        trend: 'excellent'
      };
    } else if (completionRate >= 85) {
      return {
        emoji: '⭐',
        message: 'Incroyable! Continue comme ça!',
        trend: 'great'
      };
    } else if (completionRate >= 70) {
      return {
        emoji: '💪',
        message: 'Bien joué! Tu progresses!',
        trend: 'good'
      };
    } else if (completionRate >= 50) {
      return {
        emoji: '📈',
        message: 'Chaque jour compte. Tu peux le faire!',
        trend: 'improving'
      };
    } else {
      return {
        emoji: '🎯',
        message: 'Nouveau départ! Commence maintenant!',
        trend: 'start'
      };
    }
  };

  const trendData = getTrendData();

  return (
    <div className="bg-white dark:bg-brand-cardDark rounded-3xl overflow-hidden shadow-xl transition-all duration-300 animate-pop">
      {/* Hero Section with Icon */}
      <div className="bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-brand-cardDark pt-8 pb-6">
        {/* Motivational Title */}
        <div className="text-center mb-6 px-6">
          <h2 className="text-2xl font-black text-gray-800 dark:text-white mb-2">
            {trendData.message}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{description}</p>
        </div>

        {/* Mission Icon with Trend Emoji */}
        <div className="flex justify-center items-center mb-4 relative">
          {Icon && (
            <div className="relative">
              <IconWrapper
                icon={Icon}
                color={color}
                size="xl"
                variant="3d"
                isCompleted={status === 'completed'}
                animate={true}
              />
              {/* Trend Emoji Badge */}
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg border-4 border-white dark:border-brand-cardDark">
                <span className="text-2xl">{trendData.emoji}</span>
              </div>
            </div>
          )}
        </div>

        {/* Mission Title */}
        <h3 className="text-center text-xl font-extrabold text-gray-800 dark:text-white px-6">
          {title}
        </h3>
      </div>

      {/* Stats Cards - Duolingo Style */}
      <div className="px-6 pb-6 space-y-3">
        {/* Main Stats - 3 Cards Horizontally */}
        <div className="grid grid-cols-3 gap-3">
          {stats.slice(0, 3).map((stat, index) => {
            // Determine icon/emoji for each stat
            let statEmoji = '📊';
            if (stat.label.toLowerCase().includes('rate')) statEmoji = '🎯';
            if (stat.label.toLowerCase().includes('streak')) statEmoji = '🔥';
            if (stat.label.toLowerCase().includes('total')) statEmoji = '✅';

            return (
              <div
                key={index}
                className="rounded-2xl p-4 border-2 shadow-sm transition-transform hover:scale-105"
                style={{
                  backgroundColor: `${color}10`,
                  borderColor: `${color}40`,
                }}
              >
                <div className="flex flex-col items-center text-center">
                  <span className="text-2xl mb-1">{statEmoji}</span>
                  <p
                    className="text-2xl font-black mb-1"
                    style={{ color }}
                  >
                    {stat.value}
                  </p>
                  <p className="text-[10px] text-gray-600 dark:text-gray-400 font-bold uppercase tracking-wide">
                    {stat.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Additional Stats if any */}
        {stats.length > 3 && (
          <div className="grid grid-cols-2 gap-3">
            {stats.slice(3).map((stat, index) => (
              <div
                key={index}
                className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700"
              >
                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase mb-1">
                  {stat.label}
                </p>
                <p
                  className="text-lg font-extrabold"
                  style={{ color }}
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Action Button */}
        {onToggle && (
          <button
            onClick={onToggle}
            className="w-full bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-white font-bold py-4 px-6 rounded-2xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-300 border-2 border-gray-200 dark:border-gray-700 mt-3"
          >
            {status === 'completed' ? 'Marquer comme incomplet' : 'Compléter la mission'}
          </button>
        )}
      </div>
    </div>
  );
};

export default MissionCard3D;
