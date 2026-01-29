
import React, { useState } from 'react';
import { HistoryEntry, User } from '../types';
import { HABITS, ICON_MAP } from '../constants';
import { Calendar, LayoutGrid, TrendingUp, AlertCircle, ChevronLeft, ChevronRight, X, GraduationCap, Quote } from 'lucide-react';

interface StatisticsProps {
  user: User;
  history: HistoryEntry[];
}

const Statistics: React.FC<StatisticsProps> = ({ user, history }) => {
  const [viewMode, setViewMode] = useState<'monthly' | 'weekly'>('weekly');
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  
  // Calculate the first Monday of the challenge
  const getChallengeStartMonday = () => {
    const joinDate = new Date(user.joinedDate);
    const joinDay = joinDate.getDay();
    const diffToMonday = joinDay === 0 ? -6 : 1 - joinDay;
    const monday = new Date(joinDate);
    monday.setDate(joinDate.getDate() + diffToMonday);
    return monday;
  };

  // Calculate maximum weeks since challenge start
  const getMaxWeekOffset = () => {
    const today = new Date();
    const currentDay = today.getDay();
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const currentMonday = new Date(today);
    currentMonday.setDate(today.getDate() + diffToMonday);

    const challengeMonday = getChallengeStartMonday();
    const diffTime = currentMonday.getTime() - challengeMonday.getTime();
    const diffWeeks = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 7));
    return Math.max(0, diffWeeks);
  };

  const maxWeekOffset = getMaxWeekOffset();
  const isAtChallengeStart = weekOffset >= maxWeekOffset;

  // Helper to get days since challenge start (up to 30 days)
  const getDaysSinceChallengeStart = () => {
    const dates = [];
    const today = new Date();
    const joinDate = new Date(user.joinedDate);

    const diffTime = today.getTime() - joinDate.getTime();
    const daysSinceStart = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const daysToShow = Math.min(daysSinceStart, 30);

    for (let i = daysToShow - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toLocaleDateString('en-CA'));
    }
    return dates;
  };

  // Helper to get 7 days based on offset (Fixed Mon-Sun)
  const getWeeklyDateRange = () => {
    const dates = [];
    const today = new Date();
    const currentDay = today.getDay();
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);

    // Apply offset (going back in time)
    const startOfWeek = new Date(monday);
    startOfWeek.setDate(startOfWeek.getDate() - (weekOffset * 7));

    for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        dates.push({
            full: d.toLocaleDateString('en-CA'),
            dayName: d.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0),
            dayNum: d.getDate(),
            monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
            year: d.getFullYear()
        });
    }
    return dates;
  };

  const last30Days = getDaysSinceChallengeStart();
  const weeklyDates = getWeeklyDateRange();

  // Format range label with year (e.g., "Oct 20 - 26, 2025" or "Dec 30, 2024 - Jan 5, 2025")
  const getRangeLabel = () => {
    const start = weeklyDates[0];
    const end = weeklyDates[6];

    if (start.year !== end.year) {
      // Different years
      return `${start.monthShort} ${start.dayNum}, ${start.year} - ${end.monthShort} ${end.dayNum}, ${end.year}`;
    } else if (start.monthShort !== end.monthShort) {
      // Same year, different months
      return `${start.monthShort} ${start.dayNum} - ${end.monthShort} ${end.dayNum}, ${end.year}`;
    } else {
      // Same month and year
      return `${start.monthShort} ${start.dayNum} - ${end.dayNum}, ${end.year}`;
    }
  };

  const rangeLabel = getRangeLabel();
  const isCurrentWeek = weekOffset === 0;

  // Helper to calculate actual days since challenge start (max 30 days)
  const getActualDaysSinceStart = () => {
    const today = new Date();
    const joinDate = new Date(user.joinedDate);
    const diffTime = Math.abs(today.getTime() - joinDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.min(diffDays, 30);
  };

  // Calculate habit specific stats and sorting (Global 30 days)
  const getHabitPerformance = () => {
    const actualDays = getActualDaysSinceStart();
    const totalDays = actualDays || 1;

    const stats = HABITS.map(habit => {
        const completedDays = history.filter(h => h.completedHabits.includes(habit.id)).length;
        const percentage = Math.round((completedDays / totalDays) * 100);
        return { ...habit, percentage };
    });

    // Sort by percentage descending
    return stats.sort((a, b) => b.percentage - a.percentage);
  };

  const sortedHabits = getHabitPerformance();
  const bestHabit = sortedHabits[0];
  const worstHabit = sortedHabits[sortedHabits.length - 1];
  // Only show worst if it's significantly lower (e.g. < 50%) or different from best
  const showWorst = worstHabit.id !== bestHabit.id && worstHabit.percentage < 80;

  // Calculate Consistency Grade (Last 30 Days)
  const getConsistencyGrade = () => {
      const actualDays = getActualDaysSinceStart();
      if (actualDays === 0) return { grade: 'N/A', score: 0, color: 'text-gray-400', bg: 'bg-gray-100 dark:bg-gray-800' };

      const totalPossible = actualDays * 7;
      let totalCompleted = 0;

      // Sum up habits from all history entries (they are all within our tracking period)
      history.forEach(entry => {
          totalCompleted += entry.completedHabits.length;
      });

      const score = Math.round((totalCompleted / totalPossible) * 100);

      if (score >= 90) return { grade: 'S', score, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20', desc: 'Legendary!' };
      if (score >= 80) return { grade: 'A', score, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20', desc: 'Excellent' };
      if (score >= 60) return { grade: 'B', score, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', desc: 'Good Job' };
      if (score >= 40) return { grade: 'C', score, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20', desc: 'Getting There' };
      return { grade: 'D', score, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', desc: 'Keep Pushing' };
  };

  const gradeData = getConsistencyGrade();

  // Calculate completion for selected week
  const getWeeklyCompletionCount = () => {
      let count = 0;
      weeklyDates.forEach(d => {
          const entry = history.find(h => h.date === d.full);
          if (entry) count += entry.completedHabits.length;
      });
      return count;
  };

  // Get data for selected date modal
  const getSelectedDayData = () => {
      if (!selectedDate) return null;
      const entry = history.find(h => h.date === selectedDate);
      return entry;
  };
  
  const selectedDayEntry = getSelectedDayData();
  const todayStr = new Date().toLocaleDateString('en-CA');

  return (
    <div className="flex-1 overflow-y-auto pb-24 bg-brand-bg dark:bg-brand-darkBg transition-colors duration-300 relative">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-extrabold text-gray-800 dark:text-white">Your Activity</h1>
            
            {/* View Toggle */}
            <div className="bg-white dark:bg-brand-cardDark p-1 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex">
                <button 
                    onClick={() => setViewMode('weekly')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'weekly' ? 'bg-brand-orange text-white shadow-md' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                >
                    <LayoutGrid size={20} />
                </button>
                <button 
                    onClick={() => setViewMode('monthly')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'monthly' ? 'bg-brand-orange text-white shadow-md' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                >
                    <Calendar size={20} />
                </button>
            </div>
        </div>

        {/* Grade Card */}
        <div className={`rounded-3xl p-6 shadow-lg mb-6 flex items-center justify-between transition-colors ${gradeData.bg}`}>
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <GraduationCap size={20} className={gradeData.color} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${gradeData.color}`}>Consistency Score</span>
                </div>
                <h2 className={`text-4xl font-black ${gradeData.color}`}>{gradeData.grade}</h2>
                <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">{gradeData.desc} ({gradeData.score}%)</p>
            </div>
            <div className="w-16 h-16 rounded-full border-4 border-white dark:border-gray-800 flex items-center justify-center bg-white/50 dark:bg-black/20">
                <span className={`text-xl font-bold ${gradeData.color}`}>{gradeData.score}</span>
            </div>
        </div>

        {/* Insights Section (Best/Worst) */}
        <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Super Power */}
            <div className="bg-white dark:bg-brand-cardDark p-4 rounded-2xl shadow-md border-b-4 border-green-400 relative overflow-hidden transition-colors">
                <div className="absolute top-0 right-0 p-2 opacity-10">
                    <TrendingUp size={40} className="dark:text-white" />
                </div>
                <p className="text-xs text-gray-400 font-bold uppercase mb-2">Super Power</p>
                <div className="flex items-center gap-2 mb-1">
                    {(() => {
                        const Icon = ICON_MAP[bestHabit.iconName];
                        return <Icon size={20} className="text-green-500" />;
                    })()}
                    <span className="font-bold text-gray-800 dark:text-white truncate">{user.customHabitNames?.[bestHabit.id] || bestHabit.title}</span>
                </div>
                <p className="text-2xl font-black text-green-500">{bestHabit.percentage}%</p>
            </div>

            {/* Focus Area (Only if relevant) */}
            <div className="bg-white dark:bg-brand-cardDark p-4 rounded-2xl shadow-md border-b-4 border-orange-400 relative overflow-hidden transition-colors">
                 <div className="absolute top-0 right-0 p-2 opacity-10">
                    <AlertCircle size={40} className="dark:text-white" />
                </div>
                <p className="text-xs text-gray-400 font-bold uppercase mb-2">Needs Focus</p>
                 {showWorst ? (
                    <>
                        <div className="flex items-center gap-2 mb-1">
                             {(() => {
                                const Icon = ICON_MAP[worstHabit.iconName];
                                return <Icon size={20} className="text-orange-500" />;
                            })()}
                            <span className="font-bold text-gray-800 dark:text-white truncate">{user.customHabitNames?.[worstHabit.id] || worstHabit.title}</span>
                        </div>
                        <p className="text-2xl font-black text-orange-500">{worstHabit.percentage}%</p>
                    </>
                 ) : (
                    <div className="h-full flex items-center">
                        <p className="text-sm text-gray-500 font-medium">You're balanced! ⚖️</p>
                    </div>
                 )}
            </div>
        </div>

        {/* Weekly View */}
        {viewMode === 'weekly' && (
            <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-lg mb-6 animate-pop transition-colors">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setWeekOffset(prev => Math.min(maxWeekOffset, prev + 1))}
                            disabled={isAtChallengeStart}
                            className={`p-1 rounded-full ${isAtChallengeStart ? 'text-gray-200 dark:text-gray-800 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400'}`}
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <h2 className="font-bold text-gray-700 dark:text-white text-sm">{rangeLabel}</h2>
                        <button
                            onClick={() => setWeekOffset(prev => Math.max(0, prev - 1))}
                            disabled={isCurrentWeek}
                            className={`p-1 rounded-full ${isCurrentWeek ? 'text-gray-200 dark:text-gray-800 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400'}`}
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                    {isAtChallengeStart ? (
                        <span className="text-xs font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full">
                            Début du challenge
                        </span>
                    ) : (
                        <span className="text-xs font-bold bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 px-2 py-1 rounded-full">
                            {getWeeklyCompletionCount()} completed
                        </span>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr>
                                <th className="w-8"></th>
                                {weeklyDates.map((d, i) => {
                                    const isFuture = d.full > todayStr;
                                    return (
                                        <th key={i} className="pb-4 text-center">
                                            <div className="flex flex-col items-center">
                                                <span className={`text-xs font-bold mb-1 ${isFuture ? 'text-gray-200 dark:text-gray-700' : 'text-gray-400'}`}>{d.dayName}</span>
                                                <span className={`text-sm font-bold w-8 h-8 flex items-center justify-center rounded-full ${d.full === todayStr ? 'bg-brand-orange text-white' : isFuture ? 'text-gray-200 dark:text-gray-700' : 'text-gray-700 dark:text-gray-300'}`}>
                                                    {d.dayNum}
                                                </span>
                                            </div>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {HABITS.map((habit) => {
                                const Icon = ICON_MAP[habit.iconName];
                                return (
                                    <tr key={habit.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0">
                                        <td className="py-3 pr-2">
                                            <div 
                                                className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-sm"
                                                style={{ backgroundColor: habit.hex }}
                                            >
                                                <Icon size={16} />
                                            </div>
                                        </td>
                                        {weeklyDates.map((d) => {
                                            const entry = history.find(h => h.date === d.full);
                                            const isDone = entry?.completedHabits.includes(habit.id);
                                            const isFuture = d.full > todayStr;
                                            
                                            return (
                                                <td key={d.full} className="py-3 text-center">
                                                    <div className="flex justify-center">
                                                        <div 
                                                            className={`w-4 h-4 rounded-full transition-all duration-300 ${isFuture ? 'opacity-20' : isDone ? 'scale-100' : 'scale-75 opacity-20'}`}
                                                            style={{ backgroundColor: isFuture ? '#eee' : (isDone ? habit.hex : '#ddd') }} 
                                                        />
                                                    </div>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {/* Monthly Heatmap Card */}
        {viewMode === 'monthly' && (
            <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-lg mb-6 animate-pop transition-colors">
            <h2 className="font-bold text-gray-700 dark:text-white mb-4">Monthly Consistency</h2>
            <div className="grid grid-cols-7 gap-2">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <div key={i} className="text-center text-xs text-gray-400 font-bold mb-1">{d}</div>
                ))}
                {last30Days.map((dateString) => {
                const entry = history.find(h => h.date === dateString);
                const count = entry ? entry.completedHabits.length : 0;
                const hasNote = !!entry?.note;
                
                let bgColor = 'bg-gray-100 dark:bg-gray-800';
                if (count > 0) bgColor = 'bg-green-200 dark:bg-green-900/50';
                if (count > 3) bgColor = 'bg-green-400 dark:bg-green-700';
                if (count === 7) bgColor = 'bg-green-500 dark:bg-green-600 ring-2 ring-green-300 dark:ring-green-800';

                return (
                    <button 
                    key={dateString}
                    onClick={() => setSelectedDate(dateString)}
                    className={`aspect-square rounded-lg ${bgColor} transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 ring-offset-2 ring-brand-orange relative`}
                    title={`${dateString}: ${count}/7`}
                    >
                        {hasNote && (
                            <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-white rounded-full shadow-sm" />
                        )}
                    </button>
                );
                })}
            </div>
            </div>
        )}

        {/* Habit Breakdown Sorted */}
        <div className="space-y-4">
          <h2 className="font-bold text-gray-700 dark:text-white">Performance (30 Days)</h2>
          {sortedHabits.map(habit => {
            const Icon = ICON_MAP[habit.iconName];
            const customName = user.customHabitNames?.[habit.id] || habit.title;
            
            return (
              <div key={habit.id} className="bg-white dark:bg-brand-cardDark rounded-2xl p-4 flex items-center gap-4 shadow-sm transition-colors">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm"
                  style={{ backgroundColor: habit.hex }}
                >
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="font-bold text-gray-700 dark:text-white text-sm">{customName}</span>
                    <span className="font-bold text-gray-500 dark:text-gray-400 text-sm">{habit.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full transition-all duration-1000"
                      style={{ 
                        width: `${habit.percentage}%`,
                        backgroundColor: habit.hex 
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Day Detail Modal */}
      {selectedDate && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop p-6">
            <div className="bg-white dark:bg-brand-cardDark w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
                <button 
                    onClick={() => setSelectedDate(null)}
                    className="absolute top-4 right-4 bg-gray-100 dark:bg-gray-700 p-2 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
                >
                    <X size={20} />
                </button>
                
                <h3 className="text-xl font-extrabold text-gray-800 dark:text-white mb-2">
                    {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 font-medium mb-6">
                    {selectedDayEntry && selectedDayEntry.completedHabits.length > 0 
                        ? `${selectedDayEntry.completedHabits.length} habits completed` 
                        : 'No activity recorded'}
                </p>

                {/* Display Daily Note if exists */}
                {selectedDayEntry?.note && (
                    <div className="mb-6 bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl border border-brand-orange/20 relative">
                        <Quote size={16} className="absolute top-2 left-2 text-brand-orange/40" />
                        <p className="text-sm text-gray-700 dark:text-gray-200 italic pl-4 pt-1">
                            "{selectedDayEntry.note}"
                        </p>
                    </div>
                )}
                
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    {HABITS.map(habit => {
                        const isDone = selectedDayEntry?.completedHabits.includes(habit.id);
                        const Icon = ICON_MAP[habit.iconName];
                        const customName = user.customHabitNames?.[habit.id] || habit.title;
                        
                        return (
                            <div key={habit.id} className={`flex items-center gap-3 p-3 rounded-xl border ${isDone ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700' : 'opacity-40 border-transparent'}`}>
                                <div 
                                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-white ${isDone ? '' : 'grayscale'}`}
                                    style={{ backgroundColor: habit.hex }}
                                >
                                    <Icon size={20} />
                                </div>
                                <span className={`font-bold ${isDone ? 'text-gray-800 dark:text-white' : 'text-gray-400'}`}>
                                    {customName}
                                </span>
                                {isDone && (
                                    <div className="ml-auto text-green-500">
                                        <div className="w-2 h-2 rounded-full bg-green-500" />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Statistics;
