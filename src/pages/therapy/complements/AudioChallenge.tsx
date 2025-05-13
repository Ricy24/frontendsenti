import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { completeChallenge } from '../../../services/api'; // Importa la función MODIFICADA
import { UserChallenge } from '../../../types/therapy';
import { Mic, StopCircle, Play, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react'; // Iconos

const AudioChallenge: React.FC<{ challenge: UserChallenge }> = ({ challenge }) => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null); // Para reproducción
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  // Limpieza de URL y detener grabación al desmontar
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
      }
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    };
  }, [audioUrl, mediaRecorder]);

  // --- Funciones de Grabación ---
  const handleStartRecording = async () => {
    setError(null);
    setAudioBlob(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setRecordingTime(0);

    try {
      // Solicitar permiso y obtener stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Crear MediaRecorder
      const recorder = new MediaRecorder(stream);
      setMediaRecorder(recorder); // Guardar instancia

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        // Detener tracks del stream para apagar el indicador de micrófono
        stream.getTracks().forEach(track => track.stop());
        // Crear Blob y URL
        const blob = new Blob(chunks, { type: 'audio/webm' }); // Usar webm o ogg según soporte
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        // Limpiar intervalo
        if (recordingIntervalRef.current) {
          clearInterval(recordingIntervalRef.current);
          recordingIntervalRef.current = null;
        }
      };

      recorder.onerror = (e) => {
          console.error("MediaRecorder error:", e);
          setError("Ocurrió un error durante la grabación.");
          setIsRecording(false);
          if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
      }

      // Iniciar grabación y temporizador
      recorder.start();
      setIsRecording(true);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prevTime => prevTime + 1);
      }, 1000);

    } catch (err) {
      console.error("Error starting recording:", err);
      setError('No se pudo acceder al micrófono o iniciar la grabación. Verifica los permisos.');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop(); // Esto activará recorder.onstop
    }
    setIsRecording(false); // Actualizar estado UI inmediatamente
    if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
    }
  };

  // --- Completar Reto ---
  const handleComplete = async () => {
    if (!audioBlob) {
      setError('Graba o selecciona un archivo de audio antes de enviar.');
      return;
    }

    setError(null);
    setIsUploading(true);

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

      // 3. Añadir el archivo (Blob como File)
      const audioFile = new File([audioBlob], `audio_${idToUse}_${Date.now()}.webm`, { type: 'audio/webm' });
      formData.append('challenge_file', audioFile, audioFile.name);

      // 4. Llamar a la API con FormData
      await completeChallenge(formData);

      // 5. Navegar
      navigate('/dashboard/therapy');

    } catch (err: any) {
      console.error('Error al completar el reto (Audio):', err);
      setError(err.message || 'Error al subir el audio.');
    } finally {
      setIsUploading(false);
    }
  };

  // Formatear tiempo de grabación
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  return (
    <div className="min-h-screen p-4 bg-gray-100 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">{challenge.challenge.title}</h1>
        <p className="mb-6 text-gray-600">{challenge.challenge.description}</p>

        {/* Controles de Grabación */}
        <div className="mb-6 p-4 bg-indigo-50 rounded-lg border border-indigo-100 flex flex-col items-center">
          {!isRecording ? (
            <button
              className="flex items-center justify-center px-5 py-2.5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors disabled:opacity-50"
              onClick={handleStartRecording}
              disabled={isUploading} // No grabar mientras se sube
            >
              <Mic className="mr-2" size={20} />
              Iniciar Grabación
            </button>
          ) : (
             <div className="flex flex-col items-center w-full">
                 <button
                    className="flex items-center justify-center px-5 py-2.5 bg-gray-700 text-white rounded-full hover:bg-gray-800 transition-colors"
                    onClick={handleStopRecording}
                    >
                    <StopCircle className="mr-2" size={20} />
                    Detener Grabación
                </button>
                <p className="mt-3 text-lg font-mono text-gray-800 animate-pulse">
                    {formatTime(recordingTime)}
                </p>
             </div>
          )}

           {/* Reproductor de Audio */}
           {audioUrl && !isRecording && (
            <div className="mt-4 w-full">
                 <p className="text-sm text-center text-gray-600 mb-2">Grabación completada:</p>
                <audio controls src={audioUrl} className="w-full" />
            </div>
          )}
        </div>

        {/* Mensaje de Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Botones de Acción */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={() => navigate('/dashboard/therapy')}
            className="flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors text-sm"
            disabled={isUploading || isRecording}
          >
            <ArrowLeft className="mr-1 h-4 w-4" /> Volver
          </button>
          <button
            onClick={handleComplete}
            className={`flex items-center px-4 py-2 rounded text-white transition-colors text-sm ${
              !audioBlob || isUploading || isRecording
                ? 'bg-green-300 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600'
            }`}
            disabled={!audioBlob || isUploading || isRecording}
          >
            <CheckCircle className="mr-1 h-4 w-4" />
            {isUploading ? 'Subiendo...' : 'Marcar como Completado'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioChallenge;