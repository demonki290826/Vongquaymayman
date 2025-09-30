import React, { createContext, useState, useEffect, ReactNode, FC } from 'react';
import { Prize, Winner } from '../types';
import { translations } from '../constants';

// Raw prize data without translated names
const rawPrizes = [
  { id: 1, nameKey: 'prize_lip_glow', image: 'https://www.dior.com/dw/image/v2/BGXS_PRD/on/demandware.static/-/Sites-dior-master-catalog/default/dw733OIP01/Y0996005_C099600510_E01_GHC.jpg', weight: 10 },
  { id: 2, nameKey: 'prize_miss_dior', image: 'https://www.dior.com/dw/image/v2/BGXS_PRD/on/demandware.static/-/Sites-dior-master-catalog/default/dw733OIP01/Y0996009_C099600909_E01_GHC.jpg', weight: 5 },
  { id: 3, nameKey: 'prize_miss_turn', image: 'https://cdn-icons-png.flaticon.com/512/5690/5690389.png', weight: 40 },
  { id: 4, nameKey: 'prize_foundation', image: 'https://www.dior.com/dw/image/v2/BGXS_PRD/on/demandware.static/-/Sites-dior-master-catalog/default/dw733OIP01/Y0996002_C099600001_E01_GHC.jpg', weight: 8 },
  { id: 5, nameKey: 'prize_jadore', image: 'https://www.dior.com/dw/image/v2/BGXS_PRD/on/demandware.static/-/Sites-dior-master-catalog/default/dw733OIP01/Y0996004_C099600409_E01_GHC.jpg', weight: 4 },
  { id: 6, nameKey: 'prize_miss_turn', image: 'https://cdn-icons-png.flaticon.com/512/5690/5690389.png', weight: 40 },
  { id: 7, nameKey: 'prize_lip_maximizer', image: 'https://www.dior.com/dw/image/v2/BGXS_PRD/on/demandware.static/-/Sites-dior-master-catalog/default/dw733OIP01/Y0996007_C099600712_E01_GHC.jpg', weight: 10 },
  { id: 8, nameKey: 'prize_sauvage', image: 'https://www.dior.com/dw/image/v2/BGXS_PRD/on/demandware.static/-/Sites-dior-master-catalog/default/dw733OIP01/Y0996010_C099601009_E01_GHC.jpg', weight: 3 },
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
