
import React, { useState } from 'react';
import { User, NotificationSettings, Integrations, ThemeOption, LanguageCode } from '../types';
import { HABITS, ICON_MAP, THEMES } from '../constants';
import { Bell, Clock, ArrowLeft, Moon, Sun, Utensils, Scale, Eye, Activity, CheckCircle, Loader2, Trash2, AlertTriangle, Volume2, Smartphone, ZapOff, Download, Smartphone as Mobile, HelpCircle, ChevronDown, ChevronUp, ToggleLeft, ToggleRight, ListChecks, Palette, Check, Pencil, LogOut, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface SettingsProps {
  user: User;
  onUpdateSettings: (settings: NotificationSettings) => void;
  onUpdateIntegrations: (integrations: Integrations) => void;
  onUpdateHabits: (activeHabits: string[]) => void;
  onUpdateTheme: (theme: ThemeOption) => void;
  onRenameHabit: (id: string, name: string) => void;
  onBack: () => void;
  onResetData: () => void;
  onLogout: () => void;
  showInstallButton: boolean;
  onInstallApp: () => void;
  onExportData: () => void;
  onUpdateLanguage?: (language: LanguageCode) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onUpdateSettings, onUpdateIntegrations, onUpdateHabits, onUpdateTheme, onRenameHabit, onBack, onResetData, onLogout, showInstallButton, onInstallApp, onExportData, onUpdateLanguage }) => {
  const { language, setLanguage, t } = useLanguage();
  const settings = user.notifications;
  const integrations = user.integrations || { googleFit: false, appleHealth: false };
  const activeHabits = user.activeHabits || HABITS.map(h => h.id);
  const [loading, setLoading] = useState<{ googleFit: boolean; appleHealth: boolean }>({ googleFit: false, appleHealth: false });
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [editHabitName, setEditHabitName] = useState('');

  const handleToggle = (key: keyof NotificationSettings) => {
    // If enabling a notification type, request permission
    if (!settings[key] && ['morning', 'noon', 'evening', 'weighIn'].includes(key)) {
        if ("Notification" in window && Notification.permission !== "granted") {
            Notification.requestPermission();
        }
    }

    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };
  
  const handleTestNotification = () => {
     if (!("Notification" in window)) {
        alert("This browser does not support desktop notification");
     } else if (Notification.permission === "granted") {
        new Notification("7Habits Test", { body: "Notifications are working perfectly! 🔥" });
     } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            new Notification("7Habits Test", { body: "Notifications are working perfectly! 🔥" });
          }
        });
     }
  };

  const handleChangeTime = (key: keyof NotificationSettings, value: string) => {
    onUpdateSettings({
      ...settings,
      [key]: value,
    } as NotificationSettings);
  };

  const handleToggleIntegration = (key: keyof Integrations) => {
    if (integrations[key]) {
        // Disconnect immediately
        onUpdateIntegrations({ ...integrations, [key]: false });
    } else {
        // Simulate connecting
        setLoading(prev => ({ ...prev, [key]: true }));
        setTimeout(() => {
            setLoading(prev => ({ ...prev, [key]: false }));
            onUpdateIntegrations({ ...integrations, [key]: true });
        }, 1500);
    }
  };

  const handleToggleHabit = (habitId: string) => {
    if (activeHabits.includes(habitId)) {
        // Prevent disabling if less than 3
        if (activeHabits.length <= 3) {
            alert("You must have at least 3 active habits.");
            return;
        }
        onUpdateHabits(activeHabits.filter(id => id !== habitId));
    } else {
        onUpdateHabits([...activeHabits, habitId]);
    }
  };

  const startEditingHabit = (id: string, currentName: string) => {
      setEditingHabitId(id);
      setEditHabitName(currentName);
  };

  const saveHabitName = (id: string) => {
      if (editHabitName.trim()) {
          onRenameHabit(id, editHabitName.trim());
      }
      setEditingHabitId(null);
  };

  const toggleFaq = (id: string) => {
      setExpandedFaq(expandedFaq === id ? null : id);
  };

  return (
    <div className="flex-1 overflow-y-auto pb-24 bg-brand-bg dark:bg-brand-darkBg transition-colors duration-300">
      <div className="p-6">
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={onBack}
            className="p-2 bg-white dark:bg-brand-cardDark rounded-full shadow-sm text-gray-600 dark:text-gray-300 hover:text-brand-orange"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-extrabold text-gray-800 dark:text-white">Settings</h1>
        </div>

        <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-lg space-y-8 transition-colors duration-300">
          
          {/* PWA Install - Only show if available */}
          {showInstallButton && (
            <div className="bg-brand-orange/10 dark:bg-brand-orange/20 rounded-2xl p-4 flex items-center justify-between border border-brand-orange/30">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-orange rounded-xl flex items-center justify-center text-white">
                        <Mobile size={20} />
                    </div>
                    <div>
                        <p className="font-bold text-gray-800 dark:text-white">Install App</p>
                        <p className="text-xs text-gray-500 dark:text-gray-300">Add to home screen</p>
                    </div>
                </div>
                <button 
                    onClick={onInstallApp}
                    className="bg-brand-orange text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-brand-dark transition-colors"
                >
                    Install
                </button>
            </div>
          )}
          
           {/* Visual Theme Section */}
           <div>
             <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Visual Theme</h3>
             <div className="flex gap-4 overflow-x-auto pb-4 p-4 -mx-4 hide-scrollbar">
                {(Object.keys(THEMES) as ThemeOption[]).map(theme => (
                    <button
                        key={theme}
                        onClick={() => onUpdateTheme(theme)}
                        className={`flex flex-col items-center gap-2 min-w-[70px] transition-transform active:scale-95`}
                    >
                        <div 
                            className={`w-14 h-14 rounded-full shadow-md flex items-center justify-center border-4 transition-all ${user.theme === theme ? 'border-gray-800 dark:border-white scale-110' : 'border-transparent'}`}
                            style={{ backgroundColor: `rgb(${THEMES[theme].primary})` }}
                        >
                            {user.theme === theme && <Check size={24} className="text-white" strokeWidth={3} />}
                        </div>
                        <span className={`text-xs font-bold capitalize ${user.theme === theme ? 'text-gray-800 dark:text-white' : 'text-gray-400'}`}>
                            {theme}
                        </span>
                    </button>
                ))}
             </div>
           </div>

           <div className="h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

          {/* Language Section */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Language</h3>
            <div className="space-y-3">
              {(['en', 'fr'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang);
                    onUpdateLanguage?.(lang);
                  }}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${
                    language === lang
                      ? 'bg-brand-orange text-white shadow-md'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:border-brand-orange'
                  }`}
                >
                  <Globe size={20} />
                  <span className="font-bold">{lang === 'en' ? 'English' : 'Français'}</span>
                  {language === lang && <Check size={20} className="ml-auto" />}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

          {/* Manage Habits Section */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Manage Habits</h3>
            <div className="space-y-3">
                {HABITS.map(habit => {
                    const isActive = activeHabits.includes(habit.id);
                    const Icon = ICON_MAP[habit.iconName];
                    const customName = user.customHabitNames?.[habit.id] || habit.title;

                    return (
                        <div
                            key={habit.id}
                            className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                                isActive 
                                    ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700' 
                                    : 'bg-gray-50 dark:bg-gray-900 border-transparent opacity-60'
                            }`}
                        >
                            <div className="flex items-center gap-3 flex-1">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? '' : 'grayscale'}`} style={{ backgroundColor: isActive ? habit.hex : '#ddd', color: isActive ? 'white' : '#888' }}>
                                    <Icon size={16} />
                                </div>
                                
                                {editingHabitId === habit.id ? (
                                    <div className="flex items-center gap-2 flex-1">
                                        <input 
                                            value={editHabitName}
                                            onChange={(e) => setEditHabitName(e.target.value)}
                                            className="w-full bg-gray-50 dark:bg-gray-700 border-b border-brand-orange outline-none text-sm font-bold px-1 py-0.5"
                                            autoFocus
                                            onKeyDown={(e) => e.key === 'Enter' && saveHabitName(habit.id)}
                                        />
                                        <button onClick={() => saveHabitName(habit.id)} className="text-green-500"><Check size={16} /></button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 group">
                                        <span className={`font-bold text-sm ${isActive ? 'text-gray-800 dark:text-white' : 'text-gray-500'}`}>{customName}</span>
                                        {isActive && (
                                            <button 
                                                onClick={() => startEditingHabit(habit.id, customName)}
                                                className="text-gray-300 hover:text-brand-orange opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <Pencil size={12} />
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                            
                            <button 
                                onClick={() => handleToggleHabit(habit.id)}
                                className={isActive ? 'text-brand-orange' : 'text-gray-300'}
                            >
                                {isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                            </button>
                        </div>
                    );
                })}
            </div>
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

          {/* Help & FAQ Section */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Help & Guide</h3>
            <div className="space-y-3">
                {[
                    { id: 'streak', q: 'How do Streaks work?', a: 'Complete at least 70% of your active habits daily to keep your streak alive. If you miss a day, your streak resets unless you have a Freeze.' },
                    { id: 'freeze', q: 'What is a Streak Freeze?', a: 'An item you can buy in the Shop with XP. It automatically activates if you miss a day, protecting your streak once.' },
                    { id: 'xp', q: 'How do I earn XP?', a: 'You earn 10 XP for every habit completed. Perfect days (All Active) give bonus XP. Use XP to buy items in the Shop.' },
                    { id: 'levels', q: 'What are Levels?', a: 'Levels show your overall progress. Earn XP to level up. Higher levels unlock special badges!' }
                ].map((item) => (
                    <div key={item.id} className="border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden">
                        <button 
                            onClick={() => toggleFaq(item.id)}
                            className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <HelpCircle size={18} className="text-brand-orange" />
                                <span className="font-bold text-sm text-gray-700 dark:text-gray-200">{item.q}</span>
                            </div>
                            {expandedFaq === item.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                        </button>
                        {expandedFaq === item.id && (
                            <div className="px-4 pb-4 pt-0 text-sm text-gray-500 dark:text-gray-400 leading-relaxed bg-gray-50/50 dark:bg-gray-800/50">
                                <div className="h-px bg-gray-100 dark:bg-gray-700 mb-3 w-full"></div>
                                {item.a}
                            </div>
                        )}
                    </div>
                ))}
            </div>
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

          {/* Appearance Section */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Appearance & Feel</h3>
             
             {/* Dark Mode */}
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <Moon size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Dark Mode</p>
                    <p className="text-xs text-gray-400 font-medium">Easy on the eyes</p>
                </div>
                </div>
                <button 
                onClick={() => handleToggle('darkMode')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings.darkMode ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-gray-700'}`}
                >
                <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.darkMode ? 'translate-x-6' : ''}`} />
                </button>
            </div>
            
            {/* Reduced Motion */}
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <ZapOff size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Reduce Motion</p>
                    <p className="text-xs text-gray-400 font-medium">Minimize animations</p>
                </div>
                </div>
                <button 
                onClick={() => handleToggle('reduceMotion')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings.reduceMotion ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-gray-700'}`}
                >
                <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.reduceMotion ? 'translate-x-6' : ''}`} />
                </button>
            </div>

            {/* Sound Effects */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Volume2 size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Sound Effects</p>
                    <p className="text-xs text-gray-400 font-medium">Rewards & completion</p>
                </div>
                </div>
                <button 
                onClick={() => handleToggle('soundEnabled')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings.soundEnabled ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-gray-700'}`}
                >
                <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.soundEnabled ? 'translate-x-6' : ''}`} />
                </button>
            </div>

            {/* Haptic Feedback */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 flex items-center justify-center">
                    <Smartphone size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Haptic Feedback</p>
                    <p className="text-xs text-gray-400 font-medium">Vibrate on success</p>
                </div>
                </div>
                <button 
                onClick={() => handleToggle('hapticsEnabled')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings.hapticsEnabled ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-gray-700'}`}
                >
                <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.hapticsEnabled ? 'translate-x-6' : ''}`} />
                </button>
            </div>
          </div>
          
          <div className="h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

          {/* Integrations Section */}
          <div>
             <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Integrations</h3>
             
             {/* Google Fit */}
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center">
                    <Activity size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Google Fit</p>
                    <p className="text-xs text-gray-400 font-medium">{integrations.googleFit ? 'Syncing steps & activities' : 'Connect to sync steps'}</p>
                </div>
                </div>
                <button 
                onClick={() => handleToggleIntegration('googleFit')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${integrations.googleFit ? 'bg-brand-orange justify-end' : 'bg-gray-200 dark:bg-gray-700 justify-start'}`}
                disabled={loading.googleFit}
                >
                    {loading.googleFit ? (
                        <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mx-1">
                             <Loader2 size={14} className="animate-spin text-gray-400" />
                        </div>
                    ) : (
                         <div className="w-6 h-6 rounded-full bg-white shadow-sm mx-1" />
                    )}
                </button>
            </div>

            {/* Apple Health */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center">
                    <Activity size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Apple Health</p>
                    <p className="text-xs text-gray-400 font-medium">{integrations.appleHealth ? 'Syncing steps & activities' : 'Connect to sync steps'}</p>
                </div>
                </div>
                <button 
                onClick={() => handleToggleIntegration('appleHealth')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${integrations.appleHealth ? 'bg-brand-orange justify-end' : 'bg-gray-200 dark:bg-gray-700 justify-start'}`}
                disabled={loading.appleHealth}
                >
                   {loading.appleHealth ? (
                        <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mx-1">
                             <Loader2 size={14} className="animate-spin text-gray-400" />
                        </div>
                    ) : (
                         <div className="w-6 h-6 rounded-full bg-white shadow-sm mx-1" />
                    )}
                </button>
            </div>
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

          {/* Notifications Section */}
          <div>
             <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Reminders</h3>

            {/* Morning */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 flex items-center justify-center">
                    <Sun size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Morning Motivation</p>
                    <input 
                    type="time" 
                    value={settings.morningTime}
                    onChange={(e) => handleChangeTime('morningTime', e.target.value)}
                    className="text-xs text-gray-400 font-bold bg-transparent outline-none dark:text-gray-500"
                    disabled={!settings.morning}
                    />
                </div>
                </div>
                <button 
                onClick={() => handleToggle('morning')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings.morning ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-gray-700'}`}
                >
                <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.morning ? 'translate-x-6' : ''}`} />
                </button>
            </div>

            {/* Noon */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center">
                    <Utensils size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Lunch Check-in</p>
                    <input 
                    type="time" 
                    value={settings.noonTime}
                    onChange={(e) => handleChangeTime('noonTime', e.target.value)}
                    className="text-xs text-gray-400 font-bold bg-transparent outline-none dark:text-gray-500"
                    disabled={!settings.noon}
                    />
                </div>
                </div>
                <button 
                onClick={() => handleToggle('noon')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings.noon ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-gray-700'}`}
                >
                <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.noon ? 'translate-x-6' : ''}`} />
                </button>
            </div>

            {/* Evening */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Moon size={20} />
                </div>
                <div>
                    <p className="font-bold text-gray-800 dark:text-white">Daily Recap</p>
                    <input 
                    type="time" 
                    value={settings.eveningTime}
                    onChange={(e) => handleChangeTime('eveningTime', e.target.value)}
                    className="text-xs text-gray-400 font-bold bg-transparent outline-none dark:text-gray-500"
                    disabled={!settings.evening}
                    />
                </div>
                </div>
                <button 
                onClick={() => handleToggle('evening')}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings.evening ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-gray-700'}`}
                >
                <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.evening ? 'translate-x-6' : ''}`} />
                </button>
            </div>
            
             {/* Test Button */}
             <button 
                onClick={handleTestNotification}
                className="w-full py-3 border-2 border-brand-orange border-dashed rounded-xl text-brand-orange font-bold text-sm hover:bg-orange-50 dark:hover:bg-brand-orange/10 transition-colors flex items-center justify-center gap-2"
             >
                <Bell size={16} /> Test Notification
             </button>
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

          {/* Weigh In */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 dark:bg-brand-orange/20 text-brand-orange flex items-center justify-center">
                <Scale size={20} />
              </div>
              <div>
                <p className="font-bold text-gray-800 dark:text-white">Monday Weigh-in</p>
                <p className="text-xs text-gray-400 font-medium">Every Monday at 8:00 AM</p>
              </div>
            </div>
            <button 
              onClick={() => handleToggle('weighIn')}
              className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${settings.weighIn ? 'bg-brand-orange' : 'bg-gray-200 dark:bg-gray-700'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.weighIn ? 'translate-x-6' : ''}`} />
            </button>
          </div>
          
          <div className="h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

          {/* Data & Privacy */}
          <div>
             <h3 className="text-xs font-bold text-red-400 uppercase mb-4 tracking-wider">Data & Privacy</h3>
             
             {/* Export Data */}
             <button 
                onClick={onExportData}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors mb-4"
             >
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-700 flex items-center justify-center shadow-sm text-gray-500">
                    <Download size={20} />
                </div>
                <div className="text-left">
                    <p className="font-bold">Export Data</p>
                    <p className="text-xs opacity-70">Download your data as JSON</p>
                </div>
             </button>

             <button
                onClick={onLogout}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors mb-4"
             >
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-700 flex items-center justify-center shadow-sm">
                    <LogOut size={20} />
                </div>
                <div className="text-left">
                    <p className="font-bold">Logout</p>
                    <p className="text-xs opacity-70">Sign out of your account</p>
                </div>
             </button>

             {!showConfirmReset ? (
                <button
                    onClick={() => setShowConfirmReset(true)}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-red-50 dark:bg-red-900/10 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                >
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-red-900/30 flex items-center justify-center shadow-sm">
                        <Trash2 size={20} />
                    </div>
                    <div className="text-left">
                        <p className="font-bold">Reset Data</p>
                        <p className="text-xs opacity-70">Clear all progress and start over</p>
                    </div>
                </button>
             ) : (
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-2xl border border-red-200 dark:border-red-900">
                    <p className="text-red-600 dark:text-red-400 font-bold mb-3 text-sm">Are you sure? This cannot be undone.</p>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setShowConfirmReset(false)}
                            className="flex-1 py-2 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold rounded-lg shadow-sm"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={() => {
                                onResetData();
                                setShowConfirmReset(false);
                            }}
                            className="flex-1 py-2 bg-red-500 text-white font-bold rounded-lg shadow-sm hover:bg-red-600"
                        >
                            Confirm Reset
                        </button>
                    </div>
                </div>
             )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 mb-4 flex items-start gap-2 text-xs text-gray-400 text-center justify-center opacity-70 px-4">
             <AlertTriangle size={16} className="shrink-0" />
             <p>
                Disclaimer: 7Habits is a lifestyle tracking tool, not a medical device. 
                Please consult a healthcare professional for weight loss advice.
            </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;