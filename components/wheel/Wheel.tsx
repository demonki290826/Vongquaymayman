import React, { useState } from 'react';
import { Prize } from '../../types';
import Button from '../shared/Button';
import { useLanguage } from '../../hooks/useLanguage';
import { useAuth } from '../../hooks/useAuth';

interface WheelProps {
  prizes: Prize[];
  onSpinFinish: (prize: Prize) => void;
  setParentSpinning: (isSpinning: boolean) => void;
}

const Wheel: React.FC<WheelProps> = ({ prizes, onSpinFinish, setParentSpinning }) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const { t, lang } = useLanguage();
  const { auth, getUser } = useAuth();
  
  const canSpin = () => {
    if (!auth) return false;
    const user = getUser(auth.email);
    if (!user) return false;
    if (!user.lastSpinDate) return true;
    const lastSpin = new Date(user.lastSpinDate);
    const now = new Date();
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    return now.getTime() - lastSpin.getTime() > oneWeek;
  }

  const handleSpin = () => {
    if (isSpinning || !canSpin()) return;
    
    setIsSpinning(true);
    setParentSpinning(true);

    const totalWeight = prizes.reduce((acc, prize) => acc + prize.weight, 0);
    let randomWeight = Math.random() * totalWeight;
    let winningPrize: Prize = prizes[0];
    let winningPrizeIndex = 0;

    for (let i = 0; i < prizes.length; i++) {
      randomWeight -= prizes[i].weight;
      if (randomWeight <= 0) {
        winningPrize = prizes[i];
        winningPrizeIndex = i;
        break;
      }
    }

    const degreesPerSegment = 360 / prizes.length;
    const prizeAngle = winningPrizeIndex * degreesPerSegment;
    const randomOffset = (Math.random() - 0.5) * degreesPerSegment * 0.8;
    const fullRotations = 5 * 360;
    const targetRotation = fullRotations + 360 - prizeAngle - randomOffset - degreesPerSegment / 2;
    
    setRotation(targetRotation);

    setTimeout(() => {
      onSpinFinish(winningPrize);
      setIsSpinning(false);
      setParentSpinning(false);
    }, 6000); // Match this with the transition duration
  };

  const segmentAngle = 360 / prizes.length;

  return (
    <div className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96 flex items-center justify-center">
      {/* Pointer */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20" style={{ filter: 'drop-shadow(0 4px 3px rgba(0,0,0,0.5))' }}>
        <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[25px] border-t-yellow-400"></div>
      </div>

      {/* Spin Button */}
      <div className="absolute z-10">
        <Button onClick={handleSpin} disabled={isSpinning || !canSpin()}>{t('spin_now')}</Button>
      </div>

      {/* Wheel */}
      <div
        className="relative w-full h-full rounded-full border-8 border-yellow-500 shadow-2xl overflow-hidden"
        style={{
          transition: 'transform 6s cubic-bezier(0.25, 0.1, 0.25, 1)',
          transform: `rotate(${rotation}deg)`,
          background: 'conic-gradient(#111 0deg 45deg, #000 45deg 90deg, #111 90deg 135deg, #000 135deg 180deg, #111 180deg 225deg, #000 225deg 270deg, #111 270deg 315deg, #000 315deg 360deg)'
        }}
      >
        {prizes.map((prize, index) => {
          const angle = index * segmentAngle;
          return (
            // This is the "spoke" that will hold the prize content.
            // It's a full-size div, rotated to point to the middle of the segment.
            <div
              key={prize.id + '-' + index}
              className="absolute w-full h-full"
              style={{
                transform: `rotate(${angle + segmentAngle / 2}deg)`,
              }}
            >
              {/*
                Inside this rotated container, place the content near the top edge.
                The 'top' of this rotated container is now along the spoke direction.
                Use flex to center image/text and arrange them vertically.
              */}
              <div className="flex flex-col items-center text-center absolute top-[8%] left-1/2 -translate-x-1/2">
                <img src={prize.image} alt={prize.names[lang]} className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full mb-1 object-cover" />
                <span className="text-white text-[9px] sm:text-[10px] md:text-xs font-semibold break-words max-w-[55px] sm:max-w-[60px] md:max-w-[70px] block">
                  {prize.names[lang]}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Wheel;