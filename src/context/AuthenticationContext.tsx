import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api'; // Asegúrate que esta ruta sea correcta
import toast from 'react-hot-toast'; // Si quieres usar toasts para errores aquí

// Define la estructura del usuario según lo que devuelve tu API /api/user-info/
interface User {
  id: number;
  email: string;
  nombre: string;
  is_psychologist: boolean;
  is_new_user: boolean;
  // Añade cualquier otro campo que necesites del usuario en el contexto
  // telefono?: string;
  // birthdate?: string | null;
  // country?: string | null;
  // gender?: string | null;
}

interface AuthContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>; // Para actualizaciones manuales si es necesario
  loading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  fetchAndSetUser: (token: string) => Promise<User | null>; // Para forzar la recarga del usuario
  checkAuthStatus: () => Promise<void>; // Para re-chequear el estado
}

const AuthenticationContext = createContext<AuthContextType | undefined>(undefined);

export function AuthenticationProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // Inicia en true para la carga inicial
  const [isLoggingOut, setIsLoggingOut] = useState(false); // Prevenir logout múltiple

  const fetchAndSetUser = useCallback(async (token: string): Promise<User | null> => {
    setLoading(true);
    try {
      const response = await api.get<User>('/api/user-info/', { // Especifica el tipo de respuesta
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data);
      console.log("AuthenticationProvider: Usuario cargado/actualizado:", response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching user info in AuthenticationContext:', error.response?.data || error.message);
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
      // No mostramos toast de error aquí, podría ser molesto en cada fallo de token
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkAuthStatus = useCallback(async () => {
    const token = localStorage.getItem('authToken');
    if (token) {
      console.log("AuthenticationProvider: Token encontrado, verificando usuario...");
      await fetchAndSetUser(token);
    } else {
      console.log("AuthenticationProvider: No hay token, finalizando carga.");
      setUser(null);
      setLoading(false);
    }
  }, [fetchAndSetUser]);


  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]); // Se ejecuta al montar y si checkAuthStatus cambia (no debería)

  const logout = useCallback(async (redirectTo = "/auth") => {
    // Prevenir multiple logout calls
    if (isLoggingOut) {
      console.warn("AuthenticationProvider: Logout ya en progreso, ignorando llamada adicional");
      return;
    }
    
    setIsLoggingOut(true);
    console.log("AuthenticationProvider: Ejecutando logout...");
    setLoading(true);

    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
        try {
            // Opcional: informar al backend para invalidar el token de refresco
            // Depende de si tienes un endpoint de logout que invalide tokens
            // await api.post('/api/logout/', { refresh: refreshToken });
            // console.log("Token de refresco invalidado en el backend.");
        } catch (e: any) {
            console.warn("Fallo al invalidar token en backend durante logout:", e.response?.data || e.message);
        }
    }

    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('terapiaId');
    setUser(null);
    setLoading(false);
    setIsLoggingOut(false);
    
    // Redirigir después de actualizar el estado
    if (window.location.pathname !== redirectTo) {
      setTimeout(() => {
        window.location.href = redirectTo;
      }, 100);
    }
  }, [isLoggingOut]);

  // isAuthenticated se calcula basado en si 'user' tiene datos y no estamos cargando.
  // Es importante que 'loading' sea false para que isAuthenticated sea true.
  const isAuthenticated = !!user && !loading;

  return (
    <AuthenticationContext.Provider value={{ user, setUser, loading, isAuthenticated, logout, fetchAndSetUser, checkAuthStatus }}>
      {children}
    </AuthenticationContext.Provider>
  );
}

export function useAuthentication() {
  const context = useContext(AuthenticationContext);
  if (!context) {
    throw new Error('useAuthentication debe usarse dentro de un AuthenticationProvider');
  }
  return context;
}