import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import authService from '../services/authService';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface User {
  id: number;
  username: string;
  email: string;
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (credentials: { username: string; password: string }) => Promise<void>;
  googleLogin: (token: string) => Promise<void>;
  googleAuth: (code: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const [state, setState] = useState({
    user: null as User | null,
    loading: true, // Iniciar como true
    error: null as string | null
  });

  const setUser = (user: User | null) => {
    setState(prev => ({ ...prev, user }));
  };

  const initializationCompleted = useRef(false);

  const setLoading = (loading: boolean) => {
    setState(prev => ({ ...prev, loading }));
  };

  const checkAuth = useCallback(async () => {
    if (initializationCompleted.current) return;
    
    try {
      const response = await authService.getUser();
      setState(prev => ({
        ...prev,
        user: response.success ? response.user : null,
        loading: false
      }));
    } catch (error) {
      setState(prev => ({ ...prev, loading: false }));
    } finally {
      initializationCompleted.current = true;
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (credentials: { username: string; password: string }) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      const response = await authService.login(credentials.username, credentials.password);
      
      if (!response.success) {
        throw new Error(response.message || 'Error al iniciar sesión');
      }

      setState({
        user: response.user,
        loading: false,
        error: null
      });

      return response; // Retornar la respuesta para manejar la redirección en el componente
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message
      }));
      throw error;
    }
  };

  const googleLogin = async (token: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      const response = await authService.googleLogin(token);
      if (response.success) {
        setState({ user: response.user, loading: false, error: null });
        navigate('/dashboard'); // Redirigir después del login exitoso
      } else {
        throw new Error(response.message || 'Error en la autenticación');
      }
    } catch (error: any) {
      setState(prev => ({ ...prev, loading: false, error: error.message })); 
      throw error;
    }
  };

  const googleAuth = async (code: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null })); 
      const response = await authService.googleAuth(code);
      if (response.success) {
        setState({ user: response.user, loading: false, error: null });
      } else {
        throw new Error(response.message || 'Error en la autenticación con Google');
      }
    } catch (error: any) {
      setState(prev => ({ ...prev, loading: false, error: error.message })); 
      throw error;
    }
  };

  const register = async (data: any) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null })); 
      const response = await authService.register(data);
      setState({ user: response.user, loading: false, error: null });
      navigate('/dashboard'); // Redirigir después del registro exitoso
    } catch (error: any) {
      setState(prev => ({ ...prev, loading: false, error: error.message })); 
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setState({
        user: null,
        loading: false,
        error: null
      });
    } catch (error: any) {
      toast.error(error.message);
      throw error;
    }
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        isAuthenticated: Boolean(state.user),
        setUser,
        login,
        googleLogin,
        googleAuth,
        register,
        logout,
        setLoading
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
