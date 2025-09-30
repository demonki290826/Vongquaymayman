import React, { createContext, useState, useEffect, ReactNode, FC } from 'react';
import { User, AuthState } from '../types';

interface AuthContextType {
  auth: AuthState | null;
  login: (email: string, password?: string) => boolean;
  logout: () => void;
  register: (email: string, password?: string) => boolean;
  updateUserSpinDate: (email: string) => void;
  getUser: (email: string) => User | undefined;
  getAllUsers: () => User[];
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// FIX: Explicitly typed AuthProvider as a React.FC to resolve a TypeScript error.
export const AuthProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState | null>(() => {
    const savedAuth = localStorage.getItem('auth');
    return savedAuth ? JSON.parse(savedAuth) : null;
  });

  useEffect(() => {
    if (auth) {
      localStorage.setItem('auth', JSON.stringify(auth));
    } else {
      localStorage.removeItem('auth');
    }
  }, [auth]);

  const getUsers = (): User[] => {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
  };
  
  const getAllUsers = (): User[] => {
    return getUsers();
  }

  const saveUsers = (users: User[]) => {
    localStorage.setItem('users', JSON.stringify(users));
  };
  
  const getUser = (email: string) => {
      const users = getUsers();
      return users.find(u => u.email === email);
  }

  const login = (email: string, password?: string): boolean => {
    const user = getUser(email);
    // Specific check for admin credentials
    if (email === 'admin@dior.com' && password === 'admin123') {
        if (!user) { // Create admin if not exists
            register(email, password);
        }
        setAuth({ email, role: 'admin' });
        return true;
    }
    
    if (user && user.password === password) {
      setAuth({ email: user.email, role: user.role });
      return true;
    }
    return false;
  };

  const logout = () => {
    setAuth(null);
  };

  const register = (email: string, password?: string): boolean => {
    let users = getUsers();
    if (users.some(u => u.email === email)) {
      return false; // User already exists
    }
    const role = email === 'admin@dior.com' ? 'admin' : 'customer';
    const newUser: User = { email, role, password };
    users.push(newUser);
    saveUsers(users);
    setAuth({ email, role });
    return true;
  };
  
  const updateUserSpinDate = (email: string) => {
      let users = getUsers();
      const userIndex = users.findIndex(u => u.email === email);
      if (userIndex !== -1) {
          users[userIndex].lastSpinDate = new Date().toISOString();
          saveUsers(users);
      }
  }

  return (
    <AuthContext.Provider value={{ auth, login, logout, register, updateUserSpinDate, getUser, getAllUsers }}>
      {children}
    </AuthContext.Provider>
  );
};
