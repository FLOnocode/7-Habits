import React from 'react';
import {
  RadialBarChart,
  RadialBar,
  BarChart,
  Bar,
  LineChart,
  Line,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface Stat {
  label: string;
  value: string;
}

interface MissionCard3DProps {
  title: string;
  description: string;
  progress: number;
  status: 'active' | 'completed' | 'locked';
  stats: Stat[];
  chart?: React.ReactNode;
  color: string;
}

const MissionCard3D: React.FC<MissionCard3DProps> = ({
  title,
  description,
  progress,
  status,
  stats,
  chart,
  color,
}) => {
  return (
    <div
      className="relative rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 hover:scale-105"
      style={{
        background: `linear-gradient(135deg, ${color}15, ${color}05)`,
        border: `2px solid ${color}30`,
      }}
    >
      {/* Header with gradient */}
      <div
        className="p-6 pb-4 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color}, ${color}dd)`,
        }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="text-white font-extrabold text-xl mb-1">{title}</h3>
              <p className="text-white/80 text-sm font-medium">{description}</p>
            </div>

            {status === 'completed' && (
              <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                <span className="text-white text-xs font-bold">✓ Done</span>
              </div>
            )}

            {status === 'locked' && (
              <div className="bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full">
                <span className="text-white text-xs font-bold">🔒 Locked</span>
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-white/90 text-xs font-bold mb-2">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 bg-black/20 rounded-full overflow-hidden backdrop-blur-sm">
              <div
                className="h-full bg-white rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 pt-4">
        {/* Chart Section */}
        {chart && (
          <div className="mb-6 bg-white/50 dark:bg-black/10 rounded-2xl p-4 backdrop-blur-sm">
            {chart}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3 border border-white/40"
            >
              <p className="text-xs text-gray-600 dark:text-gray-400 font-bold uppercase mb-1">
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
      </div>

      {/* Shine effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none rounded-3xl" />
    </div>
  );
};

export default MissionCard3D;
