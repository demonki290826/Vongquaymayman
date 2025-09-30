import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../hooks/useData';
import { useLanguage } from '../hooks/useLanguage';
import Button from '../components/shared/Button';
import Modal from '../components/shared/Modal';
import { useAuth } from '../hooks/useAuth';
import { Prize } from '../types';
import Input from '../components/shared/Input';
import { translations } from '../constants';

const ChevronIcon = ({ open }: { open: boolean }) => (
    <svg className={`w-6 h-6 chevron ${open ? 'open' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
);

const AdminPage: React.FC = () => {
  const { winners, clearWinners, prizes, updatePrizes } = useData();
  const { t, lang } = useLanguage();
  const { getAllUsers } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>('prizes');
  const [editedPrizes, setEditedPrizes] = useState<Prize[]>([]);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [defaultLanguage, setDefaultLanguage] = useState<string>(() => {
    return localStorage.getItem('default_lang') || 'vi';
  });

  const isInitialMount = useRef(true);

  useEffect(() => {
    // Deep copy prizes from context to local state to avoid direct mutation.
    setEditedPrizes(JSON.parse(JSON.stringify(prizes)));
  }, [prizes]);

  // Autosave effect triggered by changes in local 'editedPrizes' state
  useEffect(() => {
    // Don't run on the initial render.
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    
    if (editedPrizes.length === 0 || JSON.stringify(prizes) === JSON.stringify(editedPrizes)) {
        return;
    }
    
    // Set status to 'saving' and debounce the update call.
    setSaveStatus('saving');
    const handler = setTimeout(() => {
        updatePrizes(editedPrizes);
        setSaveStatus('saved');
        
        // After 2 seconds, reset the status back to 'idle'.
        const resetHandler = setTimeout(() => setSaveStatus('idle'), 2000);
        return () => clearTimeout(resetHandler);
    }, 1000); // 1-second debounce

    // Clear the timeout if 'editedPrizes' changes again before the debounce time is up.
    return () => {
      clearTimeout(handler);
    };
  }, [editedPrizes, updatePrizes, prizes]);


  const handleClearWinners = () => {
    clearWinners();
    setIsModalOpen(false);
  };

  const handlePrizeChange = (id: number, field: 'image' | 'weight', value: string) => {
    setEditedPrizes(prev =>
      prev.map(p =>
        p.id === id ? { ...p, [field]: field === 'weight' ? Number(value) : value } : p
      )
    );
  };
  
  const handleNameChange = (id: number, language: 'en' | 'fr' | 'vi', value: string) => {
      setEditedPrizes(prev => prev.map(p => 
          p.id === id ? { ...p, names: { ...p.names, [language]: value }} : p
      ));
  };

  const handleDefaultLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    setDefaultLanguage(newLang);
    localStorage.setItem('default_lang', newLang);
  };
  
  const handleExportJSON = (data: any[], filename: string) => {
    if (data.length === 0) {
        console.warn("No data to export.");
        return;
    }
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const handleExportWinnersToTXT = () => {
    if (winners.length === 0) {
      console.warn("No winners to export.");
      return;
    }

    let txtContent = `${t('winners_list').toUpperCase()}\n`;
    txtContent += "========================================\n\n";

    winners.forEach(winner => {
      txtContent += `${t('date')}: ${new Date(winner.date).toLocaleString(lang)}\n`;
      txtContent += `${t('name')}: ${winner.name}\n`;
      txtContent += `${t('email')}: ${winner.email}\n`;
      txtContent += `${t('address')}: ${winner.address}\n`;
      txtContent += `${t('prize')}: ${winner.prize}\n`;
      txtContent += "----------------------------------------\n\n";
    });

    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'winners.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleSection = (section: string) => {
    setOpenSection(prev => (prev === section ? null : section));
  };
  
  const users = getAllUsers();

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold font-cinzel text-yellow-400">{t('admin_dashboard')}</h1>
      </div>

      <div className="space-y-4">
        {/* General Settings Section */}
        <div className="border border-yellow-400/20 rounded-lg overflow-hidden">
            <h2 onClick={() => toggleSection('settings')} className="flex justify-between items-center text-2xl font-semibold font-cinzel text-yellow-400 p-4 cursor-pointer bg-gray-900/50 hover:bg-gray-900/80 transition-colors" title={t('click_to_expand')}>
                <span>{t('general_settings')}</span>
                <ChevronIcon open={openSection === 'settings'} />
            </h2>
            <div className={`collapsible-content ${openSection === 'settings' ? 'open' : ''}`}>
                <div className="p-4">
                    <div className="flex items-center justify-between bg-black/50 p-3 rounded-md">
                        <label htmlFor="default-lang-select" className="text-gray-300 font-semibold">{t('default_language')}</label>
                        <select
                            id="default-lang-select"
                            value={defaultLanguage}
                            onChange={handleDefaultLanguageChange}
                            className="bg-gray-900 border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-1 focus:ring-yellow-400"
                        >
                            <option value="vi">Tiếng Việt</option>
                            <option value="en">English</option>
                            <option value="fr">Français</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>

        {/* Prize Management Section */}
        <div className="border border-yellow-400/20 rounded-lg overflow-hidden">
          <h2 onClick={() => toggleSection('prizes')} className="flex justify-between items-center text-2xl font-semibold font-cinzel text-yellow-400 p-4 cursor-pointer bg-gray-900/50 hover:bg-gray-900/80 transition-colors" title={t('click_to_expand')}>
            <div className="flex items-center gap-4">
              {t('prize_management')}
              {saveStatus === 'saving' && <span className="text-sm text-gray-400 animate-pulse">{`${t('save_changes')}...`}</span>}
              {saveStatus === 'saved' && <span className="text-sm text-green-400">{t('changes_saved')}</span>}
            </div>
            <ChevronIcon open={openSection === 'prizes'} />
          </h2>
          <div className={`collapsible-content ${openSection === 'prizes' ? 'open' : ''}`}>
             <div className="p-4 space-y-4">
                {editedPrizes.map(prize => (
                  <div key={prize.id} className="p-3 rounded-md bg-black/50 space-y-4">
                    <div className="flex items-center gap-4">
                        <img src={prize.image} alt={prize.names[lang]} className="w-12 h-12 rounded-full object-cover border-2 border-yellow-400/50"/>
                        <span className="font-semibold text-lg font-playfair">{t(prize.nameKey as keyof typeof translations.en)}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Input id={`name-en-${prize.id}`} label={t('name_en')} type="text" value={prize.names.en} onChange={e => handleNameChange(prize.id, 'en', e.target.value)} />
                        <Input id={`name-fr-${prize.id}`} label={t('name_fr')} type="text" value={prize.names.fr} onChange={e => handleNameChange(prize.id, 'fr', e.target.value)} />
                        <Input id={`name-vi-${prize.id}`} label={t('name_vi')} type="text" value={prize.names.vi} onChange={e => handleNameChange(prize.id, 'vi', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="md:col-span-4">
                        <Input id={`image-${prize.id}`} label={t('image_url')} type="text" value={prize.image} onChange={e => handlePrizeChange(prize.id, 'image', e.target.value)} />
                      </div>
                       <div className="md:col-span-1">
                        <label htmlFor={`weight-${prize.id}`} className="block text-sm font-medium text-gray-300 mb-1">{t('weight_probability')}</label>
                         <div className="flex items-center gap-3 bg-gray-900 border border-gray-700 rounded-md px-3 h-[42px]">
                            <input
                                id={`weight-${prize.id}`}
                                type="range"
                                min="0"
                                max="100"
                                value={prize.weight}
                                onChange={e => handlePrizeChange(prize.id, 'weight', e.target.value)}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                            />
                            <span className="font-semibold text-white w-10 text-right">{prize.weight}</span>
                        </div>
                       </div>
                    </div>
                  </div>  
                ))}
             </div>
          </div>
        </div>

        {/* Winners List Section */}
        <div className="border border-yellow-400/20 rounded-lg overflow-hidden">
            <h2 onClick={() => toggleSection('winners')} className="flex justify-between items-center text-2xl font-semibold font-cinzel text-yellow-400 p-4 cursor-pointer bg-gray-900/50 hover:bg-gray-900/80 transition-colors" title={t('click_to_expand')}>
                {t('winners_list')}
                <ChevronIcon open={openSection === 'winners'} />
            </h2>
            <div className={`collapsible-content ${openSection === 'winners' ? 'open' : ''}`}>
                <div className="p-4">
                    {winners.length > 0 && (
                        <div className="flex justify-end mb-4 gap-4">
                            <Button variant="secondary" onClick={handleExportWinnersToTXT}>
                                {t('export_winners')}
                            </Button>
                            <Button variant="secondary" onClick={() => setIsModalOpen(true)}>
                                {t('clear_winners')}
                            </Button>
                        </div>
                    )}
                    <div className="overflow-x-auto">
                    {winners.length > 0 ? (
                        <table className="w-full text-sm text-left text-gray-300">
                        <thead className="text-xs text-yellow-400 uppercase bg-gray-900/50">
                            <tr>
                            <th scope="col" className="px-6 py-3">{t('date')}</th>
                            <th scope="col" className="px-6 py-3">{t('name')}</th>
                            <th scope="col" className="px-6 py-3">{t('email')}</th>
                            <th scope="col" className="px-6 py-3">{t('address')}</th>
                            <th scope="col" className="px-6 py-3">{t('prize')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {winners.map((winner, index) => (
                            <tr key={index} className="border-b border-gray-800 hover:bg-gray-900/50">
                                <td className="px-6 py-4">{new Date(winner.date).toLocaleString(lang)}</td>
                                <td className="px-6 py-4 font-medium text-white">{winner.name}</td>
                                <td className="px-6 py-4">{winner.email}</td>
                                <td className="px-6 py-4">{winner.address}</td>
                                <td className="px-6 py-4">{winner.prize}</td>
                            </tr>
                            ))}
                        </tbody>
                        </table>
                    ) : (
                        <p className="p-8 text-center text-gray-400">{t('no_winners_yet')}</p>
                    )}
                    </div>
                </div>
            </div>
        </div>

        {/* User List Section */}
        <div className="border border-yellow-400/20 rounded-lg overflow-hidden">
            <h2 onClick={() => toggleSection('users')} className="flex justify-between items-center text-2xl font-semibold font-cinzel text-yellow-400 p-4 cursor-pointer bg-gray-900/50 hover:bg-gray-900/80 transition-colors" title={t('click_to_expand')}>
                {t('user_list')}
                 <ChevronIcon open={openSection === 'users'} />
            </h2>
            <div className={`collapsible-content ${openSection === 'users' ? 'open' : ''}`}>
                <div className="p-4">
                    {users.length > 0 && (
                        <div className="flex justify-end mb-4">
                            <Button variant="secondary" onClick={() => handleExportJSON(users, 'users.json')}>
                                {t('export_users')}
                            </Button>
                        </div>
                    )}
                    <div className="max-h-96 overflow-y-auto">
                        <table className="w-full text-sm text-left text-gray-300">
                            <thead className="text-xs text-yellow-400 uppercase bg-gray-900/50 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Email</th>
                                    <th scope="col" className="px-6 py-3">Role</th>
                                    <th scope="col" className="px-6 py-3">Last Spin</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user, index) => (
                                    <tr key={index} className="border-b border-gray-800 hover:bg-gray-900/50">
                                        <td className="px-6 py-4 font-medium text-white">{user.email}</td>
                                        <td className="px-6 py-4">{user.role}</td>
                                        <td className="px-6 py-4">{user.lastSpinDate ? new Date(user.lastSpinDate).toLocaleDateString(lang) : 'N/A'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
      </div>
      
      <Modal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={t('clear_winners')}
      >
        <div>
          <p className="mb-6">{t('confirm_clear_winners')}</p>
          <div className="flex justify-end space-x-4">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>{t('cancel')}</Button>
            <Button onClick={handleClearWinners}>{t('yes_clear')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminPage;