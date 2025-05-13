import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

interface Therapy {
  id: number;
  therapy_type: string;
  nombre_familia?: string | null;
}

interface TherapyContextType {
  therapies: Therapy[] | null;
  loading: boolean;
  error: string | null;
  fetchTherapies: () => Promise<void>;
}

const TherapyContext = createContext<TherapyContextType>({
  therapies: null,
  loading: false,
  error: null,
  fetchTherapies: async () => {},
});

export const TherapyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [therapies, setTherapies] = useState<Therapy[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTherapies = async () => {
    try {
      console.log('Iniciando fetchTherapies...');
      setLoading(true);
      setError(null);
      const response = await api.get('/api/terapias/');
      console.log('Respuesta completa de /api/terapias/:', response);
      console.log('Datos de /api/terapias/:', response.data);
      const normalizedTherapies = Array.isArray(response.data)
        ? response.data.map((t: any) => ({
            id: t.id,
            therapy_type: t.tipo,
            nombre_familia: t.nombre_familia,
          }))
        : [];
      console.log('Terapias normalizadas:', normalizedTherapies);
      setTherapies(normalizedTherapies.length > 0 ? normalizedTherapies : null);
      if (normalizedTherapies.length === 0) {
        console.warn('No se encontraron terapias para el usuario.');
        setError('No estás vinculado a ninguna terapia activa.');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Error desconocido al cargar terapias';
      console.error('Error en fetchTherapies:', errorMsg, err.response);
      setError(errorMsg);
      setTherapies(null);
    } finally {
      setLoading(false);
      console.log('Finalizando fetchTherapies, loading = false');
    }
  };

  useEffect(() => {
    fetchTherapies(); // Cargar terapias al montar
  }, []);

  return (
    <TherapyContext.Provider value={{ therapies, loading, error, fetchTherapies }}>
      {children}
    </TherapyContext.Provider>
  );
};

export const useTherapy = () => useContext(TherapyContext);