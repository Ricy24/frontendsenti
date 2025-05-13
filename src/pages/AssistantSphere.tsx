import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X, Loader2, Play, Pause, StopCircle } from 'lucide-react';
import api from '../services/api'; // Ajusta la ruta según tu estructura

const AssistantSphere = () => {
  const [isActive, setIsActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [audioURL, setAudioURL] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioRef = useRef(new Audio());
  const animationRef = useRef(null);

  const colors = ['bg-blue-500', 'bg-purple-500', 'bg-red-500', 'bg-green-500'];

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const animatePulse = () => {
    const sphere = document.getElementById('assistant-sphere');
    if (!sphere) return;

    let scale = 1;
    let growing = true;

    const animate = () => {
      if (isRecording || isProcessing) {
        scale = growing ? scale + 0.005 : scale - 0.005;
        if (scale >= 1.1) growing = false;
        if (scale <= 0.9) growing = true;
        sphere.style.transform = `scale(${scale})`;
      } else {
        sphere.style.transform = 'scale(1)';
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);

      const chunks = [];
      mediaRecorderRef.current.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setIsProcessing(true);
        await sendAudio(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      animatePulse();
    } catch (err) {
      console.error('Error al acceder al micrófono:', err);
      setError('No se pudo acceder al micrófono. Verifica los permisos.');
      setIsActive(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendAudio = async (blob) => {
    try {
      const userId = getCurrentUserId();
      if (!userId) throw new Error('Usuario no autenticado');

      const formData = new FormData();
      formData.append('audio', blob, 'recording.wav');
      formData.append('user_id', `user_${userId}`); // Coincide con el backend

      const response = await api.post('/assistant', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'blob',
      });

      const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(audioBlob);
      setAudioURL(url);
      setIsProcessing(false);

      audioRef.current.src = url;
      audioRef.current.play();
      setIsPlaying(true);
    } catch (err) {
      console.error('Error enviando audio:', err);
      setError('Error al procesar el audio. Intenta de nuevo.');
      setIsProcessing(false);
      setIsActive(false);
    }
  };

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleToggle = () => {
    if (isActive) {
      if (isRecording) {
        stopRecording(); // Detiene y envía
      } else {
        setIsActive(false);
      }
    } else {
      startRecording();
      setIsActive(true);
    }
  };

  return (
    <motion.div
      className="fixed bottom-8 right-8 z-50"
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 right-0 bg-white rounded-lg shadow-xl p-4 w-72"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-gray-700">Asistente Senti</span>
              <button
                onClick={() => setIsActive(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && <div className="text-red-500 text-xs mb-2">{error}</div>}
            {isRecording && (
              <div className="text-gray-600 text-sm mb-2 flex items-center">
                <Mic className="w-4 h-4 mr-2 animate-pulse text-red-500" />
                Grabando...
              </div>
            )}
            {isProcessing && (
              <div className="text-gray-600 text-sm mb-2 flex items-center">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Procesando...
              </div>
            )}
            {audioURL && !isProcessing && (
              <div className="flex items-center gap-2">
                <button
                  onClick={togglePlayPause}
                  className="p-2 rounded-full bg-gray-200 hover:bg-gray-300"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <div className="text-sm text-gray-600">
                  {isPlaying ? 'Reproduciendo...' : 'Respuesta lista'}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        id="assistant-sphere"
        className={`w-16 h-16 rounded-full flex items-center justify-center ${
          isRecording ? colors[0] : colors[1]
        } shadow-lg cursor-pointer ${isProcessing ? 'animate-pulse' : ''}`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleToggle}
      >
        {isProcessing ? (
          <Loader2 className="w-6 h-6 text-white animate-spin" />
        ) : isRecording ? (
          <StopCircle className="w-6 h-6 text-white" />
        ) : (
          <Mic className="w-6 h-6 text-white" />
        )}
      </motion.div>
    </motion.div>
  );
};

export default AssistantSphere;