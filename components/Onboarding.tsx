
import React, { useState, useEffect } from 'react';
import { User, ActivityLevel, ThemeOption } from '../types';
import { HABITS, ICON_MAP, THEMES } from '../constants';
import { Check, ToggleLeft, ToggleRight, Palette } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface OnboardingProps {
  onComplete: (user: Partial<User>) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const { user: authUser } = useAuth();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState('');
  const [activity, setActivity] = useState<ActivityLevel | ''>('');
  const [selectedHabits, setSelectedHabits] = useState<string[]>(HABITS.map(h => h.id));
  const [selectedTheme, setSelectedTheme] = useState<ThemeOption>('orange');

  useEffect(() => {
    if (authUser?.user_metadata?.name) {
      setName(authUser.user_metadata.name);
    }
  }, [authUser]);

  const handleNext = () => {
    if (step < 6) {
      setStep(step + 1);
    } else {
      onComplete({
        name,
        currentWeight: Number(weight),
        goalWeight: Number(goal),
        activityLevel: activity as ActivityLevel,
        activeHabits: selectedHabits,
        theme: selectedTheme
      });
    }
  };

  const toggleHabit = (id: string) => {
    if (selectedHabits.includes(id)) {
        if (selectedHabits.length <= 3) return; // Min 3
        setSelectedHabits(prev => prev.filter(h => h !== id));
    } else {
        setSelectedHabits(prev => [...prev, id]);
    }
  };

  // Helper to preview theme colors
  const getThemeColor = (theme: ThemeOption) => {
      const rgb = THEMES[theme].primary;
      return `rgb(${rgb})`;
  };

  return (
    <div className="flex flex-col h-full bg-brand-orange text-white p-6 justify-center items-center relative overflow-hidden transition-colors duration-500" style={{ backgroundColor: getThemeColor(selectedTheme) }}>
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-white opacity-10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-brand-dark opacity-20 rounded-full translate-x-1/3 translate-y-1/3 blur-xl"></div>

      <div className="z-10 w-full max-w-md h-full flex flex-col justify-center">
        <div className="mb-8 text-center shrink-0 pt-4">
          <div className="w-20 h-20 bg-white rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-xl rotate-3">
             <span className="text-4xl">🔥</span>
          </div>
          <h1 className="text-3xl font-extrabold mb-2">7Habits</h1>
          <p className="text-brand-light font-medium text-white/90">Your daily health adventure</p>
        </div>

        <div className="bg-white text-gray-800 rounded-3xl p-8 shadow-2xl flex-1 flex flex-col overflow-hidden max-h-[600px]">
          <div className="flex-1 overflow-y-auto hide-scrollbar">
            {step === 1 && (
                <div className="animate-pop h-full flex flex-col justify-center">
                <h2 className="text-2xl font-bold mb-6 text-center">What's your name?</h2>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    className="w-full text-xl p-4 border-2 border-gray-200 rounded-xl focus:border-brand-orange focus:outline-none bg-gray-50 mb-6 text-center"
                    autoFocus
                />
                </div>
            )}

            {step === 2 && (
                <div className="animate-pop h-full flex flex-col justify-center">
                <h2 className="text-2xl font-bold mb-6 text-center">Current Weight (kg)</h2>
                <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="0.0"
                    className="w-full text-xl p-4 border-2 border-gray-200 rounded-xl focus:border-brand-orange focus:outline-none bg-gray-50 mb-6 text-center"
                    autoFocus
                />
                </div>
            )}

            {step === 3 && (
                <div className="animate-pop h-full flex flex-col justify-center">
                <h2 className="text-2xl font-bold mb-6 text-center">Goal Weight (kg)</h2>
                <input
                    type="number"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="0.0"
                    className="w-full text-xl p-4 border-2 border-gray-200 rounded-xl focus:border-brand-orange focus:outline-none bg-gray-50 mb-6 text-center"
                    autoFocus
                />
                </div>
            )}

            {step === 4 && (
                <div className="animate-pop h-full flex flex-col justify-center">
                <h2 className="text-2xl font-bold mb-6 text-center">Activity Level</h2>
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <button 
                        onClick={() => setActivity('sedentary')}
                        className={`p-3 rounded-xl border-2 transition-all ${activity === 'sedentary' ? 'border-brand-orange bg-orange-50' : 'border-gray-200 hover:bg-gray-50'}`}
                    >
                        <div className="text-2xl mb-2">🛋️</div>
                        <div className="text-xs font-bold text-gray-600">Sedentary</div>
                    </button>
                    <button 
                        onClick={() => setActivity('light')}
                        className={`p-3 rounded-xl border-2 transition-all ${activity === 'light' ? 'border-brand-orange bg-orange-50' : 'border-gray-200 hover:bg-gray-50'}`}
                    >
                        <div className="text-2xl mb-2">🚶</div>
                        <div className="text-xs font-bold text-gray-600">Light</div>
                    </button>
                    <button 
                        onClick={() => setActivity('moderate')}
                        className={`p-3 rounded-xl border-2 transition-all ${activity === 'moderate' ? 'border-brand-orange bg-orange-50' : 'border-gray-200 hover:bg-gray-50'}`}
                    >
                        <div className="text-2xl mb-2">🏃</div>
                        <div className="text-xs font-bold text-gray-600">Moderate</div>
                    </button>
                    <button 
                        onClick={() => setActivity('active')}
                        className={`p-3 rounded-xl border-2 transition-all ${activity === 'active' ? 'border-brand-orange bg-orange-50' : 'border-gray-200 hover:bg-gray-50'}`}
                    >
                        <div className="text-2xl mb-2">⚡</div>
                        <div className="text-xs font-bold text-gray-600">Very Active</div>
                    </button>
                </div>
                </div>
            )}

            {step === 5 && (
                <div className="animate-pop">
                    <h2 className="text-2xl font-bold mb-2 text-center">Choose your Focus</h2>
                    <p className="text-center text-gray-400 text-sm mb-6">Select at least 3 habits</p>
                    <div className="space-y-3">
                        {HABITS.map(habit => {
                            const isActive = selectedHabits.includes(habit.id);
                            const Icon = ICON_MAP[habit.iconName];
                            return (
                                <button
                                    key={habit.id}
                                    onClick={() => toggleHabit(habit.id)}
                                    className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                                        isActive 
                                            ? 'bg-orange-50 border-brand-orange' 
                                            : 'bg-white border-gray-200 opacity-60'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? '' : 'grayscale'}`} style={{ backgroundColor: isActive ? habit.hex : '#ddd', color: isActive ? 'white' : '#888' }}>
                                            <Icon size={16} />
                                        </div>
                                        <div className="text-left">
                                            <span className={`font-bold text-sm block ${isActive ? 'text-gray-800' : 'text-gray-500'}`}>{habit.title}</span>
                                            <span className="text-[10px] text-gray-400">{habit.description}</span>
                                        </div>
                                    </div>
                                    <div className={isActive ? 'text-brand-orange' : 'text-gray-300'}>
                                        {isActive ? <Check size={20} strokeWidth={3} /> : <div className="w-5 h-5 rounded-full border-2 border-gray-300" />}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {step === 6 && (
                 <div className="animate-pop min-h-full flex flex-col justify-center py-2">
                    <h2 className="text-2xl font-bold mb-2 text-center">Pick your Vibe</h2>
                    <p className="text-center text-gray-400 text-sm mb-8">Choose the app's look and feel</p>
                    
                    <div className="grid grid-cols-1 gap-4 p-8">
                        {(['orange', 'blue', 'purple', 'green', 'pink'] as ThemeOption[]).map(theme => (
                            <button
                                key={theme}
                                onClick={() => setSelectedTheme(theme)}
                                className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                                    selectedTheme === theme 
                                        ? 'border-brand-orange shadow-lg scale-105' 
                                        : 'border-transparent bg-gray-50 opacity-70 hover:opacity-100'
                                }`}
                                style={{ 
                                    borderColor: selectedTheme === theme ? `rgb(${THEMES[theme].primary})` : 'transparent',
                                    backgroundColor: selectedTheme === theme ? `rgb(${THEMES[theme].bg})` : undefined
                                }}
                            >
                                <div 
                                    className="w-12 h-12 rounded-full shadow-md shrink-0"
                                    style={{ backgroundColor: `rgb(${THEMES[theme].primary})` }}
                                />
                                <div className="text-left">
                                    <span className="font-bold text-lg capitalize text-gray-800">{theme}</span>
                                    <p className="text-xs text-gray-400">
                                        {theme === 'orange' ? 'Classic Energy' : 
                                         theme === 'blue' ? 'Ocean Calm' : 
                                         theme === 'purple' ? 'Galaxy Vibes' :
                                         theme === 'green' ? 'Nature Fresh' : 'Candy Pop'}
                                    </p>
                                </div>
                                {selectedTheme === theme && (
                                    <div className="ml-auto" style={{ color: `rgb(${THEMES[theme].primary})` }}>
                                        <Check size={24} strokeWidth={3} />
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}
          </div>

          <div className="pt-6 shrink-0">
            <button
                onClick={handleNext}
                disabled={
                (step === 1 && !name) || 
                (step === 2 && !weight) || 
                (step === 3 && !goal) ||
                (step === 4 && !activity)
                }
                className="w-full bg-brand-orange hover:bg-brand-dark text-white font-bold py-4 rounded-xl shadow-lg transform transition active:scale-95 disabled:opacity-50 disabled:transform-none"
                style={{ backgroundColor: `rgb(${THEMES[selectedTheme].primary})` }}
            >
                {step === 6 ? "Let's Go!" : "Continue"}
            </button>
            
            <div className="flex justify-center mt-6 gap-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                <div 
                    key={i} 
                    className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8' : 'w-2 bg-gray-200'}`}
                    style={{ backgroundColor: i === step ? `rgb(${THEMES[selectedTheme].primary})` : undefined }}
                />
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;