// src/pages/therapy/complements/ChallengesList.tsx
// ESTE COMPONENTE PODRÍA SER REDUNDANTE SI YA USAS CompletedChallengesPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { fetchUserChallenges } from '../../../services/api'; // Ajusta ruta
import { UserChallenge, UserChallengesResponse } from '../../../types/therapy'; // Ajusta ruta e importa tipo
import { Loader2, AlertTriangle, CheckCircle } from 'lucide-react';

interface ChallengesListProps {
  therapyId: number | null; // Recibe therapyId como prop
}

const ChallengesList: React.FC<ChallengesListProps> = ({ therapyId }) => {
  // Usar el tipo UserChallenge[] aquí
  const [completedChallenges, setCompletedChallenges] = useState<UserChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCompletedChallenges = useCallback(async () => {
    // No cargar si therapyId es null
    if (!therapyId) {
      // Puedes mostrar un mensaje o simplemente no hacer nada
      // setError("ID de terapia no proporcionado.");
      setLoading(false); // Detener carga si no hay ID
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Llamar a la API especificando status='completed' y pasando therapyId
      // No necesitamos paginación aquí si es solo una lista simple
      const response: UserChallengesResponse = await fetchUserChallenges(therapyId, 'completed');

      // Usar la clave correcta de la respuesta ('completed_challenges' o 'results')
      setCompletedChallenges(response.completed_challenges || response.results || []);

    } catch (err: any) {
      setError(err.message || 'Error al cargar los retos completados.');
      console.error(`Error en ChallengesList (Terapia ${therapyId}):`, err);
      setCompletedChallenges([]); // Limpiar en caso de error
    } finally {
      setLoading(false);
    }
  // Depender de therapyId
  }, [therapyId]);

  useEffect(() => {
    loadCompletedChallenges();
  }, [loadCompletedChallenges]); // Ejecutar cuando el callback (y sus deps) cambien


  if (loading) return (
      <div className="text-center p-4">
          <Loader2 className="w-5 h-5 animate-spin text-gray-500 inline-block" />
          <span className="ml-2 text-gray-500 text-sm">Cargando...</span>
      </div>
  );

  if (error) return (
      <div className="text-center p-4 text-red-600 bg-red-50 rounded border border-red-200">
          <AlertTriangle className="w-5 h-5 inline-block mr-1" /> {error}
          <button onClick={loadCompletedChallenges} className="ml-2 text-xs text-red-700 underline">Reintentar</button>
      </div>
   );

  return (
    <div className="mb-10"> {/* O el contenedor que uses */}
      {/* Puedes mantener o quitar este título dependiendo de dónde uses el componente */}
      <h2 className="text-xl font-semibold mb-4 text-gray-700">Retos Completados (Lista Simple)</h2>

      {completedChallenges.length > 0 ? (
        <div className="space-y-3"> {/* Usar space-y para mejor espaciado */}
          {completedChallenges.map((challenge) => (
            <div key={challenge.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
               <div className="flex items-start">
                 <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                 <div>
                    <h3 className="text-base font-medium text-gray-800">
                        {challenge.challenge?.title || 'Reto sin título'}
                    </h3>
                    {/* Mostrar descripción si quieres (opcional) */}
                    {/* <p className="text-xs text-gray-600 mt-1">{challenge.challenge?.description}</p> */}
                    <span className="text-xs text-gray-500 block mt-1">
                        Completado: {challenge.completed_at ? new Date(challenge.completed_at).toLocaleDateString() : 'N/A'}
                    </span>
                 </div>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm text-center py-4">No hay retos completados para mostrar aquí.</p>
      )}
    </div>
  );
};

export default ChallengesList;