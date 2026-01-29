
import React, { useState, useRef } from 'react';
import { User, Badge } from '../types';
import { BADGES, ICON_MAP } from '../constants';
import { Edit2, Save, Settings as SettingsIcon, RefreshCw, Lock, Snowflake, X, Link2, Check, AlertCircle, Target, ImagePlus, Loader } from 'lucide-react';
import { supabaseService } from '../services/supabaseService';
import { IconWrapper } from './IconWrapper';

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editAvatarSeed, setEditAvatarSeed] = useState(user.avatarSeed || user.name);
  const [editAvatarBg, setEditAvatarBg] = useState(user.avatarBg || 'bg-gray-100');
  const [editAvatarUrl, setEditAvatarUrl] = useState(user.avatarUrl || '');
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  const [isEditingGoalWeight, setIsEditingGoalWeight] = useState(false);
  const [goalWeightInput, setGoalWeightInput] = useState(user.goalWeight.toString());
  const [goalWeightError, setGoalWeightError] = useState('');

  const [isEditingReferralCode, setIsEditingReferralCode] = useState(false);
  const [referralCode, setReferralCode] = useState(user.referralCode || '');
  const [referralCodeError, setReferralCodeError] = useState('');
  const [referralCodeSuccess, setReferralCodeSuccess] = useState(false);
  const [isCheckingCode, setIsCheckingCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleSave = () => {
    onUpdateUser({
      name: editName,
      avatarSeed: editAvatarSeed,
      avatarBg: editAvatarBg,
      avatarUrl: editAvatarUrl || undefined
    });
    setIsEditing(false);
  };

  const handleAvatarUpload = async (file: File) => {
    setIsUploadingAvatar(true);
    setUploadError('');

    const result = await supabaseService.uploadAvatarImage(user.id, file);

    if (result.success && result.url) {
      setEditAvatarUrl(result.url);
      setUploadError('');
    } else {
      setUploadError(result.error || 'Failed to upload image');
    }

    setIsUploadingAvatar(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleAvatarUpload(file);
    }
  };

  const handleRemoveAvatarImage = async () => {
    setIsUploadingAvatar(true);
    const result = await supabaseService.removeAvatarImage(user.id);
    if (result.success) {
      setEditAvatarUrl('');
      setUploadError('');
    } else {
      setUploadError(result.error || 'Failed to remove avatar');
    }
    setIsUploadingAvatar(false);
  };

  const handleRandomizeAvatar = () => {
    const randomSeed = Math.random().toString(36).substring(7);
    setEditAvatarSeed(randomSeed);
  };

  const handleSaveGoalWeight = () => {
    setGoalWeightError('');
    const weight = Number(goalWeightInput);

    if (!goalWeightInput || isNaN(weight) || weight <= 0) {
      setGoalWeightError('Please enter a valid weight');
      return;
    }

    onUpdateUser({ goalWeight: weight });
    setIsEditingGoalWeight(false);
  };

  const handleSaveReferralCode = async () => {
    setReferralCodeError('');
    setReferralCodeSuccess(false);
    setIsCheckingCode(true);

    const result = await supabaseService.updateReferralCode(user.id, referralCode);

    setIsCheckingCode(false);

    if (result.success) {
      setReferralCodeSuccess(true);
      setIsEditingReferralCode(false);
      onUpdateUser({ referralCode: referralCode.toLowerCase() });
      setTimeout(() => setReferralCodeSuccess(false), 3000);
    } else {
      setReferralCodeError(result.error || 'Failed to update code');
    }
  };

  const handleCopyReferralLink = () => {
    const link = `${window.location.origin}/?invite=${user.referralCode}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto pb-24 bg-brand-bg dark:bg-brand-darkBg transition-colors duration-300">
      <div className="relative bg-brand-orange h-48 rounded-b-[3rem] mb-16 transition-colors duration-500 overflow-visible">
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 z-10">
            <div className="relative group">
                <div className={`w-32 h-32 rounded-full p-1 shadow-xl transition-colors duration-300 ${isEditing ? 'bg-white' : 'bg-white dark:bg-brand-cardDark'}`}>
                    <div className={`w-full h-full rounded-full overflow-hidden ${editAvatarUrl ? '' : isEditing ? editAvatarBg : user.avatarBg}`}>
                        <img
                            src={editAvatarUrl ? editAvatarUrl : `https://api.dicebear.com/7.x/avataaars/svg?seed=${isEditing ? editAvatarSeed : user.avatarSeed}`}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>
                {isEditing && (
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploadingAvatar}
                            className="bg-gray-800 text-white p-2 rounded-full shadow-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Upload Image"
                        >
                            {isUploadingAvatar ? <Loader size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                        </button>
                        <button
                            onClick={handleRandomizeAvatar}
                            disabled={isUploadingAvatar}
                            className="bg-gray-800 text-white p-2 rounded-full shadow-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Randomize Look"
                        >
                            <RefreshCw size={16} />
                        </button>
                    </div>
                )}
                {!isEditing && (
                    <button
                        onClick={() => setIsEditing(true)}
                        className="absolute -bottom-1 -right-1 bg-gray-800 text-white p-2 rounded-full shadow-lg hover:bg-gray-700 transition-colors"
                    >
                        <Edit2 size={16} />
                    </button>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                />
            </div>
        </div>
      </div>

      <div className="px-6 text-center pt-8">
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

                {uploadError && (
                    <div className="flex items-center gap-2 text-red-500 text-xs font-bold animate-pop mb-4">
                        <AlertCircle size={14} /> {uploadError}
                    </div>
                )}

                {editAvatarUrl && (
                    <div className="mb-4">
                        <button
                            onClick={handleRemoveAvatarImage}
                            disabled={isUploadingAvatar}
                            className="w-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 font-bold py-2 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Remove Avatar Image
                        </button>
                    </div>
                )}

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

        {/* Goal Weight Section */}
        <div className="text-left mb-6">
            <div className="bg-white dark:bg-brand-cardDark p-4 rounded-2xl shadow-sm transition-colors">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Target className="text-brand-orange" size={20} />
                        <h3 className="text-sm font-extrabold text-gray-800 dark:text-white">Goal Weight</h3>
                    </div>
                </div>

                {!isEditingGoalWeight ? (
                    <div className="space-y-3">
                        <div className="bg-brand-orange/10 dark:bg-brand-orange/20 px-4 py-3 rounded-lg">
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase mb-1">Target</p>
                            <p className="text-3xl font-black text-brand-orange">{user.goalWeight} kg</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="bg-gray-50 dark:bg-gray-700 px-3 py-2 rounded-lg">
                                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase">Current</p>
                                <p className="font-black text-gray-800 dark:text-white">{user.currentWeight} kg</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 px-3 py-2 rounded-lg">
                                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase">To Go</p>
                                <p className="font-black text-gray-800 dark:text-white">{Math.abs(user.goalWeight - user.currentWeight).toFixed(1)} kg</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsEditingGoalWeight(true)}
                            className="w-full bg-brand-orange/10 text-brand-orange font-bold py-2 rounded-lg hover:bg-brand-orange/20 transition-colors flex items-center justify-center gap-2"
                        >
                            <Edit2 size={16} /> Change Goal
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3 animate-pop">
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase block mb-2">New Goal Weight (kg)</label>
                            <input
                                type="number"
                                value={goalWeightInput}
                                onChange={(e) => {
                                    setGoalWeightInput(e.target.value);
                                    setGoalWeightError('');
                                }}
                                placeholder="e.g., 70"
                                className="w-full bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 focus:border-brand-orange outline-none px-3 py-2 rounded-lg text-lg font-bold text-gray-800 dark:text-white"
                            />
                            <p className="text-xs text-gray-400 mt-1">Enter a positive number</p>
                        </div>

                        {goalWeightError && (
                            <div className="flex items-center gap-2 text-red-500 text-xs font-bold animate-pop">
                                <AlertCircle size={14} /> {goalWeightError}
                            </div>
                        )}

                        <div className="flex gap-2">
                            <button
                                onClick={() => {
                                    setIsEditingGoalWeight(false);
                                    setGoalWeightInput(user.goalWeight.toString());
                                    setGoalWeightError('');
                                }}
                                className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-bold py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveGoalWeight}
                                disabled={!goalWeightInput}
                                className="flex-1 bg-brand-orange text-white font-bold py-2 rounded-lg hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                            >
                                <Save size={16} /> Save Goal
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* Referral Code Section */}
        <div className="text-left mb-6">
            <div className="bg-white dark:bg-brand-cardDark p-4 rounded-2xl shadow-sm transition-colors">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Link2 className="text-brand-orange" size={20} />
                        <h3 className="text-sm font-extrabold text-gray-800 dark:text-white">My Referral Code</h3>
                    </div>
                    {referralCodeSuccess && (
                        <div className="flex items-center gap-1 text-green-500 text-xs font-bold animate-pop">
                            <Check size={14} /> Saved!
                        </div>
                    )}
                </div>

                {!isEditingReferralCode ? (
                    <div>
                        {user.referralCode ? (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <code className="bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg font-mono text-sm font-bold text-brand-orange flex-1">
                                        {user.referralCode}
                                    </code>
                                    <button
                                        onClick={() => setIsEditingReferralCode(true)}
                                        className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                        title="Edit code"
                                    >
                                        <Edit2 size={16} className="text-gray-600 dark:text-gray-300" />
                                    </button>
                                </div>
                                <button
                                    onClick={handleCopyReferralLink}
                                    className="w-full bg-brand-orange/10 text-brand-orange font-bold py-2 rounded-lg hover:bg-brand-orange/20 transition-colors flex items-center justify-center gap-2"
                                >
                                    {copiedLink ? (
                                        <>
                                            <Check size={16} /> Copied!
                                        </>
                                    ) : (
                                        <>
                                            <Link2 size={16} /> Copy Invite Link
                                        </>
                                    )}
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsEditingReferralCode(true)}
                                className="w-full bg-brand-orange text-white font-bold py-3 rounded-lg hover:bg-brand-dark transition-colors"
                            >
                                Create My Code
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="space-y-3 animate-pop">
                        <div>
                            <input
                                type="text"
                                value={referralCode}
                                onChange={(e) => {
                                    setReferralCode(e.target.value);
                                    setReferralCodeError('');
                                }}
                                placeholder="e.g., flo, marie2024"
                                className="w-full bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 focus:border-brand-orange outline-none px-3 py-2 rounded-lg font-mono text-sm text-gray-800 dark:text-white"
                                maxLength={20}
                            />
                            <p className="text-xs text-gray-400 mt-1">3-20 characters, letters and numbers only</p>
                        </div>

                        {referralCodeError && (
                            <div className="flex items-center gap-2 text-red-500 text-xs font-bold animate-pop">
                                <AlertCircle size={14} /> {referralCodeError}
                            </div>
                        )}

                        <div className="flex gap-2">
                            <button
                                onClick={() => {
                                    setIsEditingReferralCode(false);
                                    setReferralCode(user.referralCode || '');
                                    setReferralCodeError('');
                                }}
                                className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-bold py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveReferralCode}
                                disabled={isCheckingCode || !referralCode}
                                className="flex-1 bg-brand-orange text-white font-bold py-2 rounded-lg hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                            >
                                {isCheckingCode ? (
                                    <>
                                        <RefreshCw size={16} className="animate-spin" /> Checking...
                                    </>
                                ) : (
                                    <>
                                        <Save size={16} /> Save
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* Badges Section */}
        <div className="text-left mb-8">
            <h3 className="text-lg font-extrabold text-gray-800 dark:text-white mb-4 ml-1">My Badges</h3>
            <div className="grid grid-cols-4 gap-2">
                 {badges.map((badge) => {
                    const Icon = ICON_MAP[badge.icon];
                    const colorMap: Record<string, string> = {
                      'text-orange-500': '#FF6B35',
                      'text-blue-500': '#3B82F6',
                      'text-yellow-500': '#FFC107',
                      'text-red-500': '#F44336',
                      'text-purple-500': '#9C27B0',
                      'text-green-500': '#4CAF50',
                    };
                    const iconColor = colorMap[badge.color] || '#9CA3AF';

                    return (
                        <button
                            key={badge.id}
                            onClick={() => setSelectedBadge(badge)}
                            className={`aspect-square rounded-2xl flex items-center justify-center border-2 transition-all relative group ${
                                badge.unlocked
                                ? 'border-transparent'
                                : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                            }`}
                        >
                            {badge.unlocked ? (
                                <IconWrapper
                                    icon={Icon}
                                    color={iconColor}
                                    size="sm"
                                    variant="gradient"
                                    isCompleted={badge.unlocked}
                                    animate={true}
                                />
                            ) : (
                                <div className="relative">
                                    <IconWrapper
                                        icon={Icon}
                                        color="#9CA3AF"
                                        size="sm"
                                        variant="flat"
                                        isCompleted={false}
                                        animate={false}
                                    />
                                    <div className="absolute inset-0 rounded-full flex items-center justify-center bg-black/40">
                                        <Lock size={14} className="text-white" />
                                    </div>
                                </div>
                            )}
                        </button>
                    );
                 })}
            </div>
        </div>

        <button
            onClick={onOpenSettings}
            className="w-full bg-black hover:bg-gray-900 text-white font-bold py-4 rounded-xl mb-4 flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-95"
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
                    {(() => {
                        const Icon = ICON_MAP[selectedBadge.icon];
                        const colorMap: Record<string, string> = {
                          'text-orange-500': '#FF6B35',
                          'text-blue-500': '#3B82F6',
                          'text-yellow-500': '#FFC107',
                          'text-red-500': '#F44336',
                          'text-purple-500': '#9C27B0',
                          'text-green-500': '#4CAF50',
                        };
                        const iconColor = colorMap[selectedBadge.color] || '#9CA3AF';

                        return (
                            <div className="mb-6">
                                <IconWrapper
                                    icon={Icon}
                                    color={selectedBadge.unlocked ? iconColor : '#9CA3AF'}
                                    size="xl"
                                    variant={selectedBadge.unlocked ? '3d' : 'flat'}
                                    isCompleted={selectedBadge.unlocked}
                                    animate={selectedBadge.unlocked}
                                />
                            </div>
                        );
                    })()}
                    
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