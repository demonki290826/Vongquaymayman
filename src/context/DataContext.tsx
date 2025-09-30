import React, { createContext, useState, useEffect, ReactNode, FC } from 'react';
import { Prize, Winner } from '../types';
import { translations } from '../constants';

// Raw prize data without translated names
const rawPrizes = [
  { id: 1, nameKey: 'prize_dior_bag', image: 'https://www.dior.com/dw/image/v2/BGXS_PRD/on/demandware.static/-/Sites-dior-master-catalog/default/dw35953579/Y0996089_M9203UWHC_M900_E01_GHC.jpg', weight: 0 },
  { id: 2, nameKey: 'prize_gift_card', image: 'https://static.vecteezy.com/system/resources/previews/009/380/055/original/gift-card-clipart-design-illustration-free-png.png', weight: 0 },
  { id: 3, nameKey: 'prize_thailand_trip', image: 'https://cdn-icons-png.flaticon.com/512/3203/3203608.png', weight: 0 },
  { id: 4, nameKey: 'prize_extra_spin', image: 'https://cdn-icons-png.flaticon.com/512/1534/1534125.png', weight: 0 },
  { id: 5, nameKey: 'prize_dior_lipstick', image: 'https://www.dior.com/dw/image/v2/BGXS_PRD/on/demandware.static/-/Sites-dior-master-catalog/default/dw733OIP01/Y0996001_C099600121_E01_GHC.jpg', weight: 100 },
  { id: 6, nameKey: 'prize_iphone', image: 'https://support.apple.com/library/APPLE/APPLECARE_ALLGEOS/SP901/iphone-15-pro-max-natural-titanium-1.png', weight: 0 },
  { id: 7, nameKey: 'prize_miss_turn', image: 'https://cdn-icons-png.flaticon.com/512/5690/5690389.png', weight: 50 },
  { id: 8, nameKey: 'prize_bleu_chanel', image: 'https://www.chanel.com/images/w_0.51,h_0.51,c_crop/q_auto,f_auto,fl_lossy,dpr_2/w_1920/bleu-de-chanel-parfum-spray-3-4fl-oz--packshot-default-107180-8848378184734.jpg', weight: 0 },
];

// Function to build the initial prizes with translations
const buildInitialPrizes = (): Prize[] => {
  return rawPrizes.map(p => {
    const nameKey = p.nameKey as keyof typeof translations.en;
    return {
      ...p,
      names: {
        en: translations.en[nameKey],
        fr: translations.fr[nameKey],
        vi: translations.vi[nameKey],
      }
    };
  });
};

interface DataContextType {
  prizes: Prize[];
  winners: Winner[];
  addWinner: (winner: Omit<Winner, 'date'>) => void;
  clearWinners: () => void;
  updatePrizes: (updatedPrizes: Prize[]) => void;
}

export const DataContext = createContext<DataContextType | undefined>(undefined);

// FIX: Explicitly typed DataProvider as a React.FC to resolve a TypeScript error.
export const DataProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [prizes, setPrizes] = useState<Prize[]>(() => {
    try {
      const savedPrizes = localStorage.getItem('prizes');
      const initialPrizes = buildInitialPrizes();
      if (savedPrizes) {
        // Basic validation to ensure saved data matches structure
        const parsedPrizes = JSON.parse(savedPrizes);
        if (Array.isArray(parsedPrizes) && parsedPrizes.length > 0 && parsedPrizes[0].names) {
            return parsedPrizes;
        }
      }
      localStorage.setItem('prizes', JSON.stringify(initialPrizes));
      return initialPrizes;
    } catch (error) {
      console.error("Failed to process prizes from localStorage", error);
      return buildInitialPrizes();
    }
  });

  const [winners, setWinners] = useState<Winner[]>(() => {
    try {
      const savedWinners = localStorage.getItem('winners');
      return savedWinners ? JSON.parse(savedWinners) : [];
    } catch (error) {
      console.error("Failed to parse winners from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('prizes', JSON.stringify(prizes));
  }, [prizes]);

  useEffect(() => {
    localStorage.setItem('winners', JSON.stringify(winners));
  }, [winners]);

  const addWinner = (winnerData: Omit<Winner, 'date'>) => {
    const newWinner: Winner = {
      ...winnerData,
      date: new Date().toISOString(),
    };
    setWinners(prevWinners => [...prevWinners, newWinner]);
  };
  
  const clearWinners = () => {
      setWinners([]);
  }
  
  const updatePrizes = (updatedPrizes: Prize[]) => {
      setPrizes(updatedPrizes);
  }

  return (
    <DataContext.Provider value={{ prizes, winners, addWinner, clearWinners, updatePrizes }}>
      {children}
    </DataContext.Provider>
  );
};