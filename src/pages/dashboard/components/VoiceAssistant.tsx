// src/pages/dashboard/components/VoiceAssistant.tsx
import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, X } from 'lucide-react';
import { sendAssistantAudio } from '../../../services/api';
import toast from 'react-hot-toast';

interface VoiceAssistantProps {
  onClose: () => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onClose }) => {
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [error, setError] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      let audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunks.push(event.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        try {
          const responseBlob = await sendAssistantAudio(audioBlob, 'user_1', localStorage.getItem('authToken') || '');
          const url = URL.createObjectURL(responseBlob);
          setAudioUrl(url);
          if (audioRef.current) audioRef.current.src = url;
        } catch (err) {
          setError('Error enviando audio: ' + (err as Error).message);
          toast.error('Error al procesar el audio.');
        }
      };

      recorder.start();
      setMediaRecorder(recorder);
      setRecording(true);
    } catch (err) {
      setError('Error accediendo al micrófono: ' + (err as Error).message);
      toast.error('No se pudo acceder al micrófono.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setRecording(false);
    }
  };

  const playAudio = () => {
    if (audioRef.current) audioRef.current.play();
  };

  return (
    <motion.div
      initial={{ scale: 0.9, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.9, y: 20 }}
      transition={{ duration: 0.4, type: 'spring' }}
      className="bg-white p-6 rounded-3xl shadow-xl max-w-sm w-full mx-4 relative border border-gray-100"
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full"
      >
        <X className="w-5 h-5 text-gray-600" />
      </button>
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-purple-100 p-2 rounded-xl">
          <Mic className="w-6 h-6 text-purple-600" />
        </div>
        <h3 className="text-lg font-bold text-gray-800">Asistente de Voz</h3>
      </div>
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
      <div className="flex gap-2 mb-4">
        {!recording ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startRecording}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl shadow-md flex items-center gap-2"
          >
            <Mic className="w-5 h-5" />
            Iniciar Grabación
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={stopRecording}
            className="px-4 py-2 bg-red-500 text-white rounded-xl shadow-md flex items-center gap-2"
          >
            <Mic className="w-5 h-5" />
            Detener Grabación
          </motion.button>
        )}
      </div>
      <div>
        <p className="text-sm text-gray-600 mb-2">Respuesta del Asistente:</p>
        <audio ref={audioRef} controls className="w-full mb-2" />
        {audioUrl && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={playAudio}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl shadow-sm"
          >
            Reproducir Respuesta
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};