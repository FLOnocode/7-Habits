
import React, { useEffect, useState } from 'react';

const COLORS = ['#FF6B35', '#FFC107', '#4CAF50', '#2196F3', '#9C27B0', '#F44336'];

const Confetti: React.FC = () => {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    // Generate particles
    const newParticles = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100 + '%',
      bg: COLORS[Math.floor(Math.random() * COLORS.length)],
      delay: Math.random() * 2 + 's',
      duration: (Math.random() * 2 + 2) + 's', // 2-4s
      size: Math.random() * 8 + 6 + 'px'
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="confetti rounded-sm opacity-90"
          style={{
            left: p.left,
            backgroundColor: p.bg,
            animationDelay: p.delay,
            animationDuration: p.duration,
            width: p.size,
            height: p.size,
          }}
        />
      ))}
    </div>
  );
};

export default Confetti;