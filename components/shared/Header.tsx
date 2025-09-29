import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

const Header: React.FC = () => {
  const { auth, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-black border-b border-yellow-400/20 sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold font-cinzel text-yellow-400 tracking-widest">
          DIOR
        </Link>
        <div className="flex items-center space-x-4 md:space-x-6">
          <Link to="/" className="text-sm hover:text-yellow-400 transition-colors duration-300">{t('spin_wheel')}</Link>
          {auth?.role === 'admin' && (
            <Link to="/admin" className="text-sm hover:text-yellow-400 transition-colors duration-300">{t('admin_dashboard')}</Link>
          )}
          {auth ? (
            <button onClick={handleLogout} className="text-sm hover:text-yellow-400 transition-colors duration-300">{t('logout')}</button>
          ) : (
            <Link to="/login" className="text-sm hover:text-yellow-400 transition-colors duration-300">{t('login')}</Link>
          )}
          <div className="relative">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as 'en' | 'de' | 'vi')}
              className="bg-black text-white border border-gray-700 rounded-md py-1 px-2 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-yellow-400"
            >
              <option value="vi">VI</option>
              <option value="en">EN</option>
              <option value="de">DE</option>
            </select>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
