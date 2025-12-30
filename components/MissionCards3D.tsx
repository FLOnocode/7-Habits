
import React, { useState } from 'react';
import { Habit } from '../types';
import { ICON_MAP } from '../constants';
import { Check } from 'lucide-react';

interface MissionCards3DProps {
  habits: Habit[];
  selectedHabits: string[];
  onToggleHabit: (habitId: string) => void;
}

const MissionCards3D: React.FC<MissionCards3DProps> = ({ habits, selectedHabits, onToggleHabit }) => {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-4 mb-4">
        {habits.slice(0, 6).map((habit) => {
          const isSelected = selectedHabits.includes(habit.id);
          const isHovered = hoveredCard === habit.id;
          const Icon = ICON_MAP[habit.iconName];

          return (
            <button
              key={habit.id}
              onClick={() => onToggleHabit(habit.id)}
              onMouseEnter={() => setHoveredCard(habit.id)}
              onMouseLeave={() => setHoveredCard(null)}
              className="relative aspect-square perspective-1000"
              style={{ perspective: '1000px' }}
            >
              <div
                className={`
                  relative w-full h-full rounded-2xl transition-all duration-500 ease-out
                  ${isSelected ? 'shadow-2xl' : 'shadow-md hover:shadow-xl'}
                  ${isHovered && !isSelected ? 'scale-105' : ''}
                  ${isSelected ? 'scale-102' : ''}
                `}
                style={{
                  transform: isHovered
                    ? 'rotateX(5deg) rotateY(5deg) translateZ(20px)'
                    : isSelected
                      ? 'rotateX(0deg) rotateY(0deg) translateZ(10px)'
                      : 'rotateX(0deg) rotateY(0deg) translateZ(0px)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div
                  className={`
                    absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-4
                    transition-all duration-300
                    ${isSelected ? 'opacity-100' : 'opacity-90'}
                  `}
                  style={{
                    backgroundColor: habit.hex,
                    boxShadow: isSelected
                      ? `0 20px 60px -15px ${habit.hex}80`
                      : `0 10px 30px -10px ${habit.hex}40`,
                  }}
                >
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div
                      className={`
                        w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center
                        transition-all duration-300 border-2 border-white/30
                        ${isSelected ? 'scale-110' : ''}
                      `}
                      style={{
                        transform: isHovered ? 'translateZ(30px)' : 'translateZ(0px)',
                      }}
                    >
                      <Icon size={28} className="text-white" strokeWidth={2.5} />
                    </div>

                    <div className="text-center">
                      <h3 className="text-white font-bold text-sm leading-tight">
                        {habit.title}
                      </h3>
                      <p className="text-white/80 text-xs mt-1 font-medium">
                        {habit.description}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <div
                      className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-lg animate-pop"
                      style={{ color: habit.hex }}
                    >
                      <Check size={18} strokeWidth={4} />
                    </div>
                  )}

                  <div
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent pointer-events-none"
                    style={{
                      transform: 'translateZ(1px)',
                    }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {habits.length > 6 && (
        <div className="w-full">
          <button
            onClick={() => onToggleHabit(habits[6].id)}
            onMouseEnter={() => setHoveredCard(habits[6].id)}
            onMouseLeave={() => setHoveredCard(null)}
            className="relative w-full aspect-[2/1] perspective-1000"
            style={{ perspective: '1000px' }}
          >
            {(() => {
              const habit = habits[6];
              const isSelected = selectedHabits.includes(habit.id);
              const isHovered = hoveredCard === habit.id;
              const Icon = ICON_MAP[habit.iconName];

              return (
                <div
                  className={`
                    relative w-full h-full rounded-2xl transition-all duration-500 ease-out
                    ${isSelected ? 'shadow-2xl' : 'shadow-md hover:shadow-xl'}
                    ${isHovered && !isSelected ? 'scale-105' : ''}
                    ${isSelected ? 'scale-102' : ''}
                  `}
                  style={{
                    transform: isHovered
                      ? 'rotateX(5deg) translateZ(20px)'
                      : isSelected
                        ? 'rotateX(0deg) translateZ(10px)'
                        : 'rotateX(0deg) translateZ(0px)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <div
                    className={`
                      absolute inset-0 rounded-2xl flex items-center justify-center p-4
                      transition-all duration-300
                      ${isSelected ? 'opacity-100' : 'opacity-90'}
                    `}
                    style={{
                      backgroundColor: habit.hex,
                      boxShadow: isSelected
                        ? `0 20px 60px -15px ${habit.hex}80`
                        : `0 10px 30px -10px ${habit.hex}40`,
                    }}
                  >
                    <div className="relative z-10 flex items-center gap-4">
                      <div
                        className={`
                          w-16 h-16 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center
                          transition-all duration-300 border-2 border-white/30
                          ${isSelected ? 'scale-110' : ''}
                        `}
                        style={{
                          transform: isHovered ? 'translateZ(30px)' : 'translateZ(0px)',
                        }}
                      >
                        <Icon size={32} className="text-white" strokeWidth={2.5} />
                      </div>

                      <div className="text-left">
                        <h3 className="text-white font-bold text-base leading-tight">
                          {habit.title}
                        </h3>
                        <p className="text-white/80 text-sm mt-1 font-medium">
                          {habit.description}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <div
                        className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg animate-pop"
                        style={{ color: habit.hex }}
                      >
                        <Check size={20} strokeWidth={4} />
                      </div>
                    )}

                    <div
                      className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent pointer-events-none"
                      style={{
                        transform: 'translateZ(1px)',
                      }}
                    />
                  </div>
                </div>
              );
            })()}
          </button>
        </div>
      )}
    </div>
  );
};

export default MissionCards3D;
