import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { completeChallenge } from '../../../services/api'; // Importa la función MODIFICADA
import { UserChallenge } from '../../../types/therapy';
import { ArrowLeft, CheckCircle, AlertCircle, Send } from 'lucide-react';

const LetterChallenge: React.FC<{ challenge: UserChallenge }> = ({ challenge }) => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const [letterContent, setLetterContent] = useState('');
  const [recipient, setRecipient] = useState(''); // Opcional, si aplica
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleComplete = async () => {
    if (!letterContent.trim()) {
      setError('Por favor escribe el contenido de la carta.');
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

      // 3. Añadir el contenido de texto con las claves correctas ('letter', 'recipient')
      formData.append('letter', letterContent.trim());
      if (recipient.trim()) { // Solo añadir destinatario si se ingresó
          formData.append('recipient', recipient.trim());
      }

      // 4. Llamar a la API con FormData
      await completeChallenge(formData);

      // 5. Navegar
      navigate('/dashboard/therapy');

    } catch (err: any) {
      console.error('Error al completar el reto (Carta):', err);
      setError(err.message || 'Error al enviar la carta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen p-4 bg-gray-100 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">{challenge.challenge.title}</h1>
        <p className="mb-6 text-gray-600">{challenge.challenge.description}</p>
         {/* Añadir instrucción sobre la revelación */}
         {challenge.challenge.reveal_after_days && challenge.challenge.reveal_after_days > 0 && (
          <p className="mb-4 text-sm text-indigo-600 bg-indigo-50 p-3 rounded-md">
            Nota: Podrás ver esta carta después de {challenge.challenge.reveal_after_days} día(s).
          </p>
        )}


        {/* Campo Opcional para Destinatario */}
        <div className="mb-4">
            <label htmlFor="recipient" className="block text-sm font-medium text-gray-700 mb-1">
                Destinatario (Opcional):
            </label>
            <input
                type="text"
                id="recipient"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Ej: A mi yo del pasado, A mi ansiedad..."
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                disabled={isSubmitting}
            />
        </div>

        {/* Contenido de la Carta */}
        <textarea
          className="w-full p-3 border border-gray-300 rounded-md mb-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out"
          placeholder="Escribe tu carta aquí..."
          rows={12}
          value={letterContent}
          onChange={e => setLetterContent(e.target.value)}
          disabled={isSubmitting}
        />

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="flex justify-between items-center mt-8">
           <button
            onClick={() => navigate('/dashboard/therapy')}
            className="flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors text-sm"
            disabled={isSubmitting}
          >
            <ArrowLeft className="mr-1 h-4 w-4" /> Volver
          </button>
          <button
            onClick={handleComplete}
            className={`flex items-center px-4 py-2 rounded text-white transition-colors text-sm ${
              !letterContent.trim() || isSubmitting
                ? 'bg-green-300 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600'
            }`}
            disabled={!letterContent.trim() || isSubmitting}
          >
            <Send className="mr-1 h-4 w-4" /> {/* Icono Send */}
            {isSubmitting ? 'Enviando...' : 'Marcar como Completado'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LetterChallenge;