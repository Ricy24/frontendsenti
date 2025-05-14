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
    console.log("AuthenticationProvider: Ejecutando logout...");
    setLoading(true); // Opcional, depende si quieres mostrar un loader durante el logout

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
    setUser(null);
    setLoading(false);
    // La redirección ahora es un poco más segura si el componente que llama
    // a logout es el responsable. Pero si se llama desde el contexto, esto es necesario.
    // Solo redirigir si no estamos ya en la página de destino para evitar bucles.
    if (window.location.pathname !== redirectTo) {
        window.location.href = redirectTo; // Redirección simple, o usa useNavigate si el contexto está dentro de <Router>
    }
  }, []);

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