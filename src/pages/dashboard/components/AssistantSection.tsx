// Asegúrate de que la ruta a tu archivo de página/componente sea correcta
// Por ejemplo: src/components/dashboard/AssistantSection.tsx

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Volume2, MicOff, TimerIcon, AlertCircle } from 'lucide-react';
import { sendAssistantAudio } from '../../../services/api'; // Ruta del servicio API
import { useUser } from '../../../context/UserContext'; // Contexto de Usuario
import { useAuthentication } from '../../../context/AuthenticationContext'; // Contexto de Autenticación

// Helper para formatear tiempo MM:SS (igual que en VoiceAssistantEnhanced)
const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

// Renombrado a AssistantSection y exportado
export const AssistantSection: React.FC = () => {
  // --- Estados (tomados de VoiceAssistantEnhanced) ---
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [volume, setVolume] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);

  // --- Hooks de Contexto (tomados de AssistantSection original) ---
  const { userData } = useUser();
  const { token } = useAuthentication();
  const userId = userData?.uid || 'anonymous_user'; // Usar 'anonymous_user' o similar como fallback

  // --- Referencias (tomadas de VoiceAssistantEnhanced) ---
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

  // --- Lógica de Limpieza (tomada de VoiceAssistantEnhanced) ---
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

  const stopAndCleanupMedia = useCallback(() => { // useCallback añadido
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
      // No resetear isRecording aquí directamente, onstop se encarga
      // setIsRecording(false); // <- Removido de aquí
  }, []); // Dependencias vacías si no usa variables externas que cambien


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
    // Resetear todos los estados relevantes
    setIsRecording(false);
    setIsProcessing(false);
    setIsAssistantSpeaking(false);
    setError(null);
    setIsMuted(false);
  }, [audioUrl, cleanupVisualizationAndTimer, stopAndCleanupMedia]); // Dependencias añadidas

  // --- Limpieza al desmontar componente ---
   useEffect(() => {
      const handleBeforeUnload = () => { forceCleanup(); };
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => {
          console.log("AssistantSection unmounting, running minimal cleanup...");
          stopAndCleanupMedia(); // Usa la versión useCallback
          if (audioUrl) { URL.revokeObjectURL(audioUrl); }
          // Limpieza adicional de timers/animaciones si aplica
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
          window.removeEventListener('beforeunload', handleBeforeUnload);
          // Asegurar cierre de AudioContext al desmontar si sigue abierto
          if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
             audioContextRef.current.close().catch(e => console.error("Error closing AudioContext on unmount:", e));
             audioContextRef.current = null;
          }
      };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl, forceCleanup, stopAndCleanupMedia]); // Incluye forceCleanup y stopAndCleanupMedia

  // --- Manejo de Errores de getUserMedia ---
  const handleGetUserMediaError = useCallback((err: unknown) => {
      console.error('Error en getUserMedia:', err);
      let specificError = 'Error desconocido al acceder al micrófono.';
      if (err instanceof DOMException) {
          switch (err.name) {
            case 'NotAllowedError': case 'PermissionDeniedError':
                specificError = 'Permiso denegado. Habilita el micrófono en los ajustes de tu navegador.'; break;
            case 'NotFoundError': case 'DevicesNotFoundError':
                specificError = 'No se encontró ningún dispositivo de micrófono.'; break;
            case 'NotReadableError': case 'TrackStartError':
                specificError = 'No se pudo leer desde el micrófono. ¿Está siendo usado por otra aplicación?'; break;
            case 'SecurityError':
                 specificError = 'Acceso al micrófono bloqueado por seguridad (¿estás en HTTPS?).'; break;
            case 'AbortError':
                 specificError = 'La solicitud de acceso al micrófono fue abortada.'; break;
            default: specificError = `Error de micrófono: ${err.name}`;
          }
      } else if (err instanceof Error) { specificError = `Error: ${err.message}`; }
      setError(specificError);
      forceCleanup(); // Llama a la limpieza completa en caso de error grave de permisos/dispositivo
  }, [forceCleanup]); // Dependencia añadida


  // --- Visualización de Audio ---
  const visualizeAudio = useCallback(() => {
    if (!analyserRef.current || !dataArrayRef.current || animationFrameRef.current === null || !isRecording) { // Verificación añadida !isRecording
        if (animationFrameRef.current !== null) { // Solo cancelar si existe
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        setVolume(0); // Asegurar que el volumen vuelve a 0
        return;
    };
    try {
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        let sum = 0;
        for (let i = 0; i < dataArrayRef.current.length; i++) { sum += dataArrayRef.current[i]; }
        const average = sum / dataArrayRef.current.length;
        // Ajustar la normalización para ser más sensible a volúmenes bajos y evitar saltos grandes
        const normalizedVolume = Math.min(1, Math.max(0, Math.log10(average + 1) / Math.log10(128 + 1))); // Escala logarítmica
        setVolume(normalizedVolume);
        // Volver a solicitar frame solo si seguimos grabando
        if (isRecording) {
             animationFrameRef.current = requestAnimationFrame(visualizeAudio);
        } else {
             animationFrameRef.current = null; // Asegurar que se limpia
             setVolume(0);
        }
    } catch (error) {
        console.error("Error en visualizeAudio:", error);
        if (animationFrameRef.current !== null) { cancelAnimationFrame(animationFrameRef.current); } // Asegurar cancelación en error
        animationFrameRef.current = null;
        setVolume(0);
    }
  }, [isRecording]); // Dependencia añadida


  // --- Iniciar Grabación (Adaptado de VoiceAssistantEnhanced) ---
  const startRecording = useCallback(async (): Promise<void> => { // useCallback añadido
      console.log("Attempting to start recording...");

      // Interrumpir al asistente si está hablando
      if (isAssistantSpeaking && audioPlayerRef.current) {
        console.log("Interrupting assistant playback...");
        audioPlayerRef.current.pause();
        audioPlayerRef.current.removeAttribute('src');
        audioPlayerRef.current.load();
        setIsAssistantSpeaking(false);
        if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
      }

      // Resetear estados relevantes antes de iniciar
      setError(null);
      if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
      cleanupVisualizationAndTimer(); // Limpia visualización y timer

      // Evitar iniciar si ya está en proceso
      if (isRecording || isProcessing) {
           console.warn("Start called while already recording/processing.");
           return;
      }

      try {
          // Inicializar AudioContext si no existe o está cerrado
          if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
              audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
              // Intentar resumir si está suspendido (interacción del usuario)
              if (audioContextRef.current.state === 'suspended') {
                  await audioContextRef.current.resume();
              }
          }

          // Configurar Analyser para visualización
          analyserRef.current = audioContextRef.current.createAnalyser();
          analyserRef.current.fftSize = 256; // Tamaño más pequeño para rendimiento
          const bufferLength = analyserRef.current.frequencyBinCount;
          dataArrayRef.current = new Uint8Array(bufferLength);

          console.log('Solicitando micrófono...');
          // Pedir stream con configuraciones recomendadas
          const stream = await navigator.mediaDevices.getUserMedia({
             audio: {
                 echoCancellation: true,
                 noiseSuppression: true,
                 autoGainControl: true // Puede ayudar en algunos entornos
             }
          });
          streamRef.current = stream; // Guardar referencia al stream
          console.log('Micrófono obtenido.');

          // Conectar stream al Analyser (y potencialmente a otros nodos si fuera necesario)
          sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
          sourceRef.current.connect(analyserRef.current);
          // Nota: No conectamos al destination (altavoces) para evitar feedback
          console.log("Web Audio API configurada para visualización.");

          // Encontrar MimeType soportado
          const mimeTypes = [
              'audio/webm;codecs=opus', // Preferido por eficiencia y calidad
              'audio/ogg;codecs=opus',
              'audio/webm',
              'audio/mp4', // Soportado en Safari/iOS
              'audio/wav' // Como último recurso, menos eficiente
          ];
          recorderMimeTypeRef.current = mimeTypes.find(type => MediaRecorder.isTypeSupported(type)) || '';
          if (!recorderMimeTypeRef.current) {
              console.error("No supported mimeType found for MediaRecorder");
              setError("Tu navegador no soporta formatos de grabación de audio necesarios.");
              throw new Error("No supported mimeType"); // Lanzar error para que sea capturado abajo
          }
          console.log(`Using mimeType: ${recorderMimeTypeRef.current}`);
          const recorderOptions = { mimeType: recorderMimeTypeRef.current };

          // Limpiar instancia previa si existiera (poco probable pero seguro)
          if (mediaRecorderRef.current) {
              console.warn("Forzando limpieza previa de recorder ref");
              stopAndCleanupMedia();
          }

          // Crear MediaRecorder
          const recorder = new MediaRecorder(stream, recorderOptions);
          mediaRecorderRef.current = recorder;
          audioChunksRef.current = []; // Limpiar chunks previos

          // --- Handlers del MediaRecorder ---
          recorder.ondataavailable = (event: BlobEvent) => {
              if (event.data.size > 0) {
                  audioChunksRef.current.push(event.data);
              }
          };

          // --- ONSTOP HANDLER ---
          recorder.onstop = async () => {
              const stopTime = performance.now();
              const duration = startTimeRef.current ? stopTime - startTimeRef.current : 0;
              // Copiar chunks inmediatamente para evitar problemas de concurrencia si onstop tarda
              const finalChunks = [...audioChunksRef.current];
              console.log(`(onstop) Fired. Duration: ${duration.toFixed(0)}ms. Copied chunks: ${finalChunks.length}`);

              // Limpiar recursos de grabación y visualización AHORA
              cleanupVisualizationAndTimer();
              // Detener tracks del stream AHORA para liberar micrófono
              if (streamRef.current) {
                  streamRef.current.getTracks().forEach(track => track.stop());
                  streamRef.current = null;
                  console.log("(onstop) Stream tracks stopped.");
              }
              // Limpiar chunks de la referencia principal
               audioChunksRef.current = [];

              // Si no hay chunks o estaba muteado, no enviar
              if (finalChunks.length === 0) {
                  console.warn("(onstop) No audio chunks recorded.");
                  setError("No se grabó audio.");
                  setIsRecording(false); // Asegurar que el estado de grabación se apaga
                  setIsProcessing(false); // No estamos procesando nada
                  mediaRecorderRef.current = null; // Limpiar ref
                  return;
              }
               if (isMuted) { // Comprobar estado de Mute aquí
                  console.warn("(onstop) Recording stopped while muted. Discarding audio.");
                  setError("Grabación detenida mientras estaba silenciado.");
                  setIsRecording(false);
                  setIsProcessing(false);
                  mediaRecorderRef.current = null;
                  return;
               }

              // Crear Blob
              const audioBlob = new Blob(finalChunks, { type: recorderMimeTypeRef.current });
              console.log(`(onstop) Blob creado: ${audioBlob.size} bytes, type: ${audioBlob.type}`);

              // Validar tamaño mínimo (ej. 500 bytes para evitar enviar silencio o clics)
              if (audioBlob.size < 500) {
                  console.warn(`(onstop) Blob size too small (${audioBlob.size} bytes). Discarding.`);
                  setError("Grabación demasiado corta o silenciosa.");
                  setIsRecording(false);
                  setIsProcessing(false);
                  mediaRecorderRef.current = null;
                  return;
              }

              // --- Envío al Backend ---
              let playPromise: Promise<void> | null = null;
              try {
                  setIsProcessing(true); // Cambiar a estado de procesamiento ANTES de enviar
                  setIsRecording(false); // Ya no estamos grabando
                  console.log(`****** (onstop) ENVIANDO AUDIO (User: ${userId}, Token: ${token ? 'Presente' : 'Ausente'})... ******`);

                  // *** LLAMADA A LA API ***
                  const responseBlob = await sendAssistantAudio(audioBlob, userId, token); // Usar userId y token del contexto
                  console.log('(onstop) Respuesta de audio recibida OK.');

                  // Crear URL para la respuesta y prepararse para reproducir
                  const url = URL.createObjectURL(responseBlob);
                  setAudioUrl(url); // Guardar URL para limpieza posterior

                  if (audioPlayerRef.current) {
                      audioPlayerRef.current.src = url;
                      audioPlayerRef.current.load(); // Cargar el nuevo audio
                      console.log("(onstop) Intentando reproducir respuesta...");
                      // Reproducir y cambiar estado a "hablando"
                      setIsAssistantSpeaking(true);
                      playPromise = audioPlayerRef.current.play();
                      await playPromise; // Esperar a que la reproducción comience (o falle)
                      console.log("(onstop) Reproducción de respuesta iniciada con éxito.");
                  } else {
                      // Esto no debería pasar si el ref está bien configurado
                      throw new Error("Audio player ref no se encontró al intentar reproducir");
                  }
              } catch (err) {
                  console.error('****** (onstop) ERROR EN ENVÍO / PROCESO / REPRODUCCIÓN: ******', err);
                  // Manejar errores específicos si es necesario (ej. AbortError)
                  if ((err as Error).name === 'AbortError') {
                      console.warn("Reproducción abortada por el navegador.");
                      // No necesariamente un error que mostrar al usuario, puede ser normal
                  } else if (err instanceof Error && err.message.includes('network error')) { // Ejemplo de manejo específico
                      setError('Error de red. No se pudo comunicar con el servidor.');
                  }
                  else {
                      // Error genérico
                      setError(err instanceof Error ? `Error procesando: ${err.message}` : 'Error desconocido durante el procesamiento.');
                  }
                  // Limpiar URL si se creó pero falló la reproducción
                  if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
                  setIsAssistantSpeaking(false); // No está hablando si hubo error
              } finally {
                  console.log('(onstop) Finally block ejecutado.');
                  // Independientemente del éxito o fracaso, ya no estamos procesando
                  setIsProcessing(false);
                  // Limpiar la referencia al MediaRecorder aquí al final del ciclo onstop
                  if (mediaRecorderRef.current) {
                     mediaRecorderRef.current = null;
                     console.log('(onstop) MediaRecorder ref limpiada.');
                  }
              }
          }; // --- Fin de onstop ---

          // --- ONERROR HANDLER ---
          recorder.onerror = (event) => {
            console.error("!!!!!!!!!!!!!!!! MediaRecorder Error Event !!!!!!!!!!!!!!!!");
             // El objeto de evento podría tener más detalles dependiendo del navegador
             // @ts-ignore - Accediendo a una propiedad no estándar pero común
             const errorDetail = (event as any).error as DOMException | Error | undefined;
             console.error("Error details:", errorDetail);
             let errorMessage = "Error crítico durante la grabación.";
             if (errorDetail instanceof DOMException) {
                 errorMessage += ` (DOMException: ${errorDetail.name} - ${errorDetail.message})`;
             } else if (errorDetail instanceof Error) {
                 errorMessage += ` (Error: ${errorDetail.message})`;
             }
             setError(errorMessage);
             forceCleanup(); // Limpieza completa en error crítico de grabación
          };

          // --- Iniciar Grabación y Efectos ---
          const timeSliceMs = 250; // Frecuencia para ondataavailable (buen balance)
          recorder.start(timeSliceMs);
          startTimeRef.current = performance.now(); // Guardar tiempo de inicio
          console.log(`(startRecording) Grabación iniciada. Estado: ${recorder.state}. MimeType: ${recorder.mimeType}`);

          // Actualizar estado y comenzar efectos visuales/timer
          setIsRecording(true);
          setIsProcessing(false); // Asegurar que no esté en procesamiento
          setIsAssistantSpeaking(false); // Asegurar que no esté hablando
          animationFrameRef.current = 0; // Resetear ref de animación (visualizeAudio lo iniciará)
          visualizeAudio(); // Iniciar visualización
          setElapsedTime(0); // Resetear timer
          if(timerIntervalRef.current) clearInterval(timerIntervalRef.current); // Limpiar timer previo si existe
          timerIntervalRef.current = setInterval(() => {
              setElapsedTime(prev => prev + 1);
          }, 1000);

      } catch (err) {
          console.error("Error al intentar iniciar la grabación:", err);
          // Si el error fue lanzado por nosotros (ej. mimeType) o por getUserMedia
          if (!(err instanceof Error && err.message === "No supported mimeType")) {
             handleGetUserMediaError(err); // Manejar errores de getUserMedia u otros inesperados
          }
          // Asegurar que los estados vuelvan a 'idle' si falla el inicio
          setIsRecording(false);
          setIsProcessing(false);
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAssistantSpeaking, audioUrl, isRecording, isProcessing, cleanupVisualizationAndTimer, stopAndCleanupMedia, userId, token, isMuted, handleGetUserMediaError, forceCleanup, visualizeAudio]); // Dependencias actualizadas


  // --- Detener Grabación (Manual - por click en botón) ---
  const stopRecording = useCallback((): void => { // useCallback añadido
     console.log(`(stopRecording) Stop button clicked.`);
     if (isRecording && mediaRecorderRef.current) {
         // Verificar estado antes de llamar a stop()
         if (mediaRecorderRef.current.state === 'recording') {
             try {
                 console.log('(stopRecording) Llamando a MediaRecorder.stop()...');
                 mediaRecorderRef.current.stop(); // Esto disparará el handler onstop
             } catch (e) {
                 // Errores al llamar a stop() son raros pero posibles
                 console.error('(stopRecording) Error llamando a mediaRecorder.stop():', e);
                 setError('Error al intentar detener la grabación.');
                 forceCleanup(); // Limpieza drástica si stop() falla
             }
         } else {
             console.warn(`(stopRecording) Clicked, but recorder state is not 'recording' (state: ${mediaRecorderRef.current.state}). Forzando limpieza.`);
             // Si el estado no es 'recording', algo raro pasó. Forzar limpieza.
              forceCleanup();
         }
     } else {
         console.warn(`(stopRecording) Clicked, but not recording or recorder ref missing (isRecording=${isRecording}, recorderRef=${mediaRecorderRef.current}).`);
         // Si se hace clic en detener pero no se estaba grabando (ej. doble clic rápido),
         // asegurarse de que el estado isRecording sea falso.
         if (!isProcessing && !isAssistantSpeaking) { // Solo si no está en otro estado activo
            setIsRecording(false);
         }
     }
     // Importante: NO cambiar isRecording a false aquí. El handler onstop
     // o forceCleanup se encargarán de gestionar el estado final.
     //setIsRecording(false); // <-- Removido de aquí
  }, [isRecording, forceCleanup]); // Dependencias: isRecording, forceCleanup


  // --- Manejar fin/error de reproducción del asistente ---
  const handleAssistantAudioEnd = useCallback(() => {
      console.log("Assistant finished speaking.");
      setIsAssistantSpeaking(false);
      if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
          setAudioUrl(null);
      }
      // Opcional: Limpiar src del audio player por si acaso
      if (audioPlayerRef.current) {
         audioPlayerRef.current.removeAttribute('src');
         audioPlayerRef.current.load(); // Resetear el player
      }
  }, [audioUrl]); // Dependencia: audioUrl

  const handleAssistantAudioError = useCallback((e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
      const target = e.target as HTMLAudioElement;
      const error = target.error;
      // Solo mostrar error si realmente estábamos intentando reproducir algo
      const wasTryingToPlay = !!audioUrl || !!target.src;

      console.error("Error en el reproductor de audio:", error);

      if (wasTryingToPlay) {
         let errorMsg = 'Error al reproducir la respuesta del asistente.';
         if (error) {
             switch (error.code) {
                 case MediaError.MEDIA_ERR_ABORTED:
                     errorMsg = 'Reproducción abortada.'; // Menos crítico
                     break;
                 case MediaError.MEDIA_ERR_NETWORK:
                     errorMsg = 'Error de red al cargar la respuesta.';
                     break;
                 case MediaError.MEDIA_ERR_DECODE:
                     errorMsg = 'Error al decodificar la respuesta de audio.';
                     break;
                 case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
                     errorMsg = 'Formato de audio de respuesta no soportado.';
                     break;
                 default:
                     errorMsg = `Error desconocido en reproducción (Code: ${error.code})`;
             }
         }
         setError(errorMsg);
      } else {
         console.warn("Error de reproductor de audio detectado, pero no había URL activa. Ignorando.");
      }

      // Limpieza independientemente de si se muestra error
      setIsAssistantSpeaking(false);
      if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
      if (audioPlayerRef.current) {
          audioPlayerRef.current.removeAttribute('src');
          audioPlayerRef.current.load();
      }
  }, [audioUrl]); // Dependencia: audioUrl


  // --- Alternar Mute ---
  const toggleMute = useCallback(() => {
    // Solo permitir mutear si estamos grabando activamente
    if (!isRecording || !streamRef.current) {
        console.warn("Toggle mute called when not recording or stream is missing.");
        return;
    }
    const newState = !isMuted;
    setIsMuted(newState);
    let trackEnabled = false; // Para loggear el estado final
    streamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !newState; // Habilita/deshabilita el track de audio
        trackEnabled = track.enabled;
    });
    console.log(`Microphone track enabled: ${trackEnabled} (Muted: ${newState})`);
    // Si se desmutea, reiniciar la visualización si estaba parada por el mute
    if (!newState && !animationFrameRef.current) {
        visualizeAudio();
    }
  }, [isRecording, isMuted, visualizeAudio]); // Dependencias


  // --- Determinar estado visual (igual que en VoiceAssistantEnhanced) ---
  const getCircleState = useCallback(() => {
    if (isProcessing) return 'processing';
    if (isAssistantSpeaking) return 'speaking';
    if (isRecording) return 'recording';
    return 'idle';
  }, [isProcessing, isAssistantSpeaking, isRecording]); // Dependencias añadidas
  const circleState = getCircleState();

  // --- Renderizado (Basado en VoiceAssistantEnhanced, adaptado para sección) ---
  return (
    // Contenedor principal de la sección. Puedes ajustar padding, background, etc. aquí si es necesario
    // para integrarlo mejor en tu dashboard, pero el contenido interno mantendrá el diseño del asistente.
    // Quitamos min-h-screen y añadimos un padding/margin si es necesario.
    // Mantenemos el fondo degradado original.
    <div className="bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 p-6 rounded-lg shadow-md flex flex-col justify-center items-center font-sans relative overflow-hidden">

        {/* Círculo Principal Interactivo (exactamente como en VoiceAssistantEnhanced) */}
        <motion.div
            className={`
                w-40 h-40 sm:w-48 sm:h-48 rounded-full cursor-pointer shadow-xl transition-all duration-300 ease-in-out
                flex justify-center items-center relative overflow-hidden border-4 border-white/50
                ${circleState === 'recording' ? 'bg-gradient-radial from-red-500 via-pink-600 to-purple-700' : ''}
                ${circleState === 'speaking' ? 'bg-gradient-radial from-green-500 via-teal-600 to-blue-700 animate-pulse-slow' : ''}
                ${circleState === 'processing' ? 'bg-gradient-radial from-yellow-500 via-orange-600 to-red-700 animate-spin-slow' : ''}
                ${circleState === 'idle' ? 'bg-gradient-radial from-blue-500 via-indigo-600 to-purple-700 hover:scale-105' : ''}
            `}
            // onClick decide si iniciar o detener basado en el estado de grabación
            onClick={isRecording ? stopRecording : startRecording}
            title={isRecording ? "Detener grabación" : isAssistantSpeaking ? "Interrumpir y grabar" : "Iniciar grabación"}
            // Animación de escala basada en el volumen
            animate={{ scale: isRecording && !isMuted ? 1 + volume * 0.25 : 1 }} // Aumenté un poco el factor de escala y agregué !isMuted
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
            {/* Efecto visual interno al grabar (solo si no está muteado) */}
            {isRecording && !isMuted && (
                <motion.div
                    className="absolute inset-0 rounded-full bg-white opacity-20"
                    // Animar escala y opacidad basadas en el volumen
                    animate={{ scale: 1 + volume * 0.6, opacity: 0.1 + volume * 0.4 }} // Ajusté valores para más visibilidad
                    transition={{ type: "spring", stiffness: 400, damping: 40 }}
                />
            )}
             {/* Icono de Mute superpuesto si está grabando y muteado */}
             {isRecording && isMuted && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-10 text-white/80"
                 >
                    <MicOff size={40} sm:size={48} /> {/* Tamaño ajustado */}
                </motion.div>
             )}
             {/* Icono central cuando no está muteado o no está grabando */}
             {(!isRecording || !isMuted) && (
                 <div className="absolute z-5 text-white/70">
                    {/* Podrías poner un icono de Micrófono aquí si lo deseas para el estado idle */}
                    {/* Ejemplo: <Mic size={40} /> */}
                 </div>
             )}
        </motion.div>

        {/* Controles y Estado (exactamente como en VoiceAssistantEnhanced) */}
        <div className="mt-6 flex flex-col items-center space-y-3 w-full max-w-xs text-center"> {/* Ajuste de margen y espacio */}
            {/* Mensaje de Error */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="p-3 w-full bg-red-100 border border-red-300 text-red-800 rounded text-sm flex items-center shadow-md"
                >
                    <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                    <span className="flex-1 text-left">{error}</span> {/* Alineado a la izquierda */}
                </motion.div>
            )}

             {/* Estado Actual */}
             <div className="text-gray-600 h-6 text-sm font-medium flex items-center justify-center"> {/* Contenedor flex para centrar */}
                {isProcessing && "Procesando tu solicitud..."}
                {isAssistantSpeaking && "Escuchando respuesta..."}
                {isRecording && !isMuted && "Habla ahora..."}
                {isRecording && isMuted && "Micrófono silenciado"}
                {!isRecording && !isProcessing && !isAssistantSpeaking && !error && "Toca el círculo para hablar"}
             </div>

            {/* Botones adicionales y Timer (solo visible durante la grabación) */}
            {isRecording && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.3 }} // Pequeño delay para suavizar aparición
                    className="flex items-center space-x-4 p-2 bg-white/60 backdrop-blur-sm rounded-full shadow-inner"
                >
                    {/* Timer */}
                    <div className="flex items-center px-3 text-sm font-mono text-gray-700" title="Tiempo de grabación">
                        <TimerIcon className="w-4 h-4 mr-1.5 text-gray-600"/>
                        <span>{formatTime(elapsedTime)}</span>
                    </div>
                    {/* Botón Mute */}
                    <button
                        onClick={toggleMute}
                        title={isMuted ? "Reactivar micrófono" : "Silenciar micrófono"}
                        className={`p-2 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                            isMuted
                                ? 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-400 scale-105 shadow-md' // Más énfasis en mute
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-indigo-400'
                        }`}
                    >
                        {isMuted ? <MicOff size={18}/> : <Volume2 size={18}/>}
                    </button>
                </motion.div>
            )}
        </div>

        {/* Reproductor de Audio Oculto (igual que en VoiceAssistantEnhanced) */}
        <audio
            ref={audioPlayerRef}
            className="hidden" // Oculto a la vista
            onEnded={handleAssistantAudioEnd}
            onError={handleAssistantAudioError}
            // preload="auto" // Puede ayudar a iniciar la reproducción más rápido
        />
    </div>
  );
};

// Si este es el único componente exportado del archivo, usa export default
// export default AssistantSection;