
import React, { useState } from 'react';
import { User, Badge } from '../types';
import { BADGES, ICON_MAP } from '../constants';
import { Camera, Edit2, Save, Settings as SettingsIcon, RefreshCw, Lock, Snowflake, X, BrainCircuit, Droplets, Footprints } from 'lucide-react';

interface ProfileProps {
  user: User;
  badges: Badge[];
  onUpdateUser: (user: Partial<User>) => void;
  onOpenSettings?: () => void;
}

const AVATAR_COLORS = [
    { id: 'bg-gray-100', level: 1 },
    { id: 'bg-blue-100', level: 1 },
    { id: 'bg-green-100', level: 2 },
    { id: 'bg-yellow-100', level: 3 },
    { id: 'bg-orange-100', level: 5 },
    { id: 'bg-red-100', level: 7 },
    { id: 'bg-pink-100', level: 8 },
    { id: 'bg-purple-100', level: 10 }
];

const Profile: React.FC<ProfileProps> = ({ user, badges, onUpdateUser, onOpenSettings }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editGoal, setEditGoal] = useState(user.goalWeight.toString());
  const [editAvatarSeed, setEditAvatarSeed] = useState(user.avatarSeed || user.name);
  const [editAvatarBg, setEditAvatarBg] = useState(user.avatarBg || 'bg-gray-100');
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  const handleSave = () => {
    onUpdateUser({
      name: editName,
      goalWeight: Number(editGoal),
      avatarSeed: editAvatarSeed,
      avatarBg: editAvatarBg
    });
    setIsEditing(false);
  };

  const handleRandomizeAvatar = () => {
    const randomSeed = Math.random().toString(36).substring(7);
    setEditAvatarSeed(randomSeed);
  };

  const getSmartInsights = () => {
      // Water: ~35ml per kg
      const waterLiters = (user.currentWeight * 0.035).toFixed(1);
      
      // Steps based on Activity Level
      let stepGoal = '10k';
      if (user.activityLevel === 'sedentary') stepGoal = '5,000';
      if (user.activityLevel === 'light') stepGoal = '7,500';
      if (user.activityLevel === 'moderate') stepGoal = '10,000';
      if (user.activityLevel === 'active') stepGoal = '12,000+';

      return { waterLiters, stepGoal };
  };

  const insights = getSmartInsights();

  return (
    <div className="flex-1 overflow-y-auto pb-24 bg-brand-bg dark:bg-brand-darkBg transition-colors duration-300">
      <div className="relative bg-brand-orange h-48 rounded-b-[3rem] mb-16 transition-colors duration-500">
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
            <div className="relative">
                <div className={`w-32 h-32 rounded-full p-1 shadow-xl transition-colors duration-300 ${isEditing ? 'bg-white' : 'bg-white dark:bg-brand-cardDark'}`}>
                    <div className={`w-full h-full rounded-full overflow-hidden ${isEditing ? editAvatarBg : user.avatarBg}`}>
                        <img 
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${isEditing ? editAvatarSeed : user.avatarSeed}`} 
                            alt="Avatar" 
                            className="w-full h-full"
                        />
                    </div>
                </div>
                {isEditing ? (
                    <button 
                        onClick={handleRandomizeAvatar}
                        className="absolute bottom-0 right-0 bg-gray-800 text-white p-2 rounded-full shadow-lg hover:bg-gray-700 transition-colors"
                        title="Randomize Look"
                    >
                        <RefreshCw size={16} />
                    </button>
                ) : (
                    <button 
                        onClick={() => setIsEditing(true)}
                        className="absolute bottom-0 right-0 bg-gray-800 text-white p-2 rounded-full shadow-lg hover:bg-gray-700 transition-colors"
                    >
                        <Edit2 size={16} />
                    </button>
                )}
            </div>
        </div>
      </div>

      <div className="px-6 text-center">
        {!isEditing ? (
            <div className="mb-6">
                <h1 className="text-2xl font-extrabold text-gray-800 dark:text-white flex justify-center items-center gap-2">
                    {user.name}
                </h1>
                <p className="text-gray-500 font-medium">Joined {new Date(user.joinedDate).toLocaleDateString()}</p>
            </div>
        ) : (
            <div className="mb-8 bg-white dark:bg-brand-cardDark p-6 rounded-2xl shadow-lg animate-pop">
                <div className="text-left mb-4">
                    <label className="text-xs font-bold text-gray-400 uppercase">Name</label>
                    <input 
                        className="w-full border-b-2 border-brand-orange/20 focus:border-brand-orange outline-none py-2 text-lg font-bold text-gray-800 dark:text-white bg-transparent"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                    />
                </div>
                
                <div className="text-left mb-4">
                    <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Avatar Background</label>
                    <div className="flex gap-2 justify-between overflow-x-auto pb-2 hide-scrollbar">
                        {AVATAR_COLORS.map(color => {
                            const isLocked = user.level < color.level;
                            return (
                                <button
                                    key={color.id}
                                    onClick={() => !isLocked && setEditAvatarBg(color.id)}
                                    disabled={isLocked}
                                    className={`w-8 h-8 shrink-0 rounded-full ${color.id} border-2 relative flex items-center justify-center transition-all
                                        ${editAvatarBg === color.id ? 'border-gray-800 dark:border-white scale-110' : 'border-transparent'}
                                        ${isLocked ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}
                                    `}
                                    title={isLocked ? `Unlocks at Level ${color.level}` : ''}
                                >
                                    {isLocked && <Lock size={12} className="text-gray-500" />}
                                </button>
                            );
                        })}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 italic">Level up to unlock new colors!</p>
                </div>

                <div className="text-left mb-6">
                    <label className="text-xs font-bold text-gray-400 uppercase">Goal Weight (kg)</label>
                    <input 
                        type="number"
                        className="w-full border-b-2 border-brand-orange/20 focus:border-brand-orange outline-none py-2 text-lg font-bold text-gray-800 dark:text-white bg-transparent"
                        value={editGoal}
                        onChange={(e) => setEditGoal(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setIsEditing(false)}
                        className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-bold py-3 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave}
                        className="flex-1 bg-brand-orange text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-brand-dark"
                    >
                        <Save size={18} /> Save
                    </button>
                </div>
            </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-white dark:bg-brand-cardDark p-3 rounded-2xl shadow-sm transition-colors">
                <p className="text-2xl font-black text-brand-orange">{user.streak}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase">Streak</p>
            </div>
            <div className="bg-white dark:bg-brand-cardDark p-3 rounded-2xl shadow-sm transition-colors">
                <p className="text-2xl font-black text-brand-orange">{user.level}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase">Level</p>
            </div>
            <div className="bg-white dark:bg-brand-cardDark p-3 rounded-2xl shadow-sm flex flex-col items-center justify-center transition-colors">
                 <div className="flex items-center gap-1 text-blue-500">
                    <Snowflake size={18} />
                    <p className="text-2xl font-black">{user.inventory?.streakFreeze || 0}</p>
                 </div>
                <p className="text-[10px] text-gray-400 font-bold uppercase">Freezes</p>
            </div>
        </div>
        
        {/* Smart Insights Card */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-4 text-white shadow-lg mb-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-3 opacity-20">
                 <BrainCircuit size={60} />
             </div>
             <div className="relative z-10 text-left">
                 <div className="flex items-center gap-2 mb-3">
                     <BrainCircuit size={18} />
                     <h3 className="text-sm font-bold uppercase tracking-wider">Smart Insights</h3>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                     <div>
                         <div className="flex items-center gap-1 text-blue-200 mb-1">
                             <Droplets size={14} />
                             <span className="text-xs font-bold">Daily Water</span>
                         </div>
                         <p className="text-xl font-black">{insights.waterLiters} L</p>
                         <p className="text-[10px] opacity-80">Based on weight</p>
                     </div>
                     <div>
                          <div className="flex items-center gap-1 text-indigo-200 mb-1">
                             <Footprints size={14} />
                             <span className="text-xs font-bold">Step Goal</span>
                         </div>
                         <p className="text-xl font-black">{insights.stepGoal}</p>
                         <p className="text-[10px] opacity-80">Based on activity</p>
                     </div>
                 </div>
             </div>
        </div>

        {/* Badges Section */}
        <div className="text-left mb-8">
            <h3 className="text-lg font-extrabold text-gray-800 dark:text-white mb-4 ml-1">My Badges</h3>
            <div className="grid grid-cols-4 gap-2">
                 {badges.map((badge) => {
                    const Icon = ICON_MAP[badge.icon];
                    return (
                        <button 
                            key={badge.id}
                            onClick={() => setSelectedBadge(badge)}
                            className={`aspect-square rounded-xl flex items-center justify-center border-2 transition-all ${
                                badge.unlocked 
                                ? 'bg-white dark:bg-brand-cardDark border-transparent shadow-sm hover:scale-105 active:scale-95' 
                                : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-50'
                            }`}
                        >
                            <div className={badge.unlocked ? badge.color : 'text-gray-300 dark:text-gray-600'}>
                                {badge.unlocked ? <Icon size={24} /> : <Lock size={20} />}
                            </div>
                        </button>
                    );
                 })}
            </div>
        </div>

        <button 
            onClick={onOpenSettings}
            className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 font-bold py-4 rounded-xl mb-4 flex items-center justify-center gap-2 transition-colors"
        >
            <SettingsIcon size={20} /> Settings
        </button>
      </div>

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop p-6">
            <div className="bg-white dark:bg-brand-cardDark w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
                <button 
                    onClick={() => setSelectedBadge(null)}
                    className="absolute top-4 right-4 bg-gray-100 dark:bg-gray-700 p-2 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
                >
                    <X size={20} />
                </button>
                
                <div className="flex flex-col items-center text-center pt-4">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${selectedBadge.unlocked ? `bg-opacity-10 bg-current ${selectedBadge.color}` : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                        {(() => {
                            const Icon = ICON_MAP[selectedBadge.icon];
                            return <Icon size={48} />;
                        })()}
                    </div>
                    
                    <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-2">{selectedBadge.name}</h3>
                    <p className="text-gray-500 dark:text-gray-300 font-medium leading-relaxed mb-6">
                        {selectedBadge.unlocked ? selectedBadge.description : "Keep playing to unlock this badge!"}
                    </p>
                    
                    <div className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider ${selectedBadge.unlocked ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                        {selectedBadge.unlocked ? 'Unlocked' : 'Locked'}
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Profile;