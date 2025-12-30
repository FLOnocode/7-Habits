
import React, { useState, useMemo } from 'react';
import { HABITS, ICON_MAP, MOTIVATIONAL_QUOTES } from '../constants';
import { User, HistoryEntry } from '../types';
import { Check, Share2, Copy, FileText, X, Save, BarChart3 } from 'lucide-react';
import MissionCard3D from './MissionCard3D';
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

interface HabitTrackerProps {
  user: User;
  completedHabits: string[];
  onToggleHabit: (habitId: string) => void;
  history?: HistoryEntry[];
  habitStreaks: Record<string, number>;
  onSaveNote: (note: string) => void;
}

const HabitTracker: React.FC<HabitTrackerProps> = ({ user, completedHabits, onToggleHabit, history = [], habitStreaks, onSaveNote }) => {
  const [showShareToast, setShowShareToast] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);
  
  // Find today's note (Use Local Time)
  const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const todayEntry = history.find(h => h.date === todayStr);
  const [currentNote, setCurrentNote] = useState(todayEntry?.note || '');

  const activeHabits = user.activeHabits || HABITS.map(h => h.id);
  const progress = completedHabits.length / activeHabits.length;
  const isPerfectDay = completedHabits.length === activeHabits.length && activeHabits.length > 0;
  const reduceMotion = user.notifications.reduceMotion;

  // Memoize random quote so it doesn't change on every render
  const quote = useMemo(() => {
    return MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
  }, []);

  const handleShare = async () => {
    const text = `🔥 I've crushed ${completedHabits.length}/${activeHabits.length} daily habits on 7Habits today! My current streak: ${user.streak} days. Can you beat me? 💪 #7HabitsApp`;
    
    if (navigator.share) {
        try {
            await navigator.share({
                title: '7Habits Progress',
                text: text,
            });
        } catch (err) {
            console.log('Share canceled');
        }
    } else {
        // Fallback for desktop
        navigator.clipboard.writeText(text);
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 2000);
    }
  };
  
  const handleSaveNoteAction = () => {
      onSaveNote(currentNote);
      setShowNoteModal(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: `Good Morning, ${user.name}!`, sub: "Ready to crush today? ☀️" };
    if (hour < 18) return { text: `Good Afternoon, ${user.name}!`, sub: "Keep the momentum going 💪" };
    return { text: `Good Evening, ${user.name}!`, sub: "Finish the day strong 🌙" };
  };

  const greeting = getGreeting();

  // Calculate mission statistics
  const getMissionStats = (habitId: string) => {
    const habit = HABITS.find(h => h.id === habitId);
    if (!habit) return null;

    const streak = habitStreaks[habitId] || 0;
    const isCompleted = completedHabits.includes(habitId);

    // Calculate completion rate from last 30 days
    const last30Days = history.slice(-30);
    const completionCount = last30Days.filter(entry =>
      entry.completedHabits.includes(habitId)
    ).length;
    const completionRate = last30Days.length > 0
      ? Math.round((completionCount / last30Days.length) * 100)
      : 0;

    // Get weekly data for bar chart (last 7 days)
    const last7Days = history.slice(-7);
    const weeklyData = last7Days.map(entry => {
      const date = new Date(entry.date);
      return {
        name: date.toLocaleDateString('en-US', { weekday: 'narrow' }),
        value: entry.completedHabits.includes(habitId) ? 1 : 0,
      };
    });

    // Add current day if not in history yet
    const todayStr = new Date().toLocaleDateString('en-CA');
    const hasToday = last7Days.some(entry => entry.date === todayStr);
    if (!hasToday) {
      const today = new Date();
      weeklyData.push({
        name: today.toLocaleDateString('en-US', { weekday: 'narrow' }),
        value: isCompleted ? 1 : 0,
      });
    }

    // Get last 4 weeks trend data
    const last28Days = history.slice(-28);
    const weeklyTrend = [];
    for (let i = 0; i < 4; i++) {
      const weekStart = i * 7;
      const weekEnd = weekStart + 7;
      const weekData = last28Days.slice(weekStart, weekEnd);
      const weekCompletion = weekData.filter(entry =>
        entry.completedHabits.includes(habitId)
      ).length;
      weeklyTrend.push({
        name: `W${i + 1}`,
        value: Math.round((weekCompletion / 7) * 100),
      });
    }

    // Find best day of week
    const dayStats: Record<string, number> = {};
    last30Days.forEach(entry => {
      if (entry.completedHabits.includes(habitId)) {
        const date = new Date(entry.date);
        const day = date.toLocaleDateString('en-US', { weekday: 'long' });
        dayStats[day] = (dayStats[day] || 0) + 1;
      }
    });
    const bestDay = Object.entries(dayStats).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    // Calculate total completions
    const totalCompletions = history.filter(entry =>
      entry.completedHabits.includes(habitId)
    ).length;

    return {
      habit,
      streak,
      completionRate,
      weeklyData,
      weeklyTrend,
      bestDay,
      totalCompletions,
      isCompleted,
    };
  };

  // Mini Calendar Data (Current Week Mon-Sun)
  const getMiniCalendarData = () => {
    const days = [];
    const today = new Date();
    const currentDay = today.getDay(); // 0 (Sun) - 6 (Sat)
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);
    monday.setHours(0, 0, 0, 0);

    const todayStr = today.toLocaleDateString('en-CA'); // Local Time YYYY-MM-DD
    
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const dateStr = d.toLocaleDateString('en-CA');
        const dayLetter = d.toLocaleDateString('en-US', { weekday: 'narrow' });
        
        // Find status
        const entry = history.find(h => h.date === dateStr);
        const count = dateStr === todayStr 
            ? completedHabits.length 
            : (entry ? entry.completedHabits.length : 0);
            
        // Use a heuristic for past success if activeHabits history isn't tracked
        const threshold = Math.ceil(activeHabits.length * 0.7);
        const isSuccess = count >= threshold; 
        const isToday = dateStr === todayStr;
        const isFuture = dateStr > todayStr;

        days.push({ dayLetter, isSuccess, isToday, count, dateStr, isFuture });
    }
    return days;
  };

  const miniCalendar = getMiniCalendarData();

  // Helper for Cosmic Streak Colors
  const getStreakStyle = (streak: number) => {
    if (streak >= 30) return { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400', icon: '🌌' }; // Cosmic
    if (streak >= 14) return { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', icon: '🧊' }; // Blue Flame
    return { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-500', icon: '🔥' }; // Standard
  };

  return (
    <div className="flex-1 overflow-y-auto pb-24 relative bg-brand-bg dark:bg-brand-darkBg transition-colors duration-300">
      {/* Share Toast */}
      {showShareToast && (
        <div className={`absolute top-24 left-1/2 -translate-x-1/2 z-50 bg-gray-800 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-xl ${reduceMotion ? 'opacity-100' : 'animate-bounce-short'}`}>
            <Copy size={16} /> Copied to clipboard!
        </div>
      )}

      {/* Header Section */}
      <div className="bg-brand-orange pt-8 pb-16 px-6 rounded-b-[2.5rem] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="flex justify-between items-center mb-4 relative z-10">
          <div>
            <h1 className="text-white text-2xl font-bold">{greeting.text}</h1>
            <p className="text-brand-light text-white/90 text-sm font-medium">{greeting.sub}</p>
          </div>
          <div className="flex gap-2">
            <button 
                onClick={handleShare}
                className="bg-white/20 backdrop-blur-sm p-2 rounded-full text-white border border-white/30 hover:bg-white/30 transition-colors"
            >
                <Share2 size={20} />
            </button>
            <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2 border border-white/30">
                <span className="text-xl">🔥</span>
                <span className="text-white font-bold">{user.streak}</span>
            </div>
          </div>
        </div>

        {/* Motivational Quote */}
        <div className="relative z-10 mb-6 bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10">
          <p className="text-white text-xs font-medium italic text-center">"{quote}"</p>
        </div>

        {/* Level Progress */}
        <div className="relative z-10">
          <div className="flex justify-between text-white text-xs font-bold mb-1 uppercase tracking-wider">
            <span>Level {user.level}</span>
            <span>{user.xp} XP</span>
          </div>
          <div className="h-3 bg-black/20 rounded-full overflow-hidden backdrop-blur-sm">
            <div 
              className={`h-full bg-white rounded-full ${reduceMotion ? '' : 'transition-all duration-1000 ease-out'}`}
              style={{ width: `${(user.xp % 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Daily Progress Card */}
      <div className="mx-6 -mt-10 bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-xl mb-6 relative z-20 transition-colors duration-300">
        <div className="flex items-center justify-between mb-4">
            <div>
            <h2 className="text-gray-800 dark:text-white font-extrabold text-lg">Daily Progress</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                {isPerfectDay ? 'Perfect day! 🎉' : `${completedHabits.length} of ${activeHabits.length} habits completed`}
            </p>
            </div>
            <div className="relative w-16 h-16 shrink-0">
                {/* Circular Progress SVG */}
                <svg className="w-full h-full transform -rotate-90 shrink-0" viewBox="0 0 64 64">
                <circle
                    cx="32" cy="32" r="28"
                    stroke="#eee" strokeWidth="6" fill="none" className="dark:stroke-gray-700"
                />
                <circle
                    cx="32" cy="32" r="28"
                    stroke={isPerfectDay ? '#4CAF50' : '#FF6B35'}
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={175.9}
                    strokeDashoffset={175.9 - (175.9 * (isNaN(progress) ? 0 : progress))}
                    strokeLinecap="round"
                    className={reduceMotion ? '' : 'transition-all duration-700 ease-out'}
                />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-bold text-gray-700 dark:text-white text-sm">{Math.round((isNaN(progress) ? 0 : progress) * 100)}%</span>
                </div>
            </div>
        </div>
        
        {/* Daily Note Button */}
        <button 
            onClick={() => setShowNoteModal(true)}
            className="w-full mt-2 mb-4 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-3 flex items-center gap-3 text-left hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
        >
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-500 flex items-center justify-center shrink-0">
                <FileText size={16} />
            </div>
            <div className="flex-1 overflow-hidden">
                <p className="text-xs font-bold text-gray-400 uppercase">Daily Reflection</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 truncate">
                    {currentNote || "Write about your day..."}
                </p>
            </div>
        </button>
        
        {/* Mini Calendar (Current Week) */}
        <div className="flex justify-between border-t pt-4 border-gray-100 dark:border-gray-700">
            {miniCalendar.map((day, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                    <span className={`text-[10px] font-bold uppercase ${day.isToday ? 'text-brand-orange' : day.isFuture ? 'text-gray-200 dark:text-gray-700' : 'text-gray-300 dark:text-gray-600'}`}>{day.dayLetter}</span>
                    <div className={`
                        w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold
                        ${day.isToday 
                            ? 'border-2 border-brand-orange text-brand-orange' 
                            : day.isFuture
                                ? 'bg-gray-50 dark:bg-gray-800/30 text-gray-200 dark:text-gray-700'
                                : day.isSuccess 
                                    ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400' 
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-300 dark:text-gray-600'}
                    `}>
                        {day.isFuture ? '' : (day.isSuccess ? '✓' : day.isToday ? day.count : '·')}
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Habits Grid */}
      <div className="px-6 space-y-4">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-gray-700 dark:text-gray-300 font-bold text-lg">Today's Missions</h3>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {HABITS.filter(h => activeHabits.includes(h.id)).map((habit) => {
            const isCompleted = completedHabits.includes(habit.id);
            const Icon = ICON_MAP[habit.iconName];
            const streak = habitStreaks[habit.id] || 0;
            const streakStyle = getStreakStyle(streak);
            const customName = user.customHabitNames?.[habit.id] || habit.title;

            return (
              <button
                key={habit.id}
                onClick={() => onToggleHabit(habit.id)}
                className={`
                  relative group w-full p-4 rounded-2xl flex items-center justify-between transition-all duration-300
                  ${isCompleted 
                    ? `shadow-md border-2 dark:border-opacity-50 ${reduceMotion ? '' : 'scale-[1.02]'}` 
                    : 'bg-white dark:bg-brand-cardDark hover:bg-gray-50 dark:hover:bg-gray-800 border-2 border-transparent shadow-sm'
                  }
                `}
                style={{
                  backgroundColor: isCompleted ? `${habit.hex}15` : undefined, // 15 is ~8% opacity
                  borderColor: isCompleted ? habit.hex : 'transparent',
                }}
              >
                <div className="flex items-center gap-4">
                  <div 
                    className={`
                      w-12 h-12 shrink-0 rounded-xl flex items-center justify-center transition-colors duration-300
                      ${isCompleted ? 'text-white shadow-lg' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}
                    `}
                    style={{ backgroundColor: isCompleted ? habit.hex : undefined }}
                  >
                    <Icon size={24} strokeWidth={2.5} />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                        <h4 
                        className={`font-bold text-base transition-colors ${isCompleted ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}
                        >
                        {customName}
                        </h4>
                        {streak > 2 && (
                            <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${streakStyle.bg} ${streakStyle.text}`}>
                                <span>{streakStyle.icon}</span>
                                <span>{streak}</span>
                            </div>
                        )}
                    </div>
                    <p className="text-xs text-gray-400 font-medium">{habit.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMissionId(habit.id);
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    title="View 3D details"
                  >
                    <BarChart3 size={20} />
                  </button>
                  <div className={`
                    hidden sm:flex w-8 h-8 rounded-full border-2 items-center justify-center transition-all duration-300
                    ${isCompleted ? `border-transparent ${reduceMotion ? '' : 'scale-110'}` : 'border-gray-200 dark:border-gray-600'}
                  `}
                  style={{ backgroundColor: isCompleted ? habit.hex : 'transparent' }}
                  >
                    {isCompleted && <Check size={16} className="text-white" strokeWidth={4} />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Note Modal */}
      {showNoteModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop p-6">
            <div className="bg-white dark:bg-brand-cardDark w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-extrabold text-gray-800 dark:text-white">Daily Reflection</h3>
                    <button onClick={() => setShowNoteModal(false)} className="bg-gray-100 dark:bg-gray-700 p-2 rounded-full text-gray-500">
                        <X size={20} />
                    </button>
                </div>

                <textarea
                    value={currentNote}
                    onChange={(e) => setCurrentNote(e.target.value)}
                    placeholder="How are you feeling today? What went well?"
                    className="w-full h-32 bg-gray-50 dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-xl p-4 text-gray-700 dark:text-white resize-none outline-none focus:border-brand-orange mb-4"
                />

                <button
                    onClick={handleSaveNoteAction}
                    className="w-full bg-brand-orange text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-brand-dark flex items-center justify-center gap-2"
                >
                    <Save size={18} /> Save Note
                </button>
            </div>
        </div>
      )}

      {/* 3D Mission Modal */}
      {selectedMissionId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop p-6 overflow-y-auto">
            <div className="w-full max-w-lg my-8">
                <button
                  onClick={() => setSelectedMissionId(null)}
                  className="absolute top-4 right-4 bg-white/90 dark:bg-gray-800/90 p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 shadow-lg z-10"
                >
                    <X size={20} />
                </button>

                {(() => {
                    const stats = getMissionStats(selectedMissionId);
                    if (!stats) return null;

                    const { habit, streak, completionRate, weeklyData, weeklyTrend, bestDay, totalCompletions, isCompleted } = stats;

                    // Determine chart based on data
                    let chart: React.ReactNode = null;

                    if (weeklyTrend.length >= 3) {
                      // Show line chart for trends
                      chart = (
                        <ResponsiveContainer width="100%" height={120}>
                          <LineChart data={weeklyTrend}>
                            <Line
                              type="monotone"
                              dataKey="value"
                              stroke={habit.hex}
                              strokeWidth={3}
                              dot={{
                                fill: habit.hex,
                                r: 4,
                              }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      );
                    } else if (weeklyData.length > 0) {
                      // Show bar chart for weekly data
                      chart = (
                        <ResponsiveContainer width="100%" height={120}>
                          <BarChart data={weeklyData}>
                            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                              {weeklyData.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={entry.value === 1 ? habit.hex : '#e5e7eb'}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      );
                    }

                    // Add radial chart if completion rate is meaningful
                    if (completionRate > 0 && !chart) {
                      const radialData = [
                        {
                          name: 'Progress',
                          value: completionRate,
                          fill: habit.hex,
                        },
                      ];

                      chart = (
                        <ResponsiveContainer width="100%" height={150}>
                          <RadialBarChart
                            cx="50%"
                            cy="50%"
                            innerRadius="60%"
                            outerRadius="90%"
                            data={radialData}
                            startAngle={90}
                            endAngle={-270}
                          >
                            <RadialBar
                              background
                              dataKey="value"
                              cornerRadius={10}
                              fill={habit.hex}
                            />
                          </RadialBarChart>
                        </ResponsiveContainer>
                      );
                    }

                    return (
                        <MissionCard3D
                          title={user.customHabitNames?.[habit.id] || habit.title}
                          description={habit.description}
                          progress={completionRate}
                          status={isCompleted ? 'completed' : 'active'}
                          color={habit.hex}
                          stats={[
                            {
                              label: 'Streak',
                              value: streak > 0 ? `${streak} days` : 'Start today!',
                            },
                            {
                              label: 'Completion',
                              value: `${completionRate}%`,
                            },
                            {
                              label: 'Best Day',
                              value: bestDay,
                            },
                            {
                              label: 'Total',
                              value: `${totalCompletions} times`,
                            },
                          ]}
                          chart={chart}
                        />
                    );
                })()}

                {/* Action Button */}
                <div className="mt-6">
                    <button
                        onClick={() => {
                            onToggleHabit(selectedMissionId);
                            setSelectedMissionId(null);
                        }}
                        className="w-full bg-white dark:bg-gray-800 text-gray-800 dark:text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-gray-200 dark:border-gray-700"
                    >
                        {completedHabits.includes(selectedMissionId) ? 'Mark as Incomplete' : 'Complete Mission'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default HabitTracker;
