// src/pages/diary/DiaryEntryForm.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Loader2, ArrowLeft, Send, BookOpen, PenTool, X, Info,
  Mic, MicOff // Iconos de micrófono
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
// --- Asegúrate de importar fetchUserTherapies y UserTherapy ---
import { createDiaryEntry, transcribeAudio, fetchUserTherapies, UserTherapy } from '@/services/api';
import toast from 'react-hot-toast';
import { DiaryEntry, CreateDiaryEntryResponse } from './types'; // Tipos específicos del diario

// --- Clases de Emoción (Asegúrate que están todas tus emociones) ---
const emotionColors: { [key: string]: string } = {
    'feliz': 'bg-yellow-100 border-yellow-300 text-yellow-800',
    'triste': 'bg-blue-100 border-blue-300 text-blue-800',
    'ansioso': 'bg-purple-100 border-purple-300 text-purple-800',
    'enojado': 'bg-red-100 border-red-300 text-red-800',
    'calmado': 'bg-teal-100 border-teal-300 text-teal-800',
    'confundido': 'bg-gray-100 border-gray-300 text-gray-800',
    'motivado': 'bg-green-100 border-green-300 text-green-800',
    'asustado': 'bg-orange-100 border-orange-300 text-orange-800',
    // Incluye aquí las otras emociones que definiste en tu modelo DiaryEntry
    'alegre': 'bg-yellow-100 border-yellow-300 text-yellow-800',
    'productivo': 'bg-green-100 border-green-300 text-green-800',
    'estresante': 'bg-red-100 border-red-300 text-red-800',
    'gratitud': 'bg-pink-100 border-pink-300 text-pink-800',
    'caotico': 'bg-purple-100 border-purple-300 text-purple-800',
    'relajante': 'bg-teal-100 border-teal-300 text-teal-800',
    'emocionante': 'bg-indigo-100 border-indigo-300 text-indigo-800',
    'reflexion': 'bg-blue-100 border-blue-300 text-blue-800',
    'vacio': 'bg-gray-100 border-gray-300 text-gray-800',
};

// Tips para el diario
const journalTips = [
    "Escribe sin juzgarte a ti mismo/a",
    "Añade detalles sensoriales (lo que viste, oíste, sentiste...)",
    "Reflexiona sobre lo que aprendiste hoy",
    "Conecta tus emociones con experiencias específicas",
    "Termina con una nota de gratitud o un propósito"
];

const DiaryEntryForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // --- Estados del Formulario ---
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');
  const [entryEmotion, setEntryEmotion] = useState<string>(
    (location.state as { emotion?: string })?.emotion || ''
  );
  const [wordCount, setWordCount] = useState(0);
  const [showTips, setShowTips] = useState(false);

  // --- Estados de Carga y Guardado ---
  const [isSavingEntry, setIsSavingEntry] = useState(false);

  // --- Estados para Grabación/Transcripción ---
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);

  // --- Estados para Terapia ID ---
  const [terapiaId, setTherapiaId] = useState<number | null>(null);
  const [isLoadingTherapy, setIsLoadingTherapy] = useState(true);
  const [therapyError, setTherapyError] = useState<string | null>(null);

  // --- Efecto para validar emoción inicial ---
  useEffect(() => {
    if (!entryEmotion) {
      toast.error("Debes seleccionar una emoción primero.");
      navigate('/dashboard/diary/emotions', { replace: true });
    }
  }, [entryEmotion, navigate]);

  // --- Efecto para contar palabras ---
  useEffect(() => {
    const words = entryContent.trim() ? entryContent.trim().split(/\s+/).length : 0;
    setWordCount(words);
  }, [entryContent]);

  // --- Efecto para obtener Terapia ID ---
  useEffect(() => {
    const loadTherapy = async () => {
      if (!entryEmotion) {
        setIsLoadingTherapy(false);
        console.log("DiaryForm: No se carga terapia, falta emoción inicial.");
        return; // No cargar si no hay emoción definida
      }

      setIsLoadingTherapy(true);
      setTherapyError(null);
      setTherapiaId(null); // Resetear al iniciar carga
      console.log("DiaryForm: Iniciando carga de terapia...");
      try {
        const therapies: UserTherapy[] = await fetchUserTherapies();
        console.log("DiaryForm: Terapias recibidas:", therapies);
        if (therapies && therapies.length > 0) {
          const firstTherapy = therapies[0]; // Asumir la primera
          const firstTherapyId = firstTherapy?.id;
          console.log("DiaryForm: ID de la primera terapia:", firstTherapyId);
          if (typeof firstTherapyId === 'number' && firstTherapyId > 0) {
              setTherapiaId(firstTherapyId);
              console.log("DiaryForm: terapiaId state establecido a:", firstTherapyId);
          } else {
               const errorMsg = `ID de terapia inválido (${firstTherapyId}) recibido del servidor.`;
               console.error("DiaryForm:", errorMsg);
               setTherapyError(errorMsg);
               toast.error('Error: ID de terapia inválido.');
          }
        } else {
          console.warn("DiaryForm: No se encontraron terapias activas.");
          setTherapyError('No tienes terapias activas para asociar la entrada.');
          toast.error('No tienes terapias activas.');
        }
      } catch (error: any) {
        console.error("DiaryForm: Error cargando terapias:", error);
        const msg = error.message || 'Error al cargar la información de la terapia.';
        setTherapyError(msg);
        toast.error(`Error al cargar terapia: ${msg}`);
      } finally {
        setIsLoadingTherapy(false);
        console.log("DiaryForm: Carga de terapia finalizada.");
      }
    };

    loadTherapy();

  }, [entryEmotion]); // Se ejecuta cuando cambia la emoción (y al inicio si ya hay una)

  // --- Función para Guardar Entrada ---
  const handleSaveEntry = async () => {
    console.log("DiaryForm: handleSaveEntry llamado.");
    console.log("DiaryForm: Estado actual - isLoadingTherapy:", isLoadingTherapy, "terapiaId:", terapiaId, "therapyError:", therapyError);

    // Validaciones antes de intentar guardar
    if (isLoadingTherapy) {
      toast.error('Espere a que se verifique la información de la terapia.');
      return;
    }
    if (therapyError) {
        toast.error(`No se puede guardar: ${therapyError}`);
        return;
    }
    if (terapiaId === null || terapiaId <= 0) {
      toast.error('Error: No se ha podido identificar la terapia asociada.');
      return;
    }
    if (!entryContent.trim()) {
      toast.error('El contenido de la entrada no puede estar vacío.');
      return;
    }
    if (!entryEmotion) {
      toast.error('No se ha seleccionado una emoción para esta entrada.');
      navigate('/dashboard/diary/emotions', { replace: true });
      return;
    }
    // --- Fin Validaciones ---

    setIsSavingEntry(true);
    try {
      console.log(`DiaryForm: Llamando a createDiaryEntry con terapiaId: ${terapiaId}`);
      const response: CreateDiaryEntryResponse = await createDiaryEntry(
        entryTitle,
        entryContent,
        entryEmotion,
        terapiaId // Pasando el ID obtenido
      );
      console.log("DiaryForm: Respuesta RECIBIDA de createDiaryEntry:", response);

      // Si la llamada API fue exitosa (no lanzó error), procedemos
      const newEntry: DiaryEntry = {
        id: response.id,
        title: response.title || '',
        content: response.content || '',
        day_name: response.day_name || '',
        is_empty: response.is_empty ?? false,
        emotion: response.emotion || '',
        conversations: [],
      };
      console.log("DiaryForm: Objeto newEntry creado:", newEntry);

      toast.success(response.message || 'Entrada guardada con éxito');

      // Navegar de vuelta pasando los datos necesarios
      navigate('/dashboard/diary', {
        state: { newEntry, date: response.date, streak: response.current_streak },
        replace: true
      });

    } catch (error: any) {
      console.error("DiaryForm: Error al guardar entrada (en catch):", error);
      // Mostrar el mensaje de error que viene de api.ts (que ya incluye el error del backend)
      toast.error(error.message || 'Error desconocido al guardar la entrada');
    } finally {
      setIsSavingEntry(false);
    }
  };

  // --- Funciones de Grabación y Transcripción ---
  const startRecording = async () => {
    if (isTranscribing || isSavingEntry || isLoadingTherapy) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' }); // Especificar mimeType si es necesario
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        console.log("Grabación detenida.");
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        audioChunksRef.current = [];

        if (audioStreamRef.current) {
            audioStreamRef.current.getTracks().forEach(track => track.stop());
            audioStreamRef.current = null;
        }
        setIsRecording(false); // Marcar como no grabando aquí

        if (audioBlob.size > 100) { // Añadir umbral mínimo
            await handleTranscribeAudio(audioBlob);
        } else {
            console.log("Audio grabado muy corto o vacío.");
            setIsTranscribing(false); // Asegurar estado
            toast.dismiss('transcribing-toast');
            toast.error("Grabación demasiado corta.");
        }
      };

      recorder.onerror = (event) => {
        console.error("Error de MediaRecorder:", event);
        toast.error(`Error durante la grabación: ${(event as any).error?.name || 'desconocido'}`);
        stopRecordingCleanup(); // Función separada para limpiar
      };

      recorder.start();
      setIsRecording(true);
      toast('Grabando... Habla ahora.', { icon: '🎤' });

    } catch (error) {
      console.error("Error al iniciar grabación:", error);
      handleRecordingError(error); // Función para manejar errores de inicio
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop(); // Esto dispara onstop
      toast.loading('Procesando audio...', { id: 'transcribing-toast' });
    } else {
      console.log("Stop recording llamado sin estar grabando.");
      stopRecordingCleanup(); // Limpiar si se llama incorrectamente
    }
  };

  const stopRecordingCleanup = () => {
    if (mediaRecorderRef.current) {
        // Si aún está grabando (ej. por error en onstop), detenerlo
        if (mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        mediaRecorderRef.current = null;
    }
    if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
        audioStreamRef.current = null;
    }
    audioChunksRef.current = [];
    setIsRecording(false);
    setIsTranscribing(false); // Asegurar que no se quede transcribiendo
    toast.dismiss('transcribing-toast');
  };

  const handleRecordingError = (error: any) => {
    if (error instanceof DOMException) {
        const errorMap: { [key: string]: string } = {
            'NotAllowedError': 'Permiso de micrófono denegado.',
            'PermissionDeniedError': 'Permiso de micrófono denegado.',
            'NotFoundError': 'No se encontró micrófono.',
            'DevicesNotFoundError': 'No se encontró micrófono.',
            'NotReadableError': 'Micrófono en uso por otra app.',
            'TrackStartError': 'Micrófono en uso por otra app.',
            'AbortError': 'Grabación abortada.',
            'SecurityError': 'Acceso al micrófono bloqueado.'
        };
        toast.error(errorMap[error.name] || `Error micrófono: ${error.message}`);
    } else {
        toast.error('No se pudo iniciar la grabación.');
    }
    stopRecordingCleanup(); // Limpiar todo
  };


  const handleTranscribeAudio = async (audioBlob: Blob) => {
    setIsTranscribing(true); // Marcar como transcribiendo

    try {
      console.log("Enviando blob para transcripción:", audioBlob);
      const data = await transcribeAudio(audioBlob);
      console.log("Respuesta de transcripción:", data);

      if (data?.transcript) {
        setEntryContent((prevContent) => {
          const trimmedPrev = prevContent.trim();
          const newText = data.transcript.trim();
          if (!newText) return trimmedPrev; // No añadir si está vacío
          return trimmedPrev ? `${trimmedPrev}\n${newText}` : newText;
        });
        toast.success('Texto añadido desde el audio.', { id: 'transcribing-toast' });
      } else {
        toast.error('No se pudo obtener texto del audio.', { id: 'transcribing-toast' });
      }
    } catch (error: any) {
      console.error("Error en transcripción API:", error);
      toast.error(`Error transcripción: ${error.message}`, { id: 'transcribing-toast' });
    } finally {
      setIsTranscribing(false); // Marcar como no transcribiendo al final
    }
  };

  const handleToggleRecording = () => {
     if (isRecording) {
         stopRecording();
     } else if (!isTranscribing && !isSavingEntry && !isLoadingTherapy) { // Solo empezar si no está ocupado
         startRecording();
     } else {
         console.log("No se puede iniciar grabación: Transcribiendo, guardando o cargando terapia.");
     }
  };

  // Limpieza al desmontar el componente
  useEffect(() => {
     return () => {
        stopRecordingCleanup(); // Usar la función de limpieza
     };
  }, []);

  // --- Función para obtener clase de color ---
  const getEmotionColorClass = () => {
    return emotionColors[entryEmotion] || 'bg-gray-100 border-gray-300 text-gray-800';
  };

  // --- JSX del Componente ---

  // Estado de carga de terapia
  if (isLoadingTherapy && entryEmotion) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-gradient-to-br from-slate-50 to-sky-100">
        <Loader2 className="w-12 h-12 animate-spin text-sky-600" />
        <p className="mt-4 text-sky-800">Verificando información de terapia...</p>
      </div>
    );
  }

  // Estado de error de terapia (si no se puede proceder)
  if (therapyError && !terapiaId) { // Mostrar error solo si impide continuar
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-gradient-to-br from-red-50 to-orange-100 p-6">
         <div className="bg-white p-6 rounded-lg shadow-md text-center border border-red-200">
           <h2 className="text-xl font-semibold text-red-700 mb-3">Error de Configuración</h2>
           <p className="text-red-600 mb-4">{therapyError}</p>
           <button
              onClick={() => navigate('/dashboard')} // Volver al dashboard o página principal
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
           >
              Volver al inicio
           </button>
         </div>
       </div>
    );
  }

  // Formulario principal
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-sky-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Cabecera */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/dashboard/diary')}
            className="flex items-center gap-2 text-sky-700 hover:text-sky-800 transition-colors"
            disabled={isRecording || isTranscribing || isSavingEntry || isLoadingTherapy} // Deshabilitar si está ocupado
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver al diario</span>
          </motion.button>

          {entryEmotion && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`${getEmotionColorClass()} px-4 py-2 rounded-full text-sm font-medium border capitalize`} // Añadido capitalize
            >
              Hoy me siento: {entryEmotion.replace(/_/g, ' ')} {/* Reemplazar guiones bajos si los usas */}
            </motion.div>
          )}
        </div>

        {/* Grid Principal */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Columna Principal (Formulario) */}
          <div className="md:col-span-2 space-y-6">
            {/* Sección Título */}
            <motion.section
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="bg-white rounded-xl shadow-sm p-5 border border-gray-100"
            >
              <div className="flex items-center gap-2 mb-3 text-gray-700">
                <BookOpen className="w-5 h-5 text-sky-600" />
                <h2 className="text-xl font-bold">Título (Opcional)</h2>
              </div>
              <input
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
                placeholder="Un título descriptivo para tu entrada"
                className="w-full p-3 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 placeholder-gray-400 text-gray-800 transition-all"
                disabled={isRecording || isTranscribing || isSavingEntry || isLoadingTherapy}
              />
            </motion.section>

            {/* Sección Contenido */}
            <motion.section
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}
              className="bg-white rounded-xl shadow-sm p-5 border border-gray-100"
            >
              <div className="flex items-center gap-2 mb-3 text-gray-700">
                <PenTool className="w-5 h-5 text-sky-600" />
                <h2 className="text-xl font-bold">Tu Historia</h2>
              </div>
              <div className="relative">
                <textarea
                  value={entryContent}
                  onChange={(e) => setEntryContent(e.target.value)}
                  placeholder="¿Cómo ha sido tu día? Escribe o usa el micrófono para dictar..."
                  className="w-full p-4 pr-12 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none placeholder-gray-400 text-gray-800 h-64 sm:h-80 transition-all"
                  disabled={isRecording || isTranscribing || isSavingEntry || isLoadingTherapy}
                />
                {/* Botón de Micrófono */}
                <motion.button
                    whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={handleToggleRecording}
                    disabled={isTranscribing || isSavingEntry || isLoadingTherapy} // Deshabilitar si está ocupado
                    className={`absolute right-3 bottom-3 p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        isRecording
                        ? 'bg-red-500 hover:bg-red-600 text-white focus:ring-red-500 animate-pulse' // Pulso al grabar
                        : 'bg-sky-100 hover:bg-sky-200 text-sky-700 focus:ring-sky-500'
                    } ${isTranscribing || isSavingEntry || isLoadingTherapy ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title={isRecording ? "Detener grabación" : (isTranscribing ? "Transcribiendo..." : "Grabar voz")}
                    aria-label={isRecording ? "Detener grabación" : (isTranscribing ? "Transcribiendo audio" : "Iniciar grabación de voz")}
                >
                    {isTranscribing ? ( <Loader2 className="w-5 h-5 animate-spin" /> )
                     : isRecording ? ( <MicOff className="w-5 h-5" /> )
                     : ( <Mic className="w-5 h-5" /> )
                    }
                </motion.button>
              </div>
              <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                <span>{wordCount} {wordCount === 1 ? 'palabra' : 'palabras'}</span>
                <span className="italic">Tu voz importa. Escribe libremente.</span>
              </div>
            </motion.section>

            {/* Botones de Acción */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
              className="flex gap-3 justify-end"
            >
              {/* Botón Cancelar */}
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/dashboard/diary')}
                className="px-5 py-2.5 bg-white text-gray-700 rounded-lg hover:bg-gray-100 border border-gray-200 transition-colors shadow-sm"
                disabled={isRecording || isTranscribing || isSavingEntry || isLoadingTherapy}
              >
                Cancelar
              </motion.button>
              {/* Botón Guardar Entrada */}
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
                onClick={handleSaveEntry}
                // Lógica de disabled COMPLETA y CORRECTA
                disabled={
                    isSavingEntry ||         // Guardando
                    !entryContent.trim() ||  // Sin contenido
                    !entryEmotion ||         // Sin emoción
                    isRecording ||           // Grabando
                    isTranscribing ||        // Transcribiendo
                    isLoadingTherapy ||      // Cargando terapia
                    !terapiaId ||          // Sin ID de terapia válido
                    !!therapyError           // Si hubo error cargando terapia
                }
                className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 text-white rounded-lg shadow disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center gap-2"
              >
                {isSavingEntry ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Guardar Entrada</span>
                  </>
                )}
              </motion.button>
            </motion.div>
          </div>

          {/* Columna Lateral (Consejos) */}
          <div className="md:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
              className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 sticky top-6"
            >
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-gray-700">
                  <Info className="w-4 h-4 text-sky-600" />
                  <h3 className="font-semibold">Consejos para escribir</h3>
                </div>
                <button
                  onClick={() => setShowTips(!showTips)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full"
                >
                  {showTips ? <X className="w-4 h-4" /> : <span className="text-xs font-medium">Ver</span>}
                </button>
              </div>

              {/* Lista de Consejos */}
              {showTips && (
                <motion.ul
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="space-y-2 text-sm text-gray-600 list-none pl-0"
                >
                  {journalTips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-sky-100 text-sky-700 flex-shrink-0 text-xs font-semibold mt-0.5">
                        {index + 1}
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </motion.ul>
              )}

              {/* Mensaje si los tips están ocultos */}
              {!showTips && (
                <p className="text-sm text-gray-500">
                  Haz clic en "Ver" para descubrir consejos que te ayudarán a escribir entradas más significativas.
                </p>
              )}

              {/* Cita Inspiradora */}
              <div className="mt-6 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 italic text-center">
                  "La vida no examinada no vale la pena vivirla." – Sócrates
                </p>
              </div>
            </motion.div>
          </div>
        </div> {/* Fin Grid Principal */}
      </div> {/* Fin max-w-4xl */}
    </div> // Fin Contenedor Principal
  );
};

export default DiaryEntryForm;