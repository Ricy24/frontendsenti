import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Volume2, MicOff, TimerIcon, AlertCircle } from 'lucide-react';
import { sendAssistantAudio } from '../services/api'; // Asegúrate que la ruta sea correcta

// Helper para formatear tiempo MM:SS
const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const VoiceAssistantEnhanced: React.FC = () => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [volume, setVolume] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);

  // --- Referencias ---
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recorderMimeTypeRef = useRef<string>('');
  const startTimeRef = useRef<number>(0);

  // --- Limpieza Específica de Visualización/Timer ---
  const cleanupVisualizationAndTimer = useCallback(() => {
    if (animationFrameRef.current) { cancelAnimationFrame(animationFrameRef.current); animationFrameRef.current = null; }
    if (timerIntervalRef.current) { clearInterval(timerIntervalRef.current); timerIntervalRef.current = null; }
    if (sourceRef.current) { try { sourceRef.current.disconnect(); } catch(e){} sourceRef.current = null; }
    if (analyserRef.current) { try { analyserRef.current.disconnect(); } catch(e){} analyserRef.current = null; }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(e => console.error("Error closing AudioContext:", e));
      audioContextRef.current = null;
    }
    setVolume(0); setElapsedTime(0);
  }, []);

  // --- Detener y Limpiar MediaStream y MediaRecorder ---
  const stopAndCleanupMedia = () => {
      if (mediaRecorderRef.current) {
          const recorder = mediaRecorderRef.current;
          if (recorder.state === 'recording' || recorder.state === 'paused') {
              try { recorder.stop(); } catch (e) { console.error("stopAndCleanupMedia: Error stopping recorder:", e); }
          }
          recorder.onstop = null; recorder.onerror = null; recorder.ondataavailable = null;
          mediaRecorderRef.current = null;
      }
      if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
      }
      audioChunksRef.current = [];
      setIsRecording(false);
  };

  // --- Limpieza Completa (Forzada) ---
  const forceCleanup = useCallback(() => {
    console.warn("forceCleanup: Running full cleanup.");
    cleanupVisualizationAndTimer();
    stopAndCleanupMedia();
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.removeAttribute('src');
      audioPlayerRef.current.load();
    }
    if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
    setIsProcessing(false); setIsAssistantSpeaking(false); setError(null); setIsMuted(false);
  }, [audioUrl, cleanupVisualizationAndTimer]);

  // --- Limpieza al desmontar componente ---
   useEffect(() => {
      const handleBeforeUnload = () => { forceCleanup(); };
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => {
          console.log("Component unmounting, running minimal cleanup...");
          stopAndCleanupMedia();
          if (audioUrl) { URL.revokeObjectURL(audioUrl); }
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
          window.removeEventListener('beforeunload', handleBeforeUnload);
      };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl]); // Dependencia añadida

  // --- Manejo de Errores de getUserMedia ---
  const handleGetUserMediaError = useCallback((err: unknown) => {
      console.error('Error en getUserMedia:', err);
      let specificError = 'Error desconocido al acceder al micrófono.';
      if (err instanceof DOMException) {
          switch (err.name) {
            case 'NotAllowedError': case 'PermissionDeniedError':
                specificError = 'Permiso denegado. Habilita el micrófono.'; break;
            case 'NotFoundError': case 'DevicesNotFoundError':
                specificError = 'No se encontró micrófono.'; break;
            case 'NotReadableError': case 'TrackStartError':
                specificError = 'No se pudo leer el micrófono (¿en uso?).'; break;
            case 'SecurityError':
                 specificError = 'Acceso al micrófono bloqueado (¿HTTPS?).'; break;
            case 'AbortError':
                 specificError = 'Solicitud de micrófono abortada.'; break;
            default: specificError = `Error micrófono: ${err.name}`;
          }
      } else if (err instanceof Error) { specificError = `Error: ${err.message}`; }
      setError(specificError);
      forceCleanup();
  }, [forceCleanup]);

  // --- Visualización de Audio ---
  const visualizeAudio = useCallback(() => {
    if (!analyserRef.current || !dataArrayRef.current || animationFrameRef.current === null) { return; };
    try {
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        let sum = 0;
        for (let i = 0; i < dataArrayRef.current.length; i++) { sum += dataArrayRef.current[i]; }
        const average = sum / dataArrayRef.current.length;
        const normalizedVolume = Math.min(1, Math.max(0, average / 128));
        setVolume(normalizedVolume);
        if (isRecording) { // Volver a verificar
             animationFrameRef.current = requestAnimationFrame(visualizeAudio);
        } else {
             animationFrameRef.current = null; setVolume(0);
        }
    } catch (error) { console.error("Error en visualizeAudio:", error); animationFrameRef.current = null; setVolume(0); }
  }, [isRecording]);

  // --- Iniciar Grabación ---
  const startRecording = async (): Promise<void> => {
      console.log("Attempting to start recording...");
      if (isAssistantSpeaking && audioPlayerRef.current) {
        console.log("Interrupting assistant playback...");
        audioPlayerRef.current.pause();
        audioPlayerRef.current.removeAttribute('src');
        audioPlayerRef.current.load();
        setIsAssistantSpeaking(false);
        if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
      }
      setError(null);
      if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
      cleanupVisualizationAndTimer();
      if (isRecording || isProcessing) { console.warn("Start called while already recording/processing."); return; }

      try {
          if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
              audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
              if (audioContextRef.current.state === 'suspended') { await audioContextRef.current.resume(); }
          }
          analyserRef.current = audioContextRef.current.createAnalyser();
          analyserRef.current.fftSize = 256;
          const bufferLength = analyserRef.current.frequencyBinCount;
          dataArrayRef.current = new Uint8Array(bufferLength);

          console.log('Solicitando micrófono...');
          const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
          streamRef.current = stream;
          console.log('Micrófono obtenido.');

          sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
          sourceRef.current.connect(analyserRef.current);
          console.log("Web Audio API configurada.");

          const mimeTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
          recorderMimeTypeRef.current = mimeTypes.find(type => MediaRecorder.isTypeSupported(type)) || '';
          const recorderOptions = recorderMimeTypeRef.current ? { mimeType: recorderMimeTypeRef.current } : {};
          if (mediaRecorderRef.current) { console.warn("Forzando limpieza previa de recorder ref"); stopAndCleanupMedia(); }
          const recorder = new MediaRecorder(stream, recorderOptions);
          mediaRecorderRef.current = recorder;
          audioChunksRef.current = [];

          recorder.ondataavailable = (event: BlobEvent) => { if (event.data.size > 0) { audioChunksRef.current.push(event.data); } };

          // --- ONSTOP HANDLER ---
          recorder.onstop = async () => {
              const stopTime = performance.now();
              const duration = startTimeRef.current ? stopTime - startTimeRef.current : 0;
              const finalChunks = [...audioChunksRef.current];
              console.log(`(onstop) Fired at ${duration.toFixed(0)}ms. Copied chunks: ${finalChunks.length}`);

              cleanupVisualizationAndTimer();
              audioChunksRef.current = [];
              if (streamRef.current) { streamRef.current.getTracks().forEach(track => track.stop()); streamRef.current = null; console.log("(onstop) Stream tracks stopped.");}

              if (finalChunks.length === 0 || isMuted) { /* ... manejo error chunks/mute ... */ mediaRecorderRef.current = null; return; }
              const audioBlob = new Blob(finalChunks, { type: recorderMimeTypeRef.current || 'audio/webm' });
              console.log(`(onstop) Blob creado: ${audioBlob.size} bytes.`);
              if (audioBlob.size < 500) { /* ... manejo error blob pequeño ... */ mediaRecorderRef.current = null; return; }

              // --- Envío al Backend ---
              let playPromise: Promise<void> | null = null;
              try {
                  setIsProcessing(true);
                  console.log('****** (onstop) INTENTANDO ENVIAR AUDIO... ******');
                  const responseBlob = await sendAssistantAudio(audioBlob, 'anonymous_user', null);
                  console.log('(onstop) Respuesta recibida OK.');
                  const url = URL.createObjectURL(responseBlob);
                  setAudioUrl(url);

                  if (audioPlayerRef.current) {
                      audioPlayerRef.current.src = url;
                      audioPlayerRef.current.load();
                      console.log("Intentando reproducir...");
                      playPromise = audioPlayerRef.current.play();
                      setIsAssistantSpeaking(true);
                      await playPromise;
                      console.log("Reproducción iniciada con éxito.");
                  } else { throw new Error("Audio player ref not found"); }
              } catch (err) {
                  console.error('****** (onstop) ERROR EN ENVÍO/PROCESO/PLAY: ******', err);
                  if ((err as Error).name === 'AbortError') { console.warn("Reproducción abortada."); }
                  else { setError(err instanceof Error ? `Error: ${err.message}` : 'Error desconocido.'); }
                  if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
                  setIsAssistantSpeaking(false);
              } finally {
                  console.log('(onstop) Finally block.');
                  setIsProcessing(false);
                  if (mediaRecorderRef.current) { mediaRecorderRef.current = null; console.log('(onstop) MediaRecorder ref limpiada.'); }
              }
          }; // --- Fin de onstop ---

          recorder.onerror = (event) => {
            console.error("!!!!!!!!!!!!!!!! MediaRecorder Error !!!!!!!!!!!!!!!!");
             // @ts-ignore
             const errorDetail = event.error as DOMException | Error | undefined;
             console.error("Error event:", errorDetail);
             setError(`Error crítico grabación: ${ errorDetail?.name || 'desconocido'}`);
             forceCleanup(); // Limpieza completa en error
          };

          // --- Iniciar Grabación y Efectos ---
          const timeSliceMs = 250;
          recorder.start(timeSliceMs);
          startTimeRef.current = performance.now();
          console.log(`(startRecording) Grabación iniciada. Estado: ${recorder.state}.`);
          setIsRecording(true);
          animationFrameRef.current = 0;
          visualizeAudio();
          setElapsedTime(0);
          if(timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = setInterval(() => { setElapsedTime(prev => prev + 1); }, 1000);

      } catch (err) {
          handleGetUserMediaError(err);
      }
  };

  // --- Detener Grabación (Manual) ---
  const stopRecording = (): void => {
     console.log(`(stopRecording) Stop button clicked.`);
     if (isRecording && mediaRecorderRef.current) {
         try {
             console.log('(stopRecording) Llamando a MediaRecorder.stop()...');
             mediaRecorderRef.current.stop();
         } catch (e) { console.error('(stopRecording) Error stop():', e); forceCleanup(); setError('Error al detener.'); }
     } else { console.warn(`(stopRecording) Clicked, but isRecording=${isRecording} or recorder ref missing.`); }
     setIsRecording(false);
  };

  // --- Manejar fin/error de reproducción ---
  const handleAssistantAudioEnd = () => {
      console.log("Assistant finished speaking.");
      setIsAssistantSpeaking(false);
      if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
  };
  const handleAssistantAudioError = (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
      const wasTryingToPlay = !!audioUrl;
      console.error("Error en el reproductor de audio detectado:", e);
      const error = (e.target as HTMLAudioElement).error;
      if (wasTryingToPlay) { setError(`Error al reproducir respuesta (Code: ${error?.code})`); }
      else { console.warn("Error del reproductor sin URL activa. Ignorando."); }
      setIsAssistantSpeaking(false);
      if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
      if (audioPlayerRef.current) { audioPlayerRef.current.removeAttribute('src'); audioPlayerRef.current.load(); }
  };
  // --- Alternar Mute ---
  const toggleMute = () => {
    if (!isRecording) return;
    const newState = !isMuted;
    setIsMuted(newState);
    if (streamRef.current) {
        streamRef.current.getAudioTracks().forEach(track => { track.enabled = !newState; });
        console.log(`Microphone track enabled: ${!newState}`);
    }
  };
  // --- Determinar estado visual ---
  const getCircleState = () => {
    if (isProcessing) return 'processing';
    if (isAssistantSpeaking) return 'speaking';
    if (isRecording) return 'recording';
    return 'idle';
  };
  const circleState = getCircleState();

  // --- Renderizado ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 p-4 flex flex-col justify-center items-center font-sans relative overflow-hidden">

        {/* Círculo Principal Interactivo */}
        <motion.div
            className={`
                w-48 h-48 sm:w-64 sm:h-64 rounded-full cursor-pointer shadow-xl transition-all duration-300 ease-in-out
                flex justify-center items-center relative overflow-hidden border-4 border-white/50
                ${circleState === 'recording' ? 'bg-gradient-radial from-red-400 via-pink-500 to-purple-600' : ''}
                ${circleState === 'speaking' ? 'bg-gradient-radial from-green-400 via-teal-500 to-blue-600 animate-pulse-slow' : ''}
                ${circleState === 'processing' ? 'bg-gradient-radial from-yellow-400 via-orange-500 to-red-600 animate-spin-slow' : ''}
                ${circleState === 'idle' ? 'bg-gradient-radial from-blue-400 via-indigo-500 to-purple-600 hover:scale-105' : ''}
            `}
            onClick={isRecording ? stopRecording : startRecording}
            title={isRecording ? "Detener grabación" : isAssistantSpeaking ? "Interrumpir y grabar" : "Iniciar grabación"}
            animate={{ scale: isRecording ? 1 + volume * 0.2 : 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
            {/* Efecto visual interno al grabar */}
            {isRecording && (
                <motion.div
                    className="absolute inset-0 rounded-full bg-white opacity-20"
                    animate={{ scale: 1 + volume * 0.5, opacity: 0.1 + volume * 0.3 }}
                    transition={{ type: "spring", stiffness: 400, damping: 40 }}
                />
            )}
             {/* Icono de Mute superpuesto - CORREGIDO */}
             {isRecording && isMuted && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }} // Props de animación completas
                    animate={{ opacity: 1, scale: 1 }} // Props de animación completas
                    transition={{ duration: 0.2 }} // Props de animación completas
                    className="absolute z-10 text-white/80" // Clases Tailwind completas
                 >
                    <MicOff size={48} />
                </motion.div>
             )}
        </motion.div>

        {/* Controles y Estado */}
        <div className="mt-8 flex flex-col items-center space-y-4 w-full max-w-xs text-center">
            {/* Mensaje de Error */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-100 border border-red-300 text-red-800 rounded text-sm flex items-center shadow"
                >
                    <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                    <span>{error}</span>
                </motion.div>
            )}

             {/* Estado Actual */}
             <div className="text-gray-600 h-6 text-sm font-medium"> {/* Altura fija */}
                {isProcessing && "Procesando..."}
                {isAssistantSpeaking && "Escuchando respuesta..."}
                {isRecording && !isMuted && "Habla ahora..."}
                {isRecording && isMuted && "Micrófono silenciado"}
                {!isRecording && !isProcessing && !isAssistantSpeaking && !error && "Toca el círculo para hablar"}
             </div>

            {/* Botones adicionales y Timer */}
            {isRecording && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center space-x-4 p-2 bg-white/60 backdrop-blur-sm rounded-full shadow-inner"
                >
                    {/* Timer */}
                    <div className="flex items-center px-3 text-sm font-mono text-gray-700" title="Tiempo de grabación">
                        <TimerIcon className="w-4 h-4 mr-1.5"/>
                        <span>{formatTime(elapsedTime)}</span>
                    </div>
                    {/* Botón Mute */}
                    <button
                        onClick={toggleMute}
                        title={isMuted ? "Reactivar micrófono" : "Silenciar micrófono"}
                        className={`p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                            isMuted ? 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-400' : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-indigo-400'
                        }`}
                    >
                        {isMuted ? <MicOff size={18}/> : <Volume2 size={18}/>}
                    </button>
                </motion.div>
            )}
        </div>

        {/* Reproductor de Audio Oculto */}
        <audio
            ref={audioPlayerRef}
            className="hidden"
            onEnded={handleAssistantAudioEnd}
            onError={handleAssistantAudioError}
        />
    </div>
  );
};

export default VoiceAssistantEnhanced;