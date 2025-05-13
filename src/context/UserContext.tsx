import React, { createContext, useState, useEffect, useContext } from 'react';
import { fetchUserProfile } from '../services/api';
import { useAuthentication } from './AuthenticationContext';

interface UserData {
  uid: string;
  nombre: string;
  email: string;
  telefono: string;
  fecha_registro: string;
  ultima_sesion: string;
  tipo_cuenta: string;
  sesiones_completadas: number;
  dias_activos: number;
  email_notifications: boolean;
  push_notifications: boolean;
  is_psychologist: boolean;
  birthdate: string | null;
  country: string | null;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
  is_new_user: boolean;
}

interface UserContextType {
  userData: UserData | null;
  setUserData: React.Dispatch<React.SetStateAction<UserData | null>>;
  refreshUserData: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const { isAuthenticated } = useAuthentication();

  const refreshUserData = async () => {
    try {
      const userResponse = await fetchUserProfile();
      console.log('Datos del usuario obtenidos en UserContext:', userResponse);
      const updatedUserData: UserData = {
        uid: userResponse.uid || '',
        nombre: userResponse.nombre || '',
        email: userResponse.email || '',
        telefono: userResponse.telefono || '',
        fecha_registro: userResponse.fecha_registro || '',
        ultima_sesion: userResponse.ultima_sesion || '',
        tipo_cuenta: userResponse.tipo_cuenta || 'Free',
        sesiones_completadas: userResponse.sesiones_completadas || 0,
        dias_activos: userResponse.dias_activos || 0,
        email_notifications: userResponse.email_notifications ?? true,
        push_notifications: userResponse.push_notifications ?? false,
        is_psychologist: userResponse.is_psychologist ?? false,
        birthdate: userResponse.birthdate || null,
        country: userResponse.country || null,
        gender: userResponse.gender || null,
        is_new_user: userResponse.is_new_user ?? true,
      };
      setUserData(updatedUserData);
    } catch (error) {
      console.error('Error cargando datos del usuario:', error);
      setUserData(null);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshUserData();
    } else {
      setUserData(null);
    }
  }, [isAuthenticated]);

  return (
    <UserContext.Provider value={{ userData, setUserData, refreshUserData }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser debe usarse dentro de un UserProvider');
  }
  return context;
};