
import React, { useState, useEffect } from 'react';
import { User, Friend } from '../types';
import { supabaseService } from '../services/supabaseService';
import { useAuth } from '../contexts/AuthContext';
import { Snowflake, ShoppingBag, Users, Zap, Heart, Hand, Swords, Check, X, Award, Flame } from 'lucide-react';

interface LeaderboardProps {
  user: User;
  onBuyItem: (cost: number, itemName: string) => void;
  onNudge: (friendName: string) => void;
  onClaimChallenge: () => void;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ user, onBuyItem, onNudge, onClaimChallenge }) => {
  const { user: authUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'ranking' | 'shop'>('ranking');
  const [nudgedFriends, setNudgedFriends] = useState<string[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authUser) return;
    loadFriends();
  }, [authUser]);

  const loadFriends = async () => {
    if (!authUser) return;
    try {
      const friendsData = await supabaseService.getFriends(authUser.id);
      setFriends(friendsData);
      setLoading(false);
    } catch (error) {
      console.error('Error loading friends:', error);
      setLoading(false);
    }
  };

  const getRanking = () => {
    const allUsers: Friend[] = [
      ...friends,
      { id: 'user', name: user.name, avatarSeed: user.avatarSeed, xp: user.xp, isUser: true }
    ];
    return allUsers.sort((a, b) => b.xp - a.xp);
  };

  const handleNudgeClick = (e: React.MouseEvent, friendId: string, friendName: string) => {
    e.stopPropagation();
    if (!nudgedFriends.includes(friendId)) {
        onNudge(friendName);
        setNudgedFriends([...nudgedFriends, friendId]);
    }
  };
  
  const challenge = user.challenge || { current: 0, target: 35, claimed: false };
  const progress = Math.min(100, (challenge.current / challenge.target) * 100);

  const ranking = getRanking();

  return (
    <div className="flex-1 overflow-y-auto pb-24 bg-brand-bg dark:bg-brand-darkBg transition-colors duration-300 relative">
      <div className="p-6">
        <h1 className="text-2xl font-extrabold text-gray-800 dark:text-white mb-6">Social & Shop</h1>

        {/* Tab Switcher */}
        <div className="flex bg-white dark:bg-brand-cardDark p-1 rounded-2xl shadow-sm mb-6 transition-colors">
          <button
            onClick={() => setActiveTab('ranking')}
            className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'ranking' ? 'bg-brand-orange text-white shadow-md' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Users size={20} /> League
          </button>
          <button
            onClick={() => setActiveTab('shop')}
            className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'shop' ? 'bg-brand-orange text-white shadow-md' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <ShoppingBag size={20} /> Shop
          </button>
        </div>
        
        {/* Weekly Quest Card - Visible on Ranking Tab */}
        {activeTab === 'ranking' && (
            <div className="bg-gray-800 dark:bg-black rounded-3xl p-5 mb-6 text-white shadow-lg relative overflow-hidden border border-gray-700">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Swords size={80} />
                </div>
                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                             <h3 className="font-extrabold text-lg text-yellow-400 flex items-center gap-2">
                                <Swords size={20} /> Warrior of the Week
                             </h3>
                             <p className="text-gray-300 text-sm font-medium">Complete {challenge.target} habits this week</p>
                        </div>
                        <div className="bg-white/10 px-3 py-1 rounded-lg">
                            <span className="font-bold text-yellow-400">500 XP</span>
                        </div>
                    </div>
                    
                    <div className="mt-4">
                        <div className="flex justify-between text-xs font-bold mb-1">
                            <span>{challenge.current} / {challenge.target}</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                             <div 
                                className="h-full bg-yellow-400 rounded-full transition-all duration-1000"
                                style={{ width: `${progress}%` }}
                             />
                        </div>
                    </div>
                    
                    {progress >= 100 && !challenge.claimed && (
                        <button 
                            onClick={onClaimChallenge}
                            className="w-full mt-4 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 rounded-xl transition-colors animate-pulse"
                        >
                            Claim Reward
                        </button>
                    )}
                    
                     {challenge.claimed && (
                        <div className="w-full mt-4 bg-gray-700 text-gray-400 font-bold py-2 rounded-xl text-center flex items-center justify-center gap-2">
                            <Check size={16} /> Claimed
                        </div>
                    )}
                </div>
            </div>
        )}

        {activeTab === 'ranking' ? (
          <div className="space-y-4">
            {/* Top 3 Podium */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 text-white shadow-lg mb-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10 text-center">
                    <p className="font-bold text-indigo-100 uppercase tracking-widest text-xs mb-1">Current League</p>
                    <h2 className="text-3xl font-black mb-4">Diamond League 💎</h2>
                    <p className="text-sm font-medium opacity-90">Top 3 advance to the next league!</p>
                </div>
            </div>

            <div className="bg-white dark:bg-brand-cardDark rounded-3xl shadow-lg overflow-hidden transition-colors">
              {ranking.map((player, index) => {
                const rank = index + 1;
                let rankColor = 'text-gray-500';
                
                if (rank === 1) { rankColor = 'text-yellow-500'; }
                if (rank === 2) { rankColor = 'text-gray-400'; }
                if (rank === 3) { rankColor = 'text-orange-400'; }

                return (
                  <div 
                    key={player.id} 
                    onClick={() => !player.isUser && setSelectedFriend(player)}
                    className={`flex items-center p-4 border-b border-gray-50 dark:border-gray-800 last:border-0 ${player.isUser ? 'bg-brand-orange/10 dark:bg-brand-orange/5 cursor-default' : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                  >
                    <div className={`w-8 font-black text-lg ${rankColor} text-center mr-2`}>{rank}</div>
                    <div className="relative mr-4">
                        <div className={`w-12 h-12 rounded-full p-0.5 ${rank <= 3 ? 'bg-gradient-to-tr from-yellow-400 to-orange-500' : 'bg-gray-200 dark:bg-gray-600'}`}>
                            <div className={`w-full h-full rounded-full overflow-hidden ${player.isUser ? user.avatarBg : 'bg-white'}`}>
                                <img 
                                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${player.avatarSeed}`} 
                                    alt={player.name}
                                    className="w-full h-full"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex-1">
                        <p className={`font-bold ${player.isUser ? 'text-brand-orange' : 'text-gray-800 dark:text-gray-200'}`}>
                            {player.name} {player.isUser && '(You)'}
                        </p>
                        <p className="text-xs text-gray-400 font-bold uppercase">Level {Math.floor(player.xp / 100) + 1}</p>
                    </div>
                    
                    {!player.isUser && (
                        <button 
                            onClick={(e) => handleNudgeClick(e, player.id, player.name)}
                            disabled={nudgedFriends.includes(player.id)}
                            className={`mr-3 p-2 rounded-full transition-colors ${nudgedFriends.includes(player.id) ? 'bg-gray-100 text-gray-300' : 'bg-orange-50 text-orange-400 hover:bg-orange-100'}`}
                        >
                            <Hand size={18} />
                        </button>
                    )}
                    
                    <div className="font-black text-gray-700 dark:text-gray-300">{player.xp} XP</div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-lg flex justify-between items-center transition-colors">
                <div>
                    <p className="text-xs text-gray-400 font-bold uppercase">Your Balance</p>
                    <p className="text-3xl font-black text-brand-orange">{user.xp} XP</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-brand-orange">
                    <Zap size={24} fill="currentColor" />
                </div>
            </div>

            <h3 className="font-bold text-gray-700 dark:text-white ml-2">Power-ups</h3>
            
            <div className="bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-lg flex items-center gap-4 transition-colors">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-500 shadow-sm">
                    <Snowflake size={32} />
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-gray-800 dark:text-white text-lg">Streak Freeze</h4>
                    <p className="text-sm text-gray-400 leading-tight mb-3">Miss a day without losing your streak.</p>
                    <div className="flex items-center justify-between">
                         <span className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-lg">
                            Inventory: {user.inventory?.streakFreeze || 0}
                         </span>
                         <button 
                            onClick={() => onBuyItem(500, 'freeze')}
                            disabled={user.xp < 500}
                            className="bg-brand-orange text-white px-4 py-2 rounded-xl font-bold text-sm shadow-md disabled:opacity-50 disabled:shadow-none transition-transform active:scale-95"
                         >
                            500 XP
                         </button>
                    </div>
                </div>
            </div>

            {/* Health Potion - Now Active if conditions met */}
             <div className={`bg-white dark:bg-brand-cardDark rounded-3xl p-6 shadow-lg flex items-center gap-4 transition-colors ${user.streak === 0 && user.lastStreak > 0 ? '' : 'opacity-60 grayscale'}`}>
                <div className="w-16 h-16 bg-pink-100 dark:bg-pink-900/30 rounded-2xl flex items-center justify-center text-pink-500 shadow-sm">
                    <Heart size={32} fill={user.streak === 0 && user.lastStreak > 0 ? "currentColor" : "none"} />
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-gray-800 dark:text-white text-lg">Health Potion</h4>
                    <p className="text-sm text-gray-400 leading-tight mb-3">Recover your lost streak of <strong>{user.lastStreak > 0 ? user.lastStreak : '?'} days</strong>.</p>
                    <div className="flex items-center justify-between">
                         <span className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-lg">
                            {user.streak === 0 && user.lastStreak > 0 ? 'Available' : 'Unavailable'}
                         </span>
                         <button 
                            onClick={() => onBuyItem(1000, 'restore')}
                            disabled={user.xp < 1000 || user.streak > 0 || user.lastStreak === 0}
                            className="bg-brand-orange text-white px-4 py-2 rounded-xl font-bold text-sm shadow-md disabled:opacity-50 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none transition-transform active:scale-95"
                         >
                            1000 XP
                         </button>
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>

      {/* Friend Detail Modal */}
      {selectedFriend && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop p-6">
            <div className="bg-white dark:bg-brand-cardDark w-full max-w-sm rounded-3xl p-6 shadow-2xl relative text-center">
                <button 
                    onClick={() => setSelectedFriend(null)}
                    className="absolute top-4 right-4 bg-gray-100 dark:bg-gray-700 p-2 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
                >
                    <X size={20} />
                </button>
                
                <div className="w-32 h-32 mx-auto rounded-full p-1 bg-gradient-to-tr from-yellow-400 to-orange-500 shadow-xl mb-6">
                    <div className="w-full h-full rounded-full overflow-hidden bg-white">
                        <img 
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedFriend.avatarSeed}`} 
                            alt={selectedFriend.name}
                            className="w-full h-full"
                        />
                    </div>
                </div>

                <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-2">{selectedFriend.name}</h3>
                <p className="text-gray-500 dark:text-gray-400 font-bold uppercase text-xs mb-8">Adventure Companion</p>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl">
                        <Award className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                        <p className="text-2xl font-black text-gray-800 dark:text-white">{Math.floor(selectedFriend.xp / 100) + 1}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Level</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl">
                        <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                        <p className="text-2xl font-black text-gray-800 dark:text-white">{selectedFriend.xp}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Total XP</p>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;