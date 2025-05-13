import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { completeChallenge } from '../../../services/api';
import { UserChallenge } from '../../../types/therapy';
import { ArrowLeft, CheckCircle, AlertCircle, Clock, MessageSquare, Info } from 'lucide-react';

const TextChallenge: React.FC<{ challenge: UserChallenge }> = ({ challenge }) => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const [response, setResponse] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [readingTime, setReadingTime] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setCharCount(response.length);
    const words = response.trim().split(/\s+/).length;
    const timeInMinutes = Math.ceil(words / 200); // Asumiendo 200 palabras por minuto
    setReadingTime(`${timeInMinutes} min`);
  }, [response]);

  const handleComplete = async () => {
    if (!response.trim()) {
      setError('Por favor escribe tu respuesta.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      // 1. Crear FormData
      const formData = new FormData();

      // 2. Añadir IDs
       const idToUse = challengeId ? parseInt(challengeId, 10) : challenge.id;
       const terapiaId = typeof challenge.terapia === 'number'
                         ? challenge.terapia
                         : challenge.terapia?.id;

      if (!idToUse || terapiaId === null || terapiaId === undefined) {
        throw new Error('Falta ID del reto o ID de la terapia.');
      }
      formData.append('user_challenge_id', String(idToUse));
      formData.append('terapia_id', String(terapiaId));

      // 3. Añadir el contenido de texto con la clave correcta ('text')
      formData.append('text', response.trim());

      // 4. Llamar a la API con FormData
      await completeChallenge(formData);

      // 5. Navegar
      navigate('/dashboard/therapy');

    } catch (err: any) {
      console.error('Error al completar el reto (Texto):', err);
      setError(err.message || 'Error al enviar la respuesta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen p-2 sm:p-4 md:p-8 bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 flex items-center justify-center">
      <div className="max-w-4xl w-full bg-white p-3 sm:p-6 md:p-8 rounded-xl shadow-lg border border-gray-200 transition-all duration-300 hover:shadow-xl">
        <div className="space-y-4 sm:space-y-6">
          <div className="border-b pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 transition-colors hover:text-indigo-600">
                {challenge.challenge.title}
              </h1>
              <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs sm:text-sm font-medium w-fit">
                Reto de texto
              </span>
            </div>
            
            <div className="flex flex-col xs:flex-row items-start xs:items-center gap-2 xs:gap-4 mb-4">
              <div className="flex items-center text-gray-600">
                <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span className="text-xs sm:text-sm">Tiempo estimado: 15-20 min</span>
              </div>
              <div className="flex items-center text-gray-600">
                <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span className="text-xs sm:text-sm">Mín. 100 caracteres</span>
              </div>
            </div>

            <div className="bg-indigo-50 p-3 sm:p-4 rounded-lg mb-4">
              <div className="flex items-start">
                <Info className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 mr-2 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-sm sm:text-base md:text-lg leading-relaxed">
                  {challenge.challenge.description}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 sm:space-y-4">
            <div className="flex flex-col xs:flex-row justify-between items-start xs:items-center gap-2">
              <label className="block text-xs sm:text-sm font-medium text-gray-700">
                Tu respuesta:
              </label>
              <div className="flex flex-col xs:flex-row items-start xs:items-center gap-2 xs:gap-4 text-right">
                <span className="text-xs sm:text-sm text-gray-500">
                  Tiempo de lectura: {readingTime}
                </span>
                <span className={`text-xs sm:text-sm ${charCount >= 100 ? 'text-green-600' : 'text-gray-500'}`}>
                  {charCount} caracteres
                </span>
              </div>
            </div>

            <div className="relative">
              <textarea
                className="w-full p-4 border border-gray-300 rounded-lg
                         focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 
                         transition duration-200 ease-in-out resize-none
                         text-base md:text-lg min-h-[200px]
                         hover:border-indigo-400 bg-gray-50"
                placeholder="Escribe tu respuesta aquí..."
                rows={10}
                value={response}
                onChange={e => setResponse(e.target.value)}
                disabled={isSubmitting}
              />
              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                {charCount >= 100 && (
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                    ✓ Longitud adecuada
                  </span>
                )}
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-1 sm:h-1.5 mb-4">
              <div 
                className="bg-indigo-600 h-1 sm:h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.min((charCount / 100) * 100, 100)}%` }}
              />
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg flex items-start animate-bounce">
              <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 mr-2 sm:mr-3 mt-0.5 flex-shrink-0" />
              <p className="text-red-600 text-xs sm:text-sm md:text-base">{error}</p>
            </div>
          )}

          <div className="flex flex-col xs:flex-row justify-between items-stretch xs:items-center gap-3 mt-6 sm:mt-8">
            <button
              onClick={() => navigate('/dashboard/therapy')}
              className="w-full sm:w-auto flex items-center justify-center px-6 py-3 
                       bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 
                       transition-all duration-200 text-sm md:text-base font-medium"
              disabled={isSubmitting}
            >
              <ArrowLeft className="mr-2 h-5 w-5" /> Volver
            </button>
            <button
              onClick={handleComplete}
              className={`w-full sm:w-auto flex items-center justify-center px-6 py-3 
                        rounded-lg text-white transition-all duration-200 
                        text-sm md:text-base font-medium
                        ${
                          !response.trim() || isSubmitting
                            ? 'bg-green-300 cursor-not-allowed opacity-70'
                            : 'bg-green-500 hover:bg-green-600 hover:shadow-md transform hover:-translate-y-0.5'
                        }`}
              disabled={!response.trim() || isSubmitting}
            >
              <CheckCircle className="mr-2 h-5 w-5" />
              {isSubmitting ? 'Enviando...' : 'Marcar como Completado'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextChallenge;