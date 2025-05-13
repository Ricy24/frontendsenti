// src/pages/therapy/complements/ChallengeDetail.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchUserChallenges } from '../../../services/api'; // Importa la función corregida
import { UserChallenge, UserChallengesResponse } from '../../../types/therapy'; // Importa tipos
import { Loader2, AlertTriangle, ArrowLeft } from 'lucide-react'; // Iconos

// Importar componentes de reto
import TextChallenge from './TextChallenge';
import DrawingChallenge from './DrawingChallenge';
import PhotoChallenge from './PhotoChallenge';
import VideoChallenge from './VideoChallenge';
import ReflectionChallenge from './ReflectionChallenge';
import LetterChallenge from './LetterChallenge';
import AudioChallenge from './AudioChallenge'; // Asegúrate que el import exista

const ChallengeDetail: React.FC = () => {
  // *** OBTENER AMBOS PARÁMETROS DE LA URL ***
  const { therapyId: therapyIdParam, challengeId: challengeIdParam } = useParams<{ therapyId: string; challengeId: string }>();
  const navigate = useNavigate();

  // Convertir a números y validar
  const therapyId = therapyIdParam ? parseInt(therapyIdParam, 10) : null;
  const challengeId = challengeIdParam ? parseInt(challengeIdParam, 10) : NaN;

  const [challenge, setChallenge] = useState<UserChallenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadChallenge = async () => {
      setLoading(true);
      setError(null);

      // *** VALIDACIÓN TEMPRANA DE IDs ***
      if (!therapyId || isNaN(challengeId)) {
          setError("La información de la terapia o del reto no es válida en la URL.");
          setLoading(false);
          console.error("ChallengeDetail: IDs inválidos en la URL.", { therapyId, challengeId });
          return;
      }

      try {
        // *** PASAR therapyId (validado) a fetchUserChallenges ***
        // Pedimos 'all' para buscar el reto específico
        const response: UserChallengesResponse = await fetchUserChallenges(therapyId, 'all');
        console.log(`ChallengeDetail: Retos obtenidos para terapia ${therapyId}:`, response);

        // Construir lista completa para buscar (pendientes y completados)
         const allChallenges: UserChallenge[] = [
            ...(response.daily_challenge ? [response.daily_challenge] : []),
            ...(response.missed_challenges || []),
            ...(response.completed_challenges || response.results || []) // Usar clave correcta
        ];

        // Buscar el reto por su ID numérico
        const foundChallenge = allChallenges.find(c => c.id === challengeId);

        if (!foundChallenge) {
          setError(`Reto no encontrado (ID: ${challengeId}) para esta terapia (ID: ${therapyId}). Puede que ya no esté disponible o pertenezca a otra terapia.`);
          console.error(`No se encontró UserChallenge id=${challengeId} para terapiaId=${therapyId} en la lista:`, allChallenges);
        } else {
          // Verificar si el reto encontrado realmente pertenece a la terapia esperada (doble check)
          if (foundChallenge.terapia !== therapyId) {
               console.warn(`ChallengeDetail: El reto ${challengeId} fue encontrado pero pertenece a la terapia ${foundChallenge.terapia}, no a la esperada ${therapyId}.`);
               setError(`Reto encontrado, pero no pertenece a esta terapia.`);
               setChallenge(null); // No establecer el reto si no es de la terapia correcta
          } else {
              setChallenge(foundChallenge);
              console.log('ChallengeDetail: Reto seleccionado:', { id: foundChallenge.id, title: foundChallenge.challenge?.title });
          }
        }
      } catch (err: any) {
        setError(err.message || 'Error al cargar la información del reto.');
        console.error('Error en loadChallenge (ChallengeDetail):', err);
      } finally {
        setLoading(false);
      }
    };

    loadChallenge();
  // Dependencias: challengeId y therapyId numéricos
  }, [challengeId, therapyId]); // Incluir therapyId en las dependencias

  // --- Renderizados Condicionales ---
  if (loading) {
    return ( <div className="flex justify-center items-center h-screen bg-gray-50"> <Loader2 className="w-10 h-10 animate-spin text-indigo-500" /> </div> );
  }

  if (error || !challenge) {
    return ( <div className="flex flex-col items-center justify-center h-screen p-6 text-center bg-red-50"> <AlertTriangle className="w-12 h-12 text-red-400 mb-4" /> <p className="text-red-700 font-medium mb-4">{error || 'No se pudo cargar el reto solicitado.'}</p> <button onClick={() => navigate(-1)} className="inline-flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors text-sm"> <ArrowLeft className="mr-1 h-4 w-4" /> Volver </button> </div> );
  }

  // --- Renderizado del Componente del Reto Específico ---
  let toolValue = challenge.challenge?.tools ?? '';
  if (Array.isArray(toolValue)) toolValue = toolValue.length > 0 ? toolValue[0] : '';
  const normalizedTool = typeof toolValue === 'string' ? toolValue.trim().toLowerCase() : '';

  console.log(`ChallengeDetail: Renderizando reto ID ${challenge.id} con herramienta '${normalizedTool}'`);

  switch (normalizedTool) {
    case 'text': return <TextChallenge challenge={challenge} />;
    case 'drawing': return <DrawingChallenge challenge={challenge} />;
    case 'photo': return <PhotoChallenge challenge={challenge} />;
    case 'video': return <VideoChallenge challenge={challenge} />;
    case 'reflection': return <ReflectionChallenge challenge={challenge} />;
    case 'letter': return <LetterChallenge challenge={challenge} />;
    case 'audio': return <AudioChallenge challenge={challenge} />;
    default:
      return ( <div className="flex flex-col items-center justify-center h-screen p-6 text-center bg-yellow-50"> <AlertTriangle className="w-12 h-12 text-yellow-500 mb-4" /> <p className="text-yellow-800 font-medium mb-2">Tipo de reto no soportado o herramienta no definida.</p> <p className="text-xs text-gray-500 mb-4">Herramienta: {JSON.stringify(challenge.challenge?.tools)}</p> <button onClick={() => navigate(-1)} className="inline-flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm"> <ArrowLeft className="mr-1 h-4 w-4" /> Volver </button> </div> );
  }
};

export default ChallengeDetail;