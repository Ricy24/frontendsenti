// src/pages/therapy/complements/CollaborativeChallengeForm.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchUserChallenges, assignCollaborativeChallenge } from '../../../services/api';
import { UserChallenge } from '../../../types/therapy';

const CollaborativeChallengeForm: React.FC = () => {
  const [therapyId, setTherapyId] = useState<number | null>(null);
  const [challenges, setChallenges] = useState<UserChallenge[]>([]);
  const [selectedChallenge, setSelectedChallenge] = useState<number | null>(null);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const therapies = await import('../../../services/api').then((m) => m.fetchUserTherapies());
        if (therapies.length > 0) {
          setTherapyId(therapies[0].id);
          const challengesData = await fetchUserChallenges(therapies[0].id, 'all');
          setChallenges(challengesData.filter((c) => c.challenge.mode_collaborative));
        }
      } catch (err: any) {
        setError(err.message || 'Error al cargar los datos.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSubmit = async () => {
    if (!therapyId || !selectedChallenge || !recipientEmail) {
      setError('Todos los campos son obligatorios.');
      return;
    }
    setError(null);
    try {
      await assignCollaborativeChallenge({
        terapia_id: therapyId,
        challenge_id: selectedChallenge,
        recipient_email: recipientEmail,
      });
      navigate('/therapy');
    } catch (err: any) {
      setError(err.message || 'Error al asignar el reto colaborativo.');
    }
  };

  if (loading) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen p-4 bg-gray-100">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold mb-6">Crear Reto Colaborativo</h1>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="mb-4">
          <label className="block mb-2">Seleccionar Reto</label>
          <select
            value={selectedChallenge || ''}
            onChange={(e) => setSelectedChallenge(Number(e.target.value))}
            className="w-full p-2 border rounded"
          >
            <option value="">Elige un reto</option>
            {challenges.map((c) => (
              <option key={c.id} value={c.challenge.id}>
                {c.challenge.title} ({c.challenge.category.name})
              </option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label className="block mb-2">Correo del Destinatario</label>
          <input
            type="email"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="ejemplo@correo.com"
          />
        </div>
        <div className="flex justify-between">
          <button
            onClick={() => navigate('/therapy')}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            Enviar Reto
          </button>
        </div>
      </div>
    </div>
  );
};

export default CollaborativeChallengeForm;