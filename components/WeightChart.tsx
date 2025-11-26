
import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { User, WeightEntry } from '../types';
import { X, Check, TrendingDown, Calendar, ZoomIn, Activity, Trash2, Lightbulb, Scale } from 'lucide-react';

interface WeightChartProps {
  user: User;
  weightHistory: WeightEntry[];
  onAddWeight: (weight: number) => void;
  onDeleteWeight: (date: number) => void;
}

const HEALTH_TIPS = [
    "Drinking water before meals can help you feel fuller.",
    "Sleep is crucial! Aim for 7-8 hours to help weight regulation.",
    "Protein at breakfast can reduce cravings later in the day.",
    "Walking just 30 mins a day burns ~150 calories.",
    "Fiber-rich foods keep you satisfied longer.",
    "Don't drink your calories! Watch out for sugary sodas.",
    "Consistency > Intensity. Keep showing up!"
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isLoss = data.diff < 0;
    const isGain = data.diff > 0;
    
    return (
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-xl border-none outline-none">
        <p className="font-bold text-gray-700 dark:text-gray-200 mb-1">{label}</p>
        <p className="text-2xl font-extrabold text-brand-orange">
          {data.weight} <span className="text-sm text-gray-400 font-medium">kg</span>
        </p>
        {data.diff !== 0 && (
          <p className={`text-sm font-bold mt-1 ${isLoss ? 'text-green-500' : isGain ? 'text-red-500' : 'text-gray-400'}`}>
            {isLoss ? '↓' : '↑'} {Math.abs(data.diff)} kg
          </p>
        )}
      </div>
    );
  }
  return null;
};

const CustomDot = (props: any) => {
  const { cx, cy, payload } = props;
  const isLoss = payload.diff < 0;
  
  return (
    <svg x={cx - 6} y={cy - 6} width={12} height={12} fill="white" viewBox="0 0 12 12">
      <circle cx="6" cy="6" r="6" fill="currentColor" className="text-white dark:text-gray-800" stroke={isLoss ? "#4CAF50" : "#FF6B35"} strokeWidth="3" />
    </svg>
  );
};

const WeightChart: React.FC<WeightChartProps> = ({ user, weightHistory, onAddWeight, onDeleteWeight }) => {
  const [isLogging, setIsLogging] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [timeRange, setTimeRange] = useState<'1M' | '3M' | 'ALL'>('ALL');

  const hasData = weightHistory.length > 0;

  // Calculations
  const startEntry = hasData ? weightHistory[0] : null;
  const currentEntry = hasData ? weightHistory[weightHistory.length - 1] : null;

  const startWeight = startEntry?.weight || user.currentWeight || 0;
  const currentWeight = currentEntry?.weight || user.currentWeight || 0;
  const totalLoss = (startWeight - currentWeight).toFixed(1);
  const isTotalLoss = Number(totalLoss) > 0;
  
  // Calculate specific "This Week" change (Last entry - Previous entry)
  const getWeeklyChange = () => {
      if (weightHistory.length < 2) return 0;
      const prev = weightHistory[weightHistory.length - 2];
      const diff = currentWeight - prev.weight;
      return diff;
  };

  const weeklyChange = getWeeklyChange();
  const isWeeklyLoss = weeklyChange < 0;
  
  // Calculate Average Weekly Loss
  const getProjectedData = () => {
    if (weightHistory.length < 2) return { avgLoss: 0, estimatedDate: 'Collecting Data...' };

    const weeksActive = Math.max(1, weightHistory.length - 1); 
    const avgLossPerWeek = (startWeight - currentWeight) / weeksActive;

    let estimatedDate = 'N/A';
    if (avgLossPerWeek > 0.1 && user.goalWeight < currentWeight) {
        const remaining = currentWeight - user.goalWeight;
        const weeksLeft = remaining / avgLossPerWeek;
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + (weeksLeft * 7));
        estimatedDate = targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } else if (currentWeight <= user.goalWeight) {
        estimatedDate = 'Goal Reached! 🎉';
    } else {
        estimatedDate = 'Keep pushing!';
    }

    return { 
        avgLoss: avgLossPerWeek, 
        estimatedDate 
    };
  };

  const { avgLoss, estimatedDate } = getProjectedData();

  const getFilteredHistory = () => {
      if (timeRange === 'ALL') return weightHistory;
      if (timeRange === '1M') return weightHistory.slice(-5); // Last 5 weeks approx
      if (timeRange === '3M') return weightHistory.slice(-13); // Last 13 weeks approx
      return weightHistory;
  };
  
  const filteredData = getFilteredHistory();
  const randomTip = HEALTH_TIPS[Math.floor(Math.random() * HEALTH_TIPS.length)];

  const handleSubmit = () => {
    if (newWeight && !isNaN(Number(newWeight))) {
        onAddWeight(Number(newWeight));
        setIsLogging(false);
        setNewWeight('');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto pb-24 p-6 bg-brand-bg dark:bg-brand-darkBg transition-colors duration-300">
      <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-extrabold text-gray-800 dark:text-white">Weekly Weigh-In</h1>
      </div>

      {/* Summary Card */}
      <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-lg mb-8 flex items-center justify-between border-l-8 border-brand-orange transition-colors">
        <div>
          <p className="text-gray-400 font-medium text-sm uppercase tracking-wide">Current Weight</p>
          <div className="flex items-baseline gap-2 mb-1">
            <h2 className="text-4xl font-extrabold text-gray-800 dark:text-white">{currentWeight}</h2>
            <span className="text-gray-500 dark:text-gray-400 font-bold">kg</span>
          </div>
          <div className={`text-xs font-bold px-2 py-0.5 rounded-lg inline-block ${isTotalLoss ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
               {isTotalLoss ? 'Lost' : 'Change'}: {totalLoss} kg
          </div>
        </div>
        <div className="text-right">
           <p className="text-gray-400 font-medium text-sm">Target</p>
           <p className="text-xl font-bold text-brand-orange">{user.goalWeight} kg</p>
           <p className="text-[10px] text-gray-400 mt-1">Start: {startWeight}</p>
        </div>
      </div>

      {/* Chart Container */}
      <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-lg h-auto w-full mb-6 transition-colors">
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-700 dark:text-gray-300">Progress History</h3>

            {hasData && (
              <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                  {(['1M', '3M', 'ALL'] as const).map(range => (
                      <button
                          key={range}
                          onClick={() => setTimeRange(range)}
                          className={`text-xs font-bold px-3 py-1 rounded-md transition-all ${timeRange === range ? 'bg-white dark:bg-gray-600 text-brand-orange shadow-sm' : 'text-gray-400'}`}
                      >
                          {range}
                      </button>
                  ))}
              </div>
            )}
        </div>

        <div className="w-full h-64">
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-gray-700" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  domain={['dataMin - 1', 'dataMax + 1']}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#FF6B35', strokeWidth: 2, strokeDasharray: '5 5' }} />
                <ReferenceLine y={user.goalWeight} stroke="#4CAF50" strokeDasharray="3 3" label={{ position: 'right',  value: 'Goal', fill: '#4CAF50', fontSize: 10 }} />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#FF6B35"
                  strokeWidth={4}
                  dot={<CustomDot />}
                  activeDot={{ r: 8, strokeWidth: 0, fill: '#FF6B35' }}
                  animationDuration={1500}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Scale size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
              <p className="text-gray-500 dark:text-gray-400 font-medium mb-2">No weight data yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-500">Start tracking by logging your first weight below</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white dark:bg-brand-cardDark p-5 rounded-2xl shadow-sm transition-colors">
            <div className="text-2xl mb-2 text-brand-orange"><TrendingDown /></div>
            <p className="text-xs text-gray-400 font-bold uppercase">Avg. Loss/Week</p>
            <p className="text-lg font-bold text-gray-800 dark:text-white">{Number(avgLoss).toFixed(2)} kg</p>
        </div>
        <div className="bg-white dark:bg-brand-cardDark p-5 rounded-2xl shadow-sm transition-colors">
            <div className={`text-2xl mb-2 ${isWeeklyLoss ? 'text-green-500' : 'text-red-500'}`}><Activity /></div>
            <p className="text-xs text-gray-400 font-bold uppercase">This Week</p>
            <p className={`text-lg font-bold ${isWeeklyLoss ? 'text-green-600' : 'text-red-500'}`}>
                {Number(weeklyChange) > 0 ? '+' : ''}{Number(weeklyChange).toFixed(1)} kg
            </p>
        </div>
        <div className="col-span-2 bg-white dark:bg-brand-cardDark p-5 rounded-2xl shadow-sm transition-colors flex items-center justify-between">
            <div>
                <div className="text-2xl mb-2 text-green-500"><Calendar /></div>
                <p className="text-xs text-gray-400 font-bold uppercase">Goal Estimate</p>
                <p className="text-lg font-bold text-gray-800 dark:text-white truncate">{estimatedDate}</p>
            </div>
            {Number(avgLoss) > 0 && <div className="text-4xl">🏁</div>}
        </div>
      </div>

       {/* Health Tip */}
       <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-4 rounded-2xl mb-6 flex gap-3">
           <div className="text-blue-500 shrink-0 mt-1"><Lightbulb size={20} /></div>
           <div>
               <p className="text-xs font-bold text-blue-400 uppercase mb-1">Tip of the day</p>
               <p className="text-sm font-medium text-gray-700 dark:text-gray-300 leading-snug">{randomTip}</p>
           </div>
       </div>

      <button 
        onClick={() => setIsLogging(true)}
        className="w-full mb-8 bg-brand-orange hover:bg-brand-dark text-white font-bold py-4 rounded-xl shadow-lg transition transform active:scale-95 flex items-center justify-center gap-2"
      >
        <span>+ Log Today's Weight</span>
      </button>

      {/* History Log */}
      {hasData && (
        <div className="mb-8">
            <h3 className="font-bold text-gray-700 dark:text-gray-300 mb-4 px-2">History Log</h3>
            <div className="bg-white dark:bg-brand-cardDark rounded-3xl overflow-hidden shadow-sm">
                {[...weightHistory].reverse().map((entry) => {
                    const isGain = (entry.diff || 0) > 0;
                    return (
                      <div key={entry.id} className="flex justify-between items-center p-4 border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <div>
                              <p className="font-bold text-gray-800 dark:text-white">{entry.date}</p>
                              <span className="text-xs text-gray-400">{new Date().getFullYear()}</span>
                          </div>
                          <div className="flex items-center gap-6">
                              <div className="text-right">
                                  <p className="font-bold text-gray-800 dark:text-white">{entry.weight} kg</p>
                                  {entry.diff !== 0 && (
                                      <p className={`text-xs font-bold ${isGain ? 'text-red-400' : 'text-green-500'}`}>
                                          {isGain ? '+' : ''}{entry.diff}
                                      </p>
                                  )}
                              </div>
                              {weightHistory.length > 1 && (
                                  <button
                                      onClick={() => onDeleteWeight(entry.id)}
                                      className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                  >
                                      <Trash2 size={16} />
                                  </button>
                              )}
                          </div>
                      </div>
                    );
                })}
            </div>
        </div>
      )}

      {/* Logging Modal */}
      {isLogging && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-pop">
            <div className="bg-white dark:bg-brand-cardDark w-full max-w-sm rounded-3xl p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-extrabold text-gray-800 dark:text-white">Log Weight</h3>
                    <button onClick={() => setIsLogging(false)} className="bg-gray-100 dark:bg-gray-700 p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="mb-6 relative">
                    <input 
                        type="number" 
                        autoFocus
                        value={newWeight}
                        onChange={(e) => setNewWeight(e.target.value)}
                        placeholder="0.0" 
                        className="w-full text-center text-5xl font-black text-brand-orange border-b-4 border-gray-100 dark:border-gray-700 focus:border-brand-orange outline-none py-4 bg-transparent"
                    />
                    <span className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 font-bold">kg</span>
                </div>

                <div className="flex gap-3">
                    <button 
                        onClick={() => setIsLogging(false)}
                        className="flex-1 py-4 font-bold text-gray-500 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={!newWeight}
                        className="flex-1 py-4 font-bold text-white bg-brand-orange rounded-xl shadow-lg hover:bg-brand-dark flex justify-center items-center gap-2 disabled:opacity-50"
                    >
                        <Check size={20} /> Save
                    </button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default WeightChart;