import React, { useState, useEffect } from 'react';
import { useData } from '../hooks/useData';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import Wheel from '../components/wheel/Wheel';
import Modal from '../components/shared/Modal';
import Button from '../components/shared/Button';
import Input from '../components/shared/Input';
import { Prize, Winner } from '../types';
import Confetti from '../components/effects/Confetti';

const HomePage: React.FC = () => {
  const { prizes, addWinner } = useData();
  const { auth, getUser, updateUserSpinDate } = useAuth();
  const { t, lang } = useLanguage();
  
  const [isSpinning, setIsSpinning] = useState(false);
  const [canSpin, setCanSpin] = useState(false);
  const [spinResult, setSpinResult] = useState<Prize | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [resetTime, setResetTime] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [prizeDisplayStep, setPrizeDisplayStep] = useState<'showingPrize' | 'showingForm'>('showingPrize');

  const [winnerInfo, setWinnerInfo] = useState({ name: '', address: '' });

  useEffect(() => {
    let canUserSpin = false;
    if (auth) {
        if (auth.role === 'admin') {
            canUserSpin = true;
        } else {
            const user = getUser(auth.email);
            if (user) {
                if (!user.lastSpinDate) {
                    canUserSpin = true;
                } else {
                    const lastSpin = new Date(user.lastSpinDate);
                    const now = new Date();
                    const oneWeek = 7 * 24 * 60 * 60 * 1000;
                    const nextSpinTime = new Date(lastSpin.getTime() + oneWeek);

                    if (now >= nextSpinTime) {
                        canUserSpin = true;
                    } else {
                       setResetTime(nextSpinTime.toLocaleString(lang, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }));
                    }
                }
            }
        }
    }
    
    setCanSpin(canUserSpin);
    if(canUserSpin) {
        setResetTime(null);
    }

  }, [auth, getUser, isSpinning, lang]);

  const handleSpinFinish = (prize: Prize) => {
    setSpinResult(prize);
    setIsSpinning(false);
    
    // Only update spin date for prizes that are not 'extra spin' and user is not admin
    if(auth && auth.role !== 'admin' && prize.nameKey !== 'prize_extra_spin') {
        updateUserSpinDate(auth.email);
    }
    
    if (prize.nameKey === "prize_miss_turn" || prize.nameKey === "prize_extra_spin") {
        setIsModalOpen(true);
    } else {
        setShowConfetti(true);
        setIsModalOpen(true);
        setPrizeDisplayStep('showingPrize');
        setTimeout(() => {
            setPrizeDisplayStep('showingForm');
            setShowConfetti(false);
        }, 4000);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (auth && spinResult) {
      const winnerData: Omit<Winner, 'date'> = {
        name: winnerInfo.name,
        address: winnerInfo.address,
        email: auth.email,
        prize: spinResult.names[lang] // Save translated name
      };
      addWinner(winnerData);
      closeModal();
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSpinResult(null);
    setWinnerInfo({ name: '', address: '' });
    setShowConfetti(false);
    // Reset for next win
    setTimeout(() => setPrizeDisplayStep('showingPrize'), 300);
  };

  const isMissTurn = spinResult?.nameKey === "prize_miss_turn";
  const isExtraSpin = spinResult?.nameKey === "prize_extra_spin";
  const translatedPrizeName = spinResult ? spinResult.names[lang] : '';

  return (
    <div className="flex flex-col items-center justify-center text-center py-10">
      {showConfetti && <Confetti />}
      <div className="mb-8">
        <h1 className="text-4xl md:text-6xl font-cinzel font-bold text-yellow-400 tracking-wider">{t('dior_lucky_wheel')}</h1>
        <p className="text-gray-300 mt-2">{t('dior_program_info')}</p>
      </div>

      <Wheel 
        prizes={prizes} 
        onSpinFinish={handleSpinFinish} 
        setParentSpinning={setIsSpinning}
        canSpin={canSpin}
      />
      
      <div className="mt-8 h-6">
        {!auth ? (
            <p className="text-yellow-500">{t('not_logged_in')}</p>
        ) : !canSpin && resetTime ? (
            <p className="text-red-500">{t('spin_limit_reached_timed').replace('{time}', resetTime)}</p>
        ) : !canSpin && auth.role !== 'admin' ? (
            <p className="text-red-500">{t('spin_limit_reached')}</p>
        ) : null }
      </div>
      
      <Modal 
        isOpen={isModalOpen} 
        onClose={closeModal} 
        title={isMissTurn ? t('better_luck_next_time') : isExtraSpin ? t('you_won_extra_spin') : t('congratulations')}
        isClosable={isMissTurn || isExtraSpin}
      >
        {spinResult && (
          isMissTurn ? (
            <div>
              <p>{t('miss_a_turn_message')}</p>
              <Button onClick={closeModal} className="mt-4 w-full">{t('close')}</Button>
            </div>
          ) : isExtraSpin ? (
            <div>
              <p>{t('extra_spin_message')}</p>
              <Button onClick={closeModal} className="mt-4 w-full">{t('close')}</Button>
            </div>
          ) : (
            prizeDisplayStep === 'showingPrize' ? (
              <div className="flex flex-col items-center justify-center text-center animate-fade-in-up">
                <p className="mb-4 text-lg">{t('you_won')}</p>
                <img src={spinResult.image} alt={translatedPrizeName} className="w-32 h-32 rounded-full mb-4 border-2 border-yellow-400 shadow-lg" />
                <span className="text-3xl font-playfair text-yellow-400">{translatedPrizeName}</span>
              </div>
            ) : (
             <div className="animate-fade-in-up">
                <p className="text-sm text-gray-400 mb-4 text-center">{t('fill_info_to_receive')}</p>
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <Input 
                    id="winnerName"
                    label={t('full_name')}
                    type="text" 
                    value={winnerInfo.name} 
                    onChange={e => setWinnerInfo({...winnerInfo, name: e.target.value})}
                    required 
                  />
                  <Input
                    id="winnerAddress"
                    label={t('address')}
                    type="text"
                    value={winnerInfo.address}
                    onChange={e => setWinnerInfo({...winnerInfo, address: e.target.value})}
                    required
                  />
                  <Input 
                    id="winnerEmail"
                    label={t('email')}
                    type="email" 
                    value={auth?.email || ''} 
                    readOnly 
                    disabled
                  />
                  <Button type="submit" className="w-full">{t('submit')}</Button>
                </form>
             </div>
            )
          )
        )}
      </Modal>
    </div>
  );
};

export default HomePage;