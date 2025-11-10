
import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AuthState, AuthContextType } from '../types';
import * as apiService from '../services/api';

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
  loading: false,
  error: null,
};

const AuthContext = createContext<AuthContextType>({
  ...initialState,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>(initialState);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');

    if (token && username) {
      setAuthState({
        isAuthenticated: true,
        user: { username },
        token,
        loading: false,
        error: null,
      });
    }
  }, []);

  const login = async (username: string, password: string) => {
    setAuthState({ ...authState, loading: true, error: null });
    try {
      const data = await apiService.login(username, password);
      
      if (data.access_token) {
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('username', username);
        
        setAuthState({
          isAuthenticated: true,
          user: { username },
          token: data.access_token,
          loading: false,
          error: null,
        });
        
        navigate('/protected');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setAuthState({
        ...authState,
        loading: false,
        error: errorMessage,
      });
    }
  };

  const register = async (username: string, password: string) => {
    setAuthState({ ...authState, loading: true, error: null });
    try {
      await apiService.register(username, password);
      setAuthState({
        ...authState,
        loading: false,
      });
      navigate('/login');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setAuthState({
        ...authState,
        loading: false,
        error: errorMessage,
      });
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setAuthState(initialState);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);