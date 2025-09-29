import React, { useEffect, useState } from 'react';

const Confetti: React.FC = () => {
  const [pieces, setPieces] = useState<any[]>([]);

  useEffect(() => {
    const newPieces = Array.from({ length: 150 }).map((_, i) => {
        const duration = Math.random() * 3 + 2; // 2 to 5 seconds
        const delay = Math.random() * 4;
        const x = Math.random() * 100;
        const size = Math.random() * 0.5 + 0.5; // 0.5 to 1.0 scale
        const colors = ['#FFD700', '#F0E68C', '#FFFFFF'];
        const color = colors[Math.floor(Math.random() * colors.length)];
      return {
        id: i,
        style: {
          left: `${x}vw`,
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          transform: `scale(${size})`,
          backgroundColor: color,
        },
      };
    });
    setPieces(newPieces);
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-[100] overflow-hidden">
      {pieces.map(p => (
        <div key={p.id} className="confetti" style={p.style} />
      ))}
    </div>
  );
};

export default Confetti;
