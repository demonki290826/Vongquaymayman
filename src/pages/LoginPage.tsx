import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import Button from '../components/shared/Button';
import Input from '../components/shared/Input';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState<string | null>(null);
  const { login, register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let success = false;
    if (mode === 'login') {
      success = login(email, password);
      if (!success) {
        setError(t('error_invalid_credentials'));
      }
    } else {
      success = register(email, password);
      if (!success) {
        setError(t('error_user_exists'));
      }
    }

    if (success) {
      navigate('/');
    }
  };
  
  const toggleMode = () => {
    setMode(prevMode => (prevMode === 'login' ? 'register' : 'login'));
    setError(null);
    setEmail('');
    setPassword('');
  }

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="w-full max-w-md p-8 space-y-6 bg-black border border-yellow-400/30 rounded-lg shadow-lg">
        <h1 className="text-4xl font-bold text-center font-playfair text-yellow-400">
          {mode === 'login' ? t('login') : t('register')}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            id="email"
            label={t('email')}
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
          <Input
            id="password"
            label={t('password')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <Button type="submit" className="w-full">
            {mode === 'login' ? t('login') : t('register')}
          </Button>
        </form>
        <p className="text-center text-sm">
          <button onClick={toggleMode} className="font-semibold text-yellow-400 hover:text-yellow-300">
            {mode === 'login' ? t('prompt_register') : t('prompt_login')}
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
