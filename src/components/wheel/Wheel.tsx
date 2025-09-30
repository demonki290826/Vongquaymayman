import React, { useState } from 'react';
import { Prize } from '../../types';
import Button from '../shared/Button';
import { useLanguage } from '../../hooks/useLanguage';

interface WheelProps {
  prizes: Prize[];
  onSpinFinish: (prize: Prize) => void;
  setParentSpinning: (isSpinning: boolean) => void;
  canSpin: boolean;
}

const Wheel: React.FC<WheelProps> = ({ prizes, onSpinFinish, setParentSpinning, canSpin }) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const { t, lang } = useLanguage();

  const handleSpin = () => {
    if (isSpinning || !canSpin) return;
    
    setIsSpinning(true);
    setParentSpinning(true);

    const totalWeight = prizes.reduce((acc, prize) => acc + prize.weight, 0);
    let randomWeight = Math.random() * totalWeight;
    
    // If totalWeight is 0, it means all weights are 0, prevent division by zero and endless loop
    if (totalWeight <= 0) {
        // Default to the first prize or handle as an error/special case
        const winningPrize = prizes[0] || null;
        if(winningPrize) {
          onSpinFinish(winningPrize);
        }
        setIsSpinning(false);
        setParentSpinning(false);
        return; // Exit spin
    }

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
    <div className="relative w-80 h-80 sm:w-96 sm:h-96 md:w-[450px] md:h-[450px] flex items-center justify-center">
      {/* Pointer */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20" style={{ filter: 'drop-shadow(0 4px 3px rgba(0,0,0,0.5))' }}>
        <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[25px] border-t-yellow-400"></div>
      </div>

      {/* Spin Button */}
      <div className="absolute z-10">
        <Button onClick={handleSpin} disabled={isSpinning || !canSpin} className="text-lg sm:text-xl md:text-2xl">{t('spin_now')}</Button>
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
                <img src={prize.image} alt={prize.names[lang]} className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full mb-1 object-cover" />
                <span className="text-white text-[5px] sm:text-[6px] md:text-[7px] font-semibold break-words max-w-[70px] sm:max-w-[80px] md:max-w-[95px] block leading-tight">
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