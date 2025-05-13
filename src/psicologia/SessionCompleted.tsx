import React, { useState, useEffect } from 'react'; // <-- AÑADE useEffect AQUÍ
import { fetchSessionCompletedChallenges } from '../services/api';
import { UserChallenge } from '../types/therapy'; // Importa el tipo
import { Loader2, CheckCircle } from 'lucide-react'; // Iconos ejemplo

interface SessionCompletedChallengesProps {
  eventId: string; // ID del evento de calendario
  onClose: () => void; // Función para cerrar (si es un modal)
}

const SessionCompletedChallenges: React.FC<SessionCompletedChallengesProps> = ({ eventId, onClose }) => {
  const [challenges, setChallenges] = useState<UserChallenge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadChallenges = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchSessionCompletedChallenges(eventId);
        setChallenges(data);
      } catch (err: any) {
        setError(err.message || 'Error al cargar los retos.');
      } finally {
        setIsLoading(false);
      }
    };

    if (eventId) {
      loadChallenges();
    } else {
        setError("No se proporcionó ID de sesión.");
        setIsLoading(false);
    }

  }, [eventId]); // Depende del eventId

  return (
    <div className="p-4 bg-white rounded-lg shadow-md max-w-lg mx-auto"> {/* Estilo de ejemplo */}
      <div className="flex justify-between items-center mb-4 border-b pb-2">
        <h3 className="text-lg font-semibold text-gray-700">Retos Completados en la Sesión</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
      </div>

      {isLoading && (
        <div className="flex justify-center items-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-teal-600 mr-2" /> Cargando...
        </div>
      )}
      {error && !isLoading && <p className="text-red-600 text-sm text-center py-4">{error}</p>}
      {!isLoading && !error && challenges.length === 0 && (
        <p className="text-gray-500 text-sm text-center py-4">El paciente no completó ningún reto durante esta sesión.</p>
      )}
      {!isLoading && !error && challenges.length > 0 && (
        <ul className="space-y-3 max-h-80 overflow-y-auto pr-2">
          {challenges.map((uc) => (
            <li key={uc.id} className="p-3 bg-green-50 border border-green-200 rounded-md text-sm">
              <div className="flex items-start">
                 <CheckCircle className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                 <div>
                     <strong className="text-gray-800">{uc.challenge.title}</strong>
                     <span className="text-xs text-gray-500 ml-2">
                         ({new Date(uc.completed_at!).toLocaleString('es-ES', { timeStyle: 'short' })}) {/* Asume completed_at existe */}
                     </span>
                     {/* Mostrar contenido si es relevante y está disponible */}
                     {uc.processed_content?.text && <p className="mt-1 text-gray-600 text-xs">R: {uc.processed_content.text}</p>}
                     {uc.processed_content?.presigned_url && (
                         <a href={uc.processed_content.presigned_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline block mt-1">
                             Ver archivo adjunto
                         </a>
                     )}
                     {/* Manejar contenido oculto */}
                      {uc.processed_content?.reflection_hidden && <p className="mt-1 text-gray-500 text-xs italic">{uc.processed_content.reflection}</p>}
                      {uc.processed_content?.letter_hidden && <p className="mt-1 text-gray-500 text-xs italic">{uc.processed_content.letter}</p>}
                 </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SessionCompletedChallenges;