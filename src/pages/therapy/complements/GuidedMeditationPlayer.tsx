// src/pages/therapy/complements/GuidedMeditationPlayer.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Loader2, CheckCircle, AlertCircle, RotateCcw, Headphones, Tag, Mic, MessageSquare } from 'lucide-react'; // Quitamos Send
import { startOrContinueMeditation, completeDailyComponent, MeditationStepResponse } from '@/services/api'; // Ajusta ruta si es necesario
import { useUser } from '@/context/UserContext'; // Ajusta ruta si es necesario
import toast from 'react-hot-toast';
// Importar de react-media-recorder
import { useReactMediaRecorder } from "react-media-recorder";

interface GuidedMeditationPlayerProps {
    therapyId: number;
    onMeditationComplete: () => void;
}

// Temas de ejemplo
const meditationThemes = [
    { value: 'relajación general', label: 'Relajación General' },
    { value: 'manejo del estrés', label: 'Manejo del Estrés' },
    { value: 'atención plena (mindfulness)', label: 'Mindfulness' },
    // Añade más si necesitas
];

// Estados del flujo de la meditación
type MeditationStatus = 'idle' | 'selecting' | 'starting' | 'listening' | 'speaking' | 'processing' | 'finished' | 'error';

const GuidedMeditationPlayer: React.FC<GuidedMeditationPlayerProps> = ({
    therapyId,
    onMeditationComplete,
}) => {
    const { userData } = useUser();
    const userId = userData?.uid || 'anonymous_user';

    // --- Estados ---
    const [status, setStatus] = useState<MeditationStatus>('idle');
    const [selectedTheme, setSelectedTheme] = useState<string>(meditationThemes[0].value);
    const [meditationSessionId, setMeditationSessionId] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [lastAssistantMessage, setLastAssistantMessage] = useState<string | null>(null); // Para feedback visual

    const [assistantAudioUrl, setAssistantAudioUrl] = useState<string | null>(null);
    const [isPlayingAssistant, setIsPlayingAssistant] = useState<boolean>(false);
    const [isAudioReady, setIsAudioReady] = useState<boolean>(false);
    const [playRequestQueued, setPlayRequestQueued] = useState<boolean>(false);

    const assistantPlayerRef = useRef<HTMLAudioElement>(null);
    const currentAssistantAudioUrlRef = useRef<string | null>(null);

    const [isFirstInteraction, setIsFirstInteraction] = useState(true);

    // -----------------------------------------------------
    // --- Funciones Callback Memorizadas ---
    // -----------------------------------------------------

    // Función para limpiar audio del asistente
    const cleanupAssistantAudio = useCallback((revoke = true) => {
        console.log("Cleanup Assistant Audio - Revoke URL:", revoke);
        if (assistantPlayerRef.current) {
            assistantPlayerRef.current.pause();
            assistantPlayerRef.current.removeAttribute('src');
            try { assistantPlayerRef.current.load(); } catch (e) { console.warn("Cleanup: error calling load()", e); }
        }
        if (revoke && currentAssistantAudioUrlRef.current) {
            URL.revokeObjectURL(currentAssistantAudioUrlRef.current);
            currentAssistantAudioUrlRef.current = null;
            setAssistantAudioUrl(null);
        }
        setIsPlayingAssistant(false);
        setIsAudioReady(false);
        setPlayRequestQueued(false);
    }, []); // Sin dependencias externas

    // Función para iniciar la reproducción (pone en cola)
    const playAssistantAudio = useCallback((blob: Blob) => {
        const newUrl = URL.createObjectURL(blob);
        console.log("PlayAssistantAudio: Created new Object URL:", newUrl);
        if (currentAssistantAudioUrlRef.current && currentAssistantAudioUrlRef.current !== newUrl) {
            console.log("PlayAssistantAudio: Revoking previous URL:", currentAssistantAudioUrlRef.current);
            URL.revokeObjectURL(currentAssistantAudioUrlRef.current);
        }
        setAssistantAudioUrl(newUrl);
        currentAssistantAudioUrlRef.current = newUrl;
        setIsAudioReady(false); // Marcar como no listo aún
        setPlayRequestQueued(true); // Poner en cola para reproducir
        if (assistantPlayerRef.current) {
            console.log("PlayAssistantAudio: Setting new src and loading:", newUrl);
            assistantPlayerRef.current.src = newUrl;
            assistantPlayerRef.current.load();
        } else {
            console.error("PlayAssistantAudio: assistantPlayerRef.current es null");
            setErrorMessage("Error interno del reproductor.");
            setStatus('error');
            setPlayRequestQueued(false);
        }
    }, []); // No depende directamente de cleanup

    // Función para manejar el envío de la respuesta del usuario al backend
    const handleSendUserResponse = useCallback(async (audioBlob?: Blob) => {
        if (status !== 'speaking' || !meditationSessionId) {
             console.warn("handleSendUserResponse llamado en estado inválido:", status, "SessionID:", meditationSessionId);
             return;
        }
        if (assistantPlayerRef.current) assistantPlayerRef.current.pause();
        setIsPlayingAssistant(false);
        setPlayRequestQueued(false);

        setStatus('processing');
        setErrorMessage(null);
        setLastAssistantMessage("Procesando tu respuesta...");
        const toastId = toast.loading("Enviando...");

        try {
            const payload = audioBlob
                ? { sessionId: meditationSessionId, audioBlob: audioBlob }
                : { sessionId: meditationSessionId };
            const response = await startOrContinueMeditation(String(userId), therapyId, payload);
            toast.dismiss(toastId);
            setMeditationSessionId(response.sessionId);
            // Limpiar blob de grabadora (clearBlobUrl viene del hook useReactMediaRecorder)
            // La referencia a clearBlobUrl es estable, no necesita ser dependencia directa aquí si se define antes
            if (typeof clearBlobUrl === 'function') clearBlobUrl();

            if (response.isFinished) {
                setStatus('finished');
                setLastAssistantMessage("Meditación completada.");
                playAssistantAudio(response.audioBlob);
                toast.promise(
                   completeDailyComponent('meditation', therapyId)
                     .then(() => onMeditationComplete())
                     .catch((compErr) => { console.error("Error al marcar como completado:", compErr); throw compErr; }),
                   { loading: 'Registrando...', success: '¡Registrada!', error: 'Error registro.' }
                 );
                setMeditationSessionId(null);
            } else {
                playAssistantAudio(response.audioBlob);
                setLastAssistantMessage("Escucha la siguiente instrucción...");
                setStatus('listening');
            }
        } catch (err: any) {
             console.error("Error al enviar/continuar meditación:", err);
             const msg = err.message || 'No se pudo continuar la meditación.';
             setErrorMessage(msg);
             setStatus('error');
             toast.error(`Error: ${msg}`, { id: toastId });
             setLastAssistantMessage("Ocurrió un error.");
             if (typeof clearBlobUrl === 'function') clearBlobUrl();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, meditationSessionId, userId, therapyId, playAssistantAudio, onMeditationComplete, /* clearBlobUrl */ ]); // clearBlobUrl se obtiene del hook, no necesita estar aquí si hook está fuera o antes

    // Función callback para cuando se detiene la grabación
    const handleRecordingStop = useCallback((blobUrl: string, blob: Blob) => {
        console.log("Grabación detenida (onStop), blob recibido:", blob);
        if (status === 'speaking') {
             handleSendUserResponse(blob);
        } else {
            console.warn("Grabación detenida (onStop), pero el estado no era 'speaking'. Estado actual:", status);
        }
    }, [status, handleSendUserResponse]); // Depende de status y handleSendUserResponse

    // --------------------------------------------------
    // --- Hook de Grabación (useReactMediaRecorder) ---
    // --------------------------------------------------
    // ¡Definido DESPUÉS de los callbacks que usa (handleRecordingStop)!
    const {
        status: recorderStatus,
        startRecording,
        stopRecording,
        clearBlobUrl, // Obtenido aquí
        error: recorderError,
    } = useReactMediaRecorder({
        audio: true,
        onStop: handleRecordingStop, // Pasar el callback memorizado
        askPermissionOnMount: false,
        blobPropertyBag: { type: 'audio/wav' }
    });
    const isRecording = recorderStatus === 'recording';

    // --------------------------------------------------
    // --- Efectos Secundarios (useEffect) ---
    // --------------------------------------------------

    // Efecto para manejar errores de la grabadora
     useEffect(() => {
        if (recorderError) {
            console.error("Error de MediaRecorder:", recorderError);
            setErrorMessage(`Error de grabación: ${recorderError.message || 'Revisa permisos.'}`);
            // setStatus('error'); // Opcional: cambiar estado general a error
        }
    }, [recorderError]);

    // Efecto para limpiar la URL del objeto de audio del asistente al desmontar
     useEffect(() => {
        const urlToClean = assistantAudioUrl;
        currentAssistantAudioUrlRef.current = urlToClean;
        return () => {
            if (urlToClean) {
                console.log("Unmount/URL Change: Revoking Object URL:", urlToClean);
                URL.revokeObjectURL(urlToClean);
                if (currentAssistantAudioUrlRef.current === urlToClean) {
                    currentAssistantAudioUrlRef.current = null;
                }
            }
            if (assistantPlayerRef.current) assistantPlayerRef.current.pause();
        };
    }, [assistantAudioUrl]);

    // Efecto para iniciar la reproducción cuando el audio está listo y en cola
    useEffect(() => {
        if (playRequestQueued && isAudioReady && assistantPlayerRef.current) {
            console.log("Play Effect: Audio is ready and queued, attempting to play...");
            const playPromise = assistantPlayerRef.current.play();
            if (playPromise !== undefined) {
                playPromise
                    .then(() => {
                        console.log("Play Effect: Playback started successfully.");
                        setIsPlayingAssistant(true);
                        setPlayRequestQueued(false);
                    })
                    .catch((err) => {
                        console.error("Play Effect: Error during play()", err);
                        // Ignorar AbortError, manejar otros
                        if (err.name !== 'AbortError') {
                            setErrorMessage("Error al iniciar la reproducción.");
                            setStatus('error');
                            // cleanupAssistantAudio(true); // Opcional: limpiar si falla play
                        } else {
                           console.warn("Play Effect: Playback aborted, likely okay.");
                        }
                        setIsPlayingAssistant(false);
                        setPlayRequestQueued(false);
                    });
            } else {
                 console.warn("Play Effect: play() did not return a promise.");
                 setIsPlayingAssistant(true); // Asumir éxito?
                 setPlayRequestQueued(false);
            }
        }
    }, [playRequestQueued, isAudioReady, cleanupAssistantAudio]); // Añadir cleanup a dependencias por si se usa en error

    // --------------------------------------------------
    // --- Handlers de Eventos de UI ---
    // --------------------------------------------------

    // Iniciar Meditación
    const handleStartMeditation = useCallback(async () => {
        if (status !== 'selecting' && status !== 'idle' && status !== 'error') return;
        setStatus('starting');
        setErrorMessage(null);
        cleanupAssistantAudio(true); // Limpieza completa al iniciar
        setMeditationSessionId(null);
        setLastAssistantMessage("Iniciando meditación...");
        const toastId = toast.loading(`Iniciando meditación: ${selectedTheme}...`);
        try {
            const response = await startOrContinueMeditation(String(userId), therapyId, { theme: selectedTheme });
            toast.dismiss(toastId);
            setMeditationSessionId(response.sessionId);
            playAssistantAudio(response.audioBlob); // Poner en cola para reproducir
            setLastAssistantMessage("Escucha la primera instrucción...");
            setStatus('listening');
        } catch (err: any) {
            console.error("Error al iniciar meditación:", err);
            const msg = err.message || 'No se pudo iniciar la meditación.';
            setErrorMessage(msg);
            setStatus('error');
            toast.error(`Error: ${msg}`, { id: toastId });
            setLastAssistantMessage(null);
            cleanupAssistantAudio(true); // Limpiar si falla
        }
    }, [status, selectedTheme, userId, therapyId, playAssistantAudio, cleanupAssistantAudio]);

    // Modificar handleReadyButtonClick para marcar que ya no es primera interacción
    const handleReadyButtonClick = useCallback(() => {
        if (status === 'speaking' && !isRecording && isFirstInteraction) {
            setIsFirstInteraction(false);
            handleSendUserResponse();
        }
    }, [status, isRecording, isFirstInteraction, handleSendUserResponse]);

    // Indicador de Estado para UI
    const getStatusIndicator = useCallback(() => {
         switch (status) {
            case 'idle': return <span className="text-gray-500 dark:text-gray-400 text-sm">Selecciona un tema para empezar</span>;
            case 'selecting': return <span className="text-gray-500 dark:text-gray-400 text-sm">Pulsa "Iniciar Meditación"</span>;
            case 'starting': return <span className="flex items-center"><Loader2 className="w-4 h-4 animate-spin mr-2" />Iniciando...</span>;
            case 'listening': return <span className="flex items-center"><Headphones className="w-4 h-4 mr-2" />Escuchando guía...</span>;
            case 'speaking':
                return isRecording 
                    ? <span className="flex items-center text-red-500"><Mic className="w-4 h-4 mr-2 animate-pulse" />Grabando...</span>
                    : <span className="flex items-center"><Mic className="w-4 h-4 mr-2" />
                        {isFirstInteraction ? "Di 'listo' o presiona el botón..." : "Habla cuando estés listo..."}
                      </span>;
            case 'processing': return <span className="flex items-center"><Loader2 className="w-4 h-4 animate-spin mr-2" />Procesando...</span>;
            case 'finished': return <span className="flex items-center text-green-500"><CheckCircle className="w-4 h-4 mr-2" />¡Meditación Completada!</span>;
            case 'error': return <span className="flex items-center text-red-500"><AlertCircle className="w-4 h-4 mr-2" />Error</span>;
            default: return null;
        }
    }, [status, isRecording, isFirstInteraction]);

    // --- Handlers para el elemento <audio> ---
    const handleAudioCanPlay = useCallback(() => {
        console.log("Audio Element: onCanPlay fired.");
        setIsAudioReady(true); // Marcar como listo cuando el navegador puede empezar
    }, []);

    const handleAssistantAudioEnded = useCallback(() => {
        console.log("Assistant audio ended.");
        setIsPlayingAssistant(false);
        setPlayRequestQueued(false); // Ya no está en cola
        if (status === 'listening') {
            setStatus('speaking'); // Pasar turno al usuario
        }
    }, [status]);


    // --------------------------------------------------
    // --- Renderizado del Componente ---
    // --------------------------------------------------
    return (
        <div className="p-5 rounded-lg shadow-md border bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 dark:from-blue-900/50 dark:via-purple-900/50 dark:to-indigo-900/50 border-gray-200 dark:border-gray-700 space-y-4">

            {/* Título */}
            <div className="flex items-center space-x-2">
                <MessageSquare className="w-6 h-6 text-indigo-600 dark:text-indigo-300" />
                <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200">
                    Meditación Conversacional
                </h3>
            </div>

            {/* Sección de Selección de Tema */}
            <AnimatePresence>
                {(status === 'idle' || status === 'selecting' || status === 'error') && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="mb-1">
                            <label htmlFor="meditation-theme" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                <Tag className="w-4 h-4 inline mr-1" /> Tema
                            </label>
                            <select
                                id="meditation-theme" value={selectedTheme}
                                onChange={(e) => {
                                    setSelectedTheme(e.target.value);
                                    if (status === 'idle' || status === 'error') setStatus('selecting');
                                    setErrorMessage(null);
                                }}
                                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                disabled={status === 'starting' || status === 'processing' || status === 'listening'}
                            >
                                {meditationThemes.map(t => (<option key={t.value} value={t.value}>{t.label}</option>))}
                            </select>
                        </div>
                        <button
                            onClick={handleStartMeditation}
                            disabled={status !== 'selecting' && status !== 'error'}
                            className="mt-3 w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {status === 'error' ? <RotateCcw className="w-5 h-5 mr-2"/> : <Play className="w-5 h-5 mr-2"/>}
                            {status === 'error' ? 'Reintentar Meditación' : 'Iniciar Meditación'}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Área de Estado e Interacción */}
            {(status !== 'idle' && status !== 'selecting' && status !== 'error') && (
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 min-h-[100px] flex flex-col justify-center items-center space-y-3">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                        {getStatusIndicator()}
                    </div>
                    {status === 'speaking' && (
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={isRecording ? stopRecording : startRecording}
                                disabled={isPlayingAssistant}
                                className={`p-3 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 shadow-md disabled:opacity-50
                                    ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white focus:ring-red-400 animate-pulse' : 'bg-blue-500 hover:bg-blue-600 text-white focus:ring-blue-400'}`}
                                title={isRecording ? "Detener grabación" : "Grabar respuesta"}
                            > 
                                <Mic className="w-5 h-5" /> 
                            </button>
                            {!isRecording && isFirstInteraction && (
                                <button
                                    onClick={handleReadyButtonClick}
                                    disabled={isPlayingAssistant}
                                    className="px-4 py-2 text-sm font-medium rounded-md border border-gray-300 dark:border-gray-500 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                                    title="Indicar que estás listo/a"
                                > 
                                    Listo 
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Mensaje de Error */}
            {status === 'error' && errorMessage && (
              <div className="mt-2 p-2 bg-red-100 dark:bg-red-900/70 border border-red-300 dark:border-red-600 text-red-800 dark:text-red-200 rounded text-xs flex items-center">
                  <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span>{errorMessage}</span>
              </div>
            )}

            {/* Reproductor Oculto */}
            <audio
                ref={assistantPlayerRef} className="hidden"
                onEnded={handleAssistantAudioEnded}
                onCanPlay={handleAudioCanPlay}
                onError={(e) => {
                     console.error("Error en <audio> del asistente:", (e.target as HTMLAudioElement).error);
                     // Mostrar error solo si esperábamos reproducir
                     if(status === 'listening' || playRequestQueued) {
                          setErrorMessage("Error al cargar/reproducir la guía.");
                          setStatus('error');
                          cleanupAssistantAudio(true); // Limpiar si falla la carga/reproducción
                     }
                     setIsPlayingAssistant(false);
                     setPlayRequestQueued(false);
                     setIsAudioReady(false);
                }}
                onPlay={() => setIsPlayingAssistant(true)}
                onPause={() => setIsPlayingAssistant(false)}
                preload="auto"
            />
        </div>
    );
};

export default GuidedMeditationPlayer;