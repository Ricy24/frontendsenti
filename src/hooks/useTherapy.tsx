import { useState, useEffect, useCallback } from 'react';
import api from '../services/api'; // Asegúrate que la ruta a tu api service es correcta
import { Therapy } from '../services/api'; // Importa la interfaz Therapy desde donde la tengas definida (probablemente api.ts)

// Define la interfaz para lo que devuelve el hook
interface UseTherapyReturn {
  therapies: Therapy[] | null; // Puede ser null inicialmente o si hay error
  loading: boolean;
  error: string | null;
  fetchTherapies: () => Promise<void>; // Función para volver a cargar las terapias
}

const useTherapy = (): UseTherapyReturn => {
  const [therapies, setTherapies] = useState<Therapy[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true); // Inicia cargando
  const [error, setError] = useState<string | null>(null);

  // Usamos useCallback para memorizar la función fetchTherapiesData
  // Evita que se recree en cada render si no cambian sus dependencias (ninguna en este caso)
  const fetchTherapiesData = useCallback(async () => {
    console.log('useTherapy: Iniciando fetchTherapiesData...');
    setLoading(true);
    setError(null); // Limpia errores previos
    try {
      // Llama directamente a la función fetchTherapies si la tienes definida en api.ts
      // o haz la llamada a api.get aquí mismo.
      // Asumiendo que tienes una función fetchTherapies en api.ts:
      // import { fetchTherapies as fetchTherapiesApi } from '../services/api';
      // const data = await fetchTherapiesApi();
      // setTherapies(data);

      // Si no tienes la función separada, haz la llamada aquí:
      const response = await api.get<Therapy[]>('/api/terapias/'); // Endpoint de tu backend
      console.log('useTherapy: Terapias recibidas:', response.data);
      setTherapies(response.data || []); // Guarda las terapias, o un array vacío si no hay datos

    } catch (err: any) {
      console.error('useTherapy: Error fetching therapies:', err.response?.data || err.message);
      // Intenta obtener un mensaje de error útil
      const errorMessage = err.response?.data?.error || err.message || 'No se pudieron cargar las terapias.';
      setError(errorMessage);
      setTherapies(null); // Resetea las terapias en caso de error
    } finally {
      setLoading(false); // Termina la carga, haya éxito o error
      console.log('useTherapy: Finalizado fetchTherapiesData.');
    }
  }, []); // El array vacío indica que esta función no depende de props o state externos a ella

  // useEffect para llamar a fetchTherapiesData cuando el hook se monta por primera vez
  useEffect(() => {
    fetchTherapiesData();
  }, [fetchTherapiesData]); // Depende de la función memorizada

  // Devuelve el estado y la función para que los componentes los usen
  return { therapies, loading, error, fetchTherapies: fetchTherapiesData };
};

export default useTherapy;