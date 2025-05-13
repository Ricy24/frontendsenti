import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { generateSpeech, playAudioBuffer } from '../services/elevenlabs';

interface GuidedMeditationProps {
  isActive: boolean;
  duration: number;
  onComplete: () => void;
  onStop: () => void;
}

const GuidedMeditation: React.FC<GuidedMeditationProps> = ({
  isActive,
  duration,
  onComplete,
  onStop
}) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isPaused, setIsPaused] = useState(false);
  const isPlayingRef = useRef<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const instructionsTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
  const audioBuffersRef = useRef<{ [key: string]: ArrayBuffer }>({});
  const backgroundAudioRef = useRef<HTMLAudioElement | null>(null);

  const meditationScript = [
    { time: 0, text: "Encuentra una posición cómoda y cierra suavemente tus ojos." },
    { time: 10, text: "Inhala profundamente por la nariz." },
    { time: 20, text: "Exhala lentamente por la boca, liberando toda la tensión." },
    { time: 35, text: "Siente cómo todo tu cuerpo se relaja." },
    { time: 50, text: "Mantén tu atención en tu respiración." },
    { time: 70, text: "Observa la paz que hay en tu interior." },
    { time: 90, text: "Comienza a prepararte para finalizar." },
    { time: 110, text: "Cuando estés listo, abre lentamente tus ojos." }
  ];

  useEffect(() => {
    // Inicializar audio de fondo (olas)
    const audio = new Audio('/sounds/waves.mp3');
    audio.loop = true;
    audio.volume = 0.1; // Volumen muy bajo (10%)
    backgroundAudioRef.current = audio;

    if (isActive && !isPaused) {
      audio.play().catch(console.error);
    }

    return () => {
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.pause();
        backgroundAudioRef.current = null;
      }
    };
  }, [isActive]);

  const speakText = async (text: string) => {
    if (isPaused || !isActive) return;
    
    try {
      console.log('Iniciando instrucción:', text);
      let audioBuffer: ArrayBuffer;

      if (audioBuffersRef.current[text]) {
        audioBuffer = audioBuffersRef.current[text];
      } else {
        audioBuffer = await generateSpeech(text);
        audioBuffersRef.current[text] = audioBuffer;
      }

      if (!isPaused && isActive) {
        isPlayingRef.current = true;
        // Bajar aún más el volumen del fondo durante la voz
        if (backgroundAudioRef.current) {
          backgroundAudioRef.current.volume = 0.05; // 5% durante la voz
        }
        await playAudioBuffer(audioBuffer);
        // Restaurar volumen del fondo
        if (backgroundAudioRef.current && !isPaused) {
          backgroundAudioRef.current.volume = 0.1; // Volver al 10%
        }
        isPlayingRef.current = false;
      }
    } catch (error) {
      console.error('Error en speakText:', error);
    }
  };

  const startMeditation = async () => {
    console.log('Iniciando meditación');
    meditationScript.forEach(instruction => {
      const timeout = setTimeout(() => {
        if (isActive && !isPaused) {
          speakText(instruction.text);
        }
      }, instruction.time * 1000);
      
      instructionsTimeoutsRef.current.push(timeout);
    });
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
    if (!isPaused) {
      // Pausar todo
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.pause();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      instructionsTimeoutsRef.current.forEach(clearTimeout);
    } else {
      // Reanudar todo
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.play();
      }
      startMeditation();
    }
  };

  useEffect(() => {
    if (isActive && !isPaused) {
      startMeditation();
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      instructionsTimeoutsRef.current.forEach(clearTimeout);
    };
  }, [isActive, isPaused]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isActive) return null;

  return (
    <div className="text-center space-y-6">
      <button
        onClick={onStop}
        className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
      >
        <X className="w-6 h-6 text-gray-600" />
      </button>

      <div className="relative w-40 h-40 mx-auto mt-8">
        <div className="absolute inset-0 rounded-full border-4 border-primary flex items-center justify-center">
          <span className="text-3xl font-bold text-primary">{formatTime(timeLeft)}</span>
        </div>
        <button
          onClick={togglePause}
          className="absolute bottom-0 right-0 p-3 bg-primary text-white rounded-full hover:bg-primary/90 transition-colors"
        >
          {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
        </button>
      </div>

      <p className="text-gray-600 italic">
        "Respira profundamente y encuentra tu paz interior"
      </p>
    </div>
  );
};

export default GuidedMeditation;
