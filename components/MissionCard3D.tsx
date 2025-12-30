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

export type ChartType = 'line' | 'bar' | 'radial' | 'doughnut';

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
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={`${color}40`} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                stroke={`${color}80`}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke={`${color}80`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: color,
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
                formatter={(value) => [`${value}%`, 'Rate']}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={3}
                dot={{ fill: color, r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={`${color}40`} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                stroke={`${color}80`}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke={`${color}80`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: color,
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
                formatter={(value) => [value === 1 ? 'Completed' : 'Missed', 'Status']}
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
        );

      case 'radial':
        return (
          <ResponsiveContainer width="100%" height={180}>
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="40%"
              outerRadius="80%"
              data={data}
              startAngle={90}
              endAngle={-270}
            >
              <RadialBar
                background
                dataKey="value"
                cornerRadius={10}
                fill={color}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: color,
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
                formatter={(value) => [`${value}%`, 'Progress']}
              />
            </RadialBarChart>
          </ResponsiveContainer>
        );

      case 'doughnut':
        return (
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={index === 0 ? color : `${color}40`}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: color,
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
                formatter={(value) => `${value}%`}
              />
            </PieChart>
          </ResponsiveContainer>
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
            <div className="mb-4 bg-white/50 dark:bg-black/10 rounded-2xl p-4 backdrop-blur-sm">
              {renderChart()}
            </div>

            {/* Chart Type Selector */}
            <div className="mb-6 flex gap-2 justify-center flex-wrap">
              {(['line', 'bar', 'radial', 'doughnut'] as ChartType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleChartTypeChange(type)}
                  className={`
                    px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all duration-200
                    ${chartType === type
                      ? 'text-white shadow-lg'
                      : 'bg-white/40 text-gray-700 dark:text-gray-300 hover:bg-white/60'
                    }
                  `}
                  style={{
                    backgroundColor: chartType === type ? color : undefined,
                  }}
                >
                  {type === 'doughnut' ? '◯' : type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </>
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
