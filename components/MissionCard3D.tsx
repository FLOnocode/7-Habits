import React, { useState } from 'react';
import {
  RadialBarChart,
  RadialBar,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  ResponsiveContainer,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface Stat {
  label: string;
  value: string;
}

export type ChartType = 'line' | 'bar' | 'doughnut';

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
  initialChartType?: ChartType;
  onChartTypeChange?: (type: ChartType) => void;
}

const MissionCard3D: React.FC<MissionCard3DProps> = ({
  title,
  description,
  progress,
  status,
  stats,
  color,
  chartData,
  initialChartType = 'line',
  onChartTypeChange,
}) => {
  const [chartType, setChartType] = useState<ChartType>(initialChartType);

  const handleChartTypeChange = (newType: ChartType) => {
    setChartType(newType);
    onChartTypeChange?.(newType);
  };

  const renderChart = () => {
    if (!chartData) return null;

    const { data } = chartData;

    switch (chartType) {
      case 'line':
        return (
          <div>
            <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase">7-Day Trend</h4>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={data} margin={{ top: 5, right: 10, left: -30, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#374151' }}
                  stroke="#6b7280"
                />
                <YAxis
                  domain={[0, 1]}
                  ticks={[0, 1]}
                  tickFormatter={(value) => value === 1 ? 'Done' : 'Miss'}
                  tick={{ fontSize: 11, fill: '#374151' }}
                  stroke="#6b7280"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '12px',
                    padding: '8px 12px',
                  }}
                  formatter={(value) => [value === 1 ? 'Completed' : 'Missed', '']}
                  labelFormatter={(label) => `Day: ${label}`}
                />
                <Line
                  type="stepAfter"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={3}
                  dot={{ fill: color, r: 6, strokeWidth: 2, stroke: 'white' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );

      case 'bar':
        return (
          <div>
            <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase">Weekly Completions</h4>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={data} margin={{ top: 5, right: 10, left: -30, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#374151' }}
                  stroke="#6b7280"
                />
                <YAxis
                  domain={[0, 1]}
                  ticks={[0, 1]}
                  tickFormatter={(value) => value === 1 ? 'Yes' : 'No'}
                  tick={{ fontSize: 11, fill: '#374151' }}
                  stroke="#6b7280"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '12px',
                    padding: '8px 12px',
                  }}
                  formatter={(value) => [value === 1 ? 'Completed' : 'Missed', '']}
                  labelFormatter={(label) => `${label}`}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.value === 1 ? color : '#e5e7eb'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'doughnut':
        const completed = data.filter((d: any) => d.value === 1).length;
        const total = data.length;
        const completionPercent = Math.round((completed / total) * 100);
        const pieData = [
          { name: 'Completed', value: completed, fill: color },
          { name: 'Remaining', value: total - completed, fill: '#d1d5db' },
        ];

        return (
          <div>
            <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase">Weekly Summary</h4>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '12px',
                    padding: '8px 12px',
                  }}
                  formatter={(value) => [`${value} day${value > 1 ? 's' : ''}`, '']}
                />
                <text
                  x="50%"
                  y="50%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{
                    fontSize: '24px',
                    fontWeight: 'bold',
                    fill: color,
                  }}
                >
                  {completionPercent}%
                </text>
              </PieChart>
            </ResponsiveContainer>
            <p className="text-center text-xs text-gray-700 dark:text-gray-300 mt-2 font-semibold">
              {completed} of {total} days completed
            </p>
          </div>
        );

      default:
        return null;
    }
  };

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
        {chartData && (
          <>
            <div className="mb-4 bg-white/90 dark:bg-black/30 rounded-2xl p-4 backdrop-blur-sm border border-gray-200 dark:border-white/10">
              {renderChart()}
            </div>

            {/* Chart Type Selector */}
            <div className="mb-6 flex gap-3 justify-center">
              <button
                onClick={() => handleChartTypeChange('line')}
                className={`
                  flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200
                  ${chartType === 'line'
                    ? 'text-white shadow-lg scale-105'
                    : 'bg-white/80 dark:bg-black/30 text-gray-700 dark:text-gray-300 hover:bg-white/90 border border-gray-200 dark:border-white/10'
                  }
                `}
                style={{
                  backgroundColor: chartType === 'line' ? color : undefined,
                }}
              >
                Trend
              </button>
              <button
                onClick={() => handleChartTypeChange('bar')}
                className={`
                  flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200
                  ${chartType === 'bar'
                    ? 'text-white shadow-lg scale-105'
                    : 'bg-white/80 dark:bg-black/30 text-gray-700 dark:text-gray-300 hover:bg-white/90 border border-gray-200 dark:border-white/10'
                  }
                `}
                style={{
                  backgroundColor: chartType === 'bar' ? color : undefined,
                }}
              >
                Bars
              </button>
              <button
                onClick={() => handleChartTypeChange('doughnut')}
                className={`
                  flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200
                  ${chartType === 'doughnut'
                    ? 'text-white shadow-lg scale-105'
                    : 'bg-white/80 dark:bg-black/30 text-gray-700 dark:text-gray-300 hover:bg-white/90 border border-gray-200 dark:border-white/10'
                  }
                `}
                style={{
                  backgroundColor: chartType === 'doughnut' ? color : undefined,
                }}
              >
                Summary
              </button>
            </div>
          </>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white/90 dark:bg-black/30 backdrop-blur-sm rounded-xl p-3 border border-gray-200 dark:border-white/20"
            >
              <p className="text-xs text-gray-700 dark:text-gray-300 font-bold uppercase mb-1">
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
