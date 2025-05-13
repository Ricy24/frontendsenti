// src/pages/Challenge.tsx
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDailyChallenges, submitChallengeResponse } from '../services/api';
import WriteTool from '../components/therapy/WriteTool';
import DrawTool from '../components/therapy/DrawTool';
import AudioTool from '../components/therapy/AudioTool';
import VideoTool from '../components/therapy/VideoTool';
import PhotoTool from '../components/therapy/PhotoTool';
import ChatTool from '../components/therapy/ChatTool';
import ReflectTool from '../components/therapy/ReflectTool';
import { ChallengeInstance } from '../types';
import toast from 'react-hot-toast';

const Challenge: React.FC = () => {
  const { instanceId } = useParams<{ instanceId: string }>();
  const { isAuthenticated, checkAuth } = useAuth();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState<ChallengeInstance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth().then(() => {
      if (isAuthenticated && instanceId) {
        fetchChallenge();
      } else {
        setLoading(false);
        navigate('/');
      }
    });
  }, [checkAuth, isAuthenticated, instanceId, navigate]);

  const fetchChallenge = async () => {
    try {
      setLoading(true);
      const challenges = await getDailyChallenges();
      const foundChallenge = challenges.find((c) => c.id === parseInt(instanceId!));
      if (foundChallenge) {
        setChallenge(foundChallenge);
      } else {
        toast.error('Reto no encontrado');
        navigate('/');
      }
    } catch (error: any) {
      console.error('Error cargando reto:', error);
      toast.error('Error cargando reto: ' + (error.message || 'Inténtalo de nuevo'));
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: { content?: string; file?: File }) => {
    if (!challenge) return;
    try {
      await submitChallengeResponse(challenge.id, { ...data, completed: true });
      toast.success('Respuesta enviada con éxito');
      navigate('/');
    } catch (error: any) {
      console.error('Error enviando respuesta:', error);
      toast.error('Error enviando respuesta: ' + (error.message || 'Inténtalo de nuevo'));
    }
  };

  if (loading) return <div className="container mx-auto p-4">Cargando...</div>;
  if (!challenge) return null; // Redirige automáticamente

  const renderTool = () => {
    switch (challenge.challenge.tool_type) {
      case 'write':
        return <WriteTool challenge={challenge} onSubmit={handleSubmit} />;
      case 'draw':
        return <DrawTool challenge={challenge} onSubmit={handleSubmit} />;
      case 'audio':
        return <AudioTool challenge={challenge} onSubmit={handleSubmit} />;
      case 'video':
        return <VideoTool challenge={challenge} onSubmit={handleSubmit} />;
      case 'photo':
        return <PhotoTool challenge={challenge} onSubmit={handleSubmit} />;
      case 'chat':
        return <ChatTool challenge={challenge} onSubmit={handleSubmit} />;
      case 'reflect':
        return <ReflectTool challenge={challenge} onSubmit={handleSubmit} />;
      default:
        return <div>Herramienta no soportada.</div>;
    }
  };

  return (
    <div className="challenge-page container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">{challenge.challenge.title}</h1>
      <p className="mb-6">{challenge.challenge.description}</p>
      {renderTool()}
    </div>
  );
};

export default Challenge;