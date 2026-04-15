import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  submitInitialAssessment,
  joinTherapy,
  generateInvitation,
  getPsychologistAvailability,
  scheduleFreeSession,
  // selectPlant se importa desde el archivo local api.ts
} from '../../services/api';
import { createTherapy } from '../../pages/Setup/api/therapy';
import { selectPlant } from './api'; // Importa selectPlant desde el archivo local
import toast from 'react-hot-toast';
import { X, ArrowRight, ArrowLeft, Check, Plus, Users, RefreshCw, Sparkles, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';

// Interfaces opcionales para mejorar el tipado (puedes definirlas mejor)
interface DiagnosisData {
  support_choice: 'personal' | 'couple' | 'family' | string; // Ajusta según tus tipos reales
  therapyType?: string;
  diagnosis?: string;
  severity?: 'low' | 'moderate' | 'high' | string;
  metrics?: { label: string; score: number }[];
  recommendations?: string[];
  sessionsNeeded?: number | string;
}

interface Therapy {
  id: number;
  // ...otros campos de terapia
}

interface AvailabilityResponse {
    start: string;
    end: string;
}

interface ScheduleResponse {
    session: {
        terapia_id: number | null;
        // ...otros campos de sesión
    }
}

const SetupPage = () => {
  const [showAssessment, setShowAssessment] = useState(true);
  const [showDiagnosis, setShowDiagnosis] = useState(false);
  const [diagnosisData, setDiagnosisData] = useState<DiagnosisData | null>(null); // Tipado añadido
  const [assessmentResponses, setAssessmentResponses] = useState<Record<string, any>>({}); // Tipado mejorado
  const [selectedSupportType, setSelectedSupportType] = useState<string | null>(null); // Tipado explícito
  const [assessmentStage, setAssessmentStage] = useState<'support_choice' | 'specific'>('support_choice'); // Tipado más estricto
  const [currentStep, setCurrentStep] = useState(0);
  const [showTherapySetup, setShowTherapySetup] = useState(false);
  const [showSessionSetup, setShowSessionSetup] = useState(false);
  const [showPlantSelection, setShowPlantSelection] = useState(false);
  const [tipoTerapia, setTipoTerapia] = useState<'individual' | 'pareja' | 'familiar' | ''>(''); // Tipado más estricto
  const [terapiaId, setTerapiaId] = useState<number | null>(null); // Tipado añadido
  const [invitationLink, setInvitationLink] = useState('');
  const [joinToken, setJoinToken] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availabilityRange, setAvailabilityRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [loading, setLoading] = useState(false);
  const [isJoinedMember, setIsJoinedMember] = useState(false);
  const [familyName, setFamilyName] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [joinRole, setJoinRole] = useState('');
  const [selectedPlantType, setSelectedPlantType] = useState('');
  const [plantName, setPlantName] = useState('');
  const navigate = useNavigate();

  const familyRoles = [
    { value: 'padre', label: 'Padre' },
    { value: 'madre', label: 'Madre' },
    { value: 'hijo', label: 'Hijo' },
    { value: 'hija', label: 'Hija' },
    { value: 'otro', label: 'Otro' },
  ];

  // Asegúrate que las claves coincidan con 'tipoTerapia'
  const plantTypes: Record<'individual' | 'pareja' | 'familiar', { name: string; image: string }[]> = {
    individual: [
      { name: 'Cactus', image: '/SVG/planta1.svg' },
      { name: 'Suculenta', image: '/SVG/planta2.svg' },
      { name: 'Helecho', image: '/SVG/planta3.svg' },
    ],
    pareja: [
      { name: 'Rosa', image: '/SVG/planta4.svg' },
      { name: 'Lavanda', image: '/SVG/planta5.svg' },
      { name: 'Girasol', image: '/SVG/planta1.svg' }, // ¿Repetido? Quizás querías otro SVG
    ],
    familiar: [
      { name: 'Roble', image: '/SVG/arboles/arbol1.webp' },
      { name: 'Pino', image: '/SVG/arboles/arbol2.webp' },
      { name: 'Cerezo', image: '/SVG/arboles/arbol3.webp' },
    ],
  };


  const supportTypeQuestion = {
    id: 'support_choice',
    text: '¿Qué tipo de apoyo emocional o de bienestar te gustaría explorar?',
    options: [
      { value: 'personal', label: 'Apoyo Personal (Crecimiento y manejo de emociones)' },
      { value: 'couple', label: 'Apoyo en Pareja (Mejorar la comunicación y conexión)' },
      { value: 'family', label: 'Apoyo Familiar (Fortalecer vínculos y resolver conflictos)' },
    ],
    section: 'support_choice',
  };

  const supportSpecificQuestions = {
    personal: [
      { id: 'p1', text: '¿Con qué frecuencia sientes que tus emociones te abruman?', max: 4, section: 'diagnostic' },
      { id: 'p2', text: '¿Con qué frecuencia sientes que no puedes resolver tus problemas sin ayuda?', max: 4, section: 'diagnostic' },
      { id: 'p3', text: '¿Con qué frecuencia evitas actividades por falta de motivación?', max: 4, section: 'diagnostic' },
      { id: 'pg1', text: '¿Qué tan importante es aprender técnicas para manejar el estrés?', max: 4, section: 'goals' },
      { id: 'pg2', text: '¿Qué tan importante es mejorar tu autoestima?', max: 4, section: 'goals' },
      { id: 'pg3', text: '¿Qué tan importante es desarrollar habilidades para resolver problemas?', max: 4, section: 'goals' },
    ],
    couple: [
      { id: 'c1', text: '¿Con qué frecuencia hay desacuerdos en tu relación?', max: 4, section: 'diagnostic' },
      { id: 'c2', text: '¿Con qué frecuencia sientes que la comunicación con tu pareja es insuficiente?', max: 4, section: 'diagnostic' },
      { id: 'c3', text: '¿Con qué frecuencia experimentas desconexión emocional con tu pareja?', max: 4, section: 'diagnostic' },
      { id: 'cg1', text: '¿Qué tan importante es mejorar la comunicación en tu relación?', max: 4, section: 'goals' },
      { id: 'cg2', text: '¿Qué tan importante es fortalecer el vínculo emocional con tu pareja?', max: 4, section: 'goals' },
      { id: 'cg3', text: '¿Qué tan importante es aprender a gestionar conflictos en pareja?', max: 4, section: 'goals' },
    ],
    family: [
      { id: 'f1', text: '¿Con qué frecuencia hay conflictos significativos en tu familia?', max: 4, section: 'diagnostic' },
      { id: 'f2', text: '¿Con qué frecuencia sientes que la comunicación en tu familia es deficiente?', max: 4, section: 'diagnostic' },
      { id: 'f3', text: '¿Con qué frecuencia sientes que tus necesidades emocionales no son escuchadas?', max: 4, section: 'diagnostic' },
      { id: 'fg1', text: '¿Qué tan importante es mejorar la comunicación familiar?', max: 4, section: 'goals' },
      { id: 'fg2', text: '¿Qué tan importante es resolver conflictos familiares?', max: 4, section: 'goals' },
      { id: 'fg3', text: '¿Qué tan importante es fortalecer los lazos familiares?', max: 4, section: 'goals' },
    ],
  };

  const getCurrentQuestions = () => {
    if (assessmentStage === 'support_choice') return [supportTypeQuestion];
    // Asegúrate de que selectedSupportType sea una clave válida
    const type = selectedSupportType as keyof typeof supportSpecificQuestions;
    return type ? supportSpecificQuestions[type] || [] : [];
  };

  const currentQuestions = getCurrentQuestions();

  const handleNextStep = () => {
    if (assessmentStage === 'support_choice') {
      if (!selectedSupportType) {
        toast.error('Por favor, selecciona un tipo de apoyo antes de continuar.');
        return;
      }
      setAssessmentStage('specific');
      setCurrentStep(0);
    } else if (currentStep < Math.ceil(currentQuestions.length / 2) - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Validar que todas las preguntas específicas tengan respuesta
      const requiredQuestions = currentQuestions.map(q => q.id);
      const answeredQuestions = Object.keys(assessmentResponses);
      const missingQuestions = requiredQuestions.filter(qid => qid !== 'support_choice' && !answeredQuestions.includes(qid));

      if (missingQuestions.length > 0) {
           console.log("Faltan respuestas para:", missingQuestions); // Debug
           toast.error('Por favor, responde todas las preguntas antes de finalizar.');
           return;
      }
      handleSubmitAssessment();
    }
  };

  const handlePreviousStep = () => {
    if (assessmentStage === 'specific') {
      if (currentStep > 0) {
        setCurrentStep((prev) => prev - 1);
      } else {
        setAssessmentStage('support_choice');
        setCurrentStep(0); // Reinicia al paso 0 de la selección de tipo
      }
    }
  };

  const handleSupportTypeChange = (value: string) => {
    setSelectedSupportType(value);
    // Reinicia las respuestas específicas si se cambia el tipo
    const specificKeys = Object.keys(assessmentResponses).filter(k => k !== 'support_choice');
    const newResponses = { support_choice: value };
    // Mantener las respuestas anteriores si es necesario, o limpiarlas:
    // setAssessmentResponses(newResponses); // Limpia respuestas específicas
    setAssessmentResponses((prev) => ({ ...prev, support_choice: value })); // Mantiene, pero podría ser inconsistente
  };

  const handleSubmitAssessment = async () => {
    try {
      setLoading(true);
      console.log('Datos enviados al backend (Evaluación):', JSON.stringify({ responses: assessmentResponses }, null, 2));
      // Usa la función del servicio
      const response: DiagnosisData = await submitInitialAssessment({ responses: assessmentResponses });
      console.log('Respuesta del backend (Evaluación):', response);
      setShowAssessment(false);
      setDiagnosisData(response); // Guarda los datos del diagnóstico
      setShowDiagnosis(true);
      // Limpiar estado después de enviar (opcional, depende si quieres volver atrás)
      // setAssessmentResponses({});
      // setAssessmentStage('support_choice');
      // setSelectedSupportType(null);
      // setCurrentStep(0);
    } catch (error: any) {
      console.error('Error al enviar evaluación:', error);
      toast.error(error.message || 'Error al enviar la evaluación. Intenta de nuevo.'); // Mostrar mensaje del error lanzado
    } finally {
        setLoading(false);
    }
  };

  const handleNextFromDiagnosis = () => {
    if (!diagnosisData) return; // Seguridad

    setShowDiagnosis(false);
    const choice = diagnosisData.support_choice;

    if (choice === 'couple' || choice === 'family') {
      const therapyType = choice === 'couple' ? 'pareja' : 'familiar';
      setTipoTerapia(therapyType); // Establece el tipo aquí
      setShowTherapySetup(true);
    } else {
      const therapyType = 'individual';
      setTipoTerapia(therapyType); // Establece el tipo aquí
      // Crear terapia individual directamente
      setLoading(true);
      createTherapy({ tipo: therapyType })
        .then((newTherapy: Therapy) => {
          setTerapiaId(newTherapy.id);
          setShowPlantSelection(true); // Mostrar selección de planta para individual
        })
        .catch((error: any) => {
          console.error('Error creando terapia individual:', error);
          toast.error(error.message || 'Error al iniciar terapia individual');
        })
        .finally(() => setLoading(false));
    }
  };

  // Función para obtener disponibilidad y generar opciones de hora
  const fetchAvailabilityAndGenerateTimes = async (date: string) => {
    if (!date) {
        setAvailabilityRange({ start: '', end: '' });
        return []; // No hay fecha, no hay horarios
    }
    try {
      setLoading(true); // Indicar carga mientras se obtiene disponibilidad
      const availability: AvailabilityResponse = await getPsychologistAvailability(date);
      setAvailabilityRange({ start: availability.start, end: availability.end });

      // Generar opciones de tiempo basadas en la disponibilidad
      return generateTimeOptions(date, availability.start, availability.end);
    } catch (error: any) {
      console.error('Error obteniendo disponibilidad:', error);
      setAvailabilityRange({ start: '', end: '' });
      toast.error(error.message || 'No se pudo cargar la disponibilidad para esta fecha.');
      return []; // Devuelve array vacío en caso de error
    } finally {
        setLoading(false); // Finaliza la carga
    }
  };

  // Generador de opciones de tiempo (modificado para recibir parámetros)
  const generateTimeOptions = (selectedDateStr: string, startStr: string, endStr: string): string[] => {
    if (!startStr || !endStr || !selectedDateStr) return [];

    const now = new Date();
    const currentLocalISODate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    const isToday = selectedDateStr === currentLocalISODate;

    // Parsear horas de inicio y fin
    let startHour = parseInt(startStr.split(':')[0], 10);
    let startMinute = parseInt(startStr.split(':')[1], 10);
    const endHour = parseInt(endStr.split(':')[0], 10);
    const endMinute = parseInt(endStr.split(':')[1], 10);

    // Ajustar hora de inicio si es hoy (permitir reservar con 1 hora de antelación)
    if (isToday) {
      const minAllowedTime = new Date(now.getTime() + 60 * 60 * 1000); // Ahora + 1 hora
      let minHour = minAllowedTime.getHours();
      let minMinute = minAllowedTime.getMinutes();

      // Redondear hacia arriba al próximo intervalo de 30 min
      if (minMinute > 0 && minMinute <= 30) {
        minMinute = 30;
      } else if (minMinute > 30) {
        minMinute = 0; // Pasa a la siguiente hora
        minHour += 1;
      } // Si es 0, se queda en 0

      // Comparar y ajustar la hora/minuto de inicio del rango
      if (minHour > startHour || (minHour === startHour && minMinute > startMinute)) {
        startHour = minHour;
        startMinute = minMinute;
      }
    }

    // Crear objetos Date para comparar (usando una fecha base arbitraria, solo importan las horas/minutos)
    const baseDate = "1970-01-01T";
    const startTime = new Date(`${baseDate}${String(startHour).padStart(2, '0')}:${String(startMinute).padStart(2, '0')}:00Z`);
    const endTime = new Date(`${baseDate}${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}:00Z`);

    const options: string[] = [];
    const interval = 30 * 60 * 1000; // 30 minutos en milisegundos

    let currentTime = startTime.getTime();

    while (currentTime < endTime.getTime()) { // Usar < para no incluir la hora de fin exacta si es :00 o :30
      const date = new Date(currentTime);
      const hours = date.getUTCHours().toString().padStart(2, '0');
      const minutes = date.getUTCMinutes().toString().padStart(2, '0');
      options.push(`${hours}:${minutes}`);
      currentTime += interval;
    }

    console.log("Generated time options:", options); // Debug
    return options;
  };

  // Estado para las opciones de tiempo
  const [timeOptions, setTimeOptions] = useState<string[]>([]);

  // Efecto para actualizar las opciones de tiempo cuando cambia la fecha seleccionada
  useEffect(() => {
    if (selectedDate) {
      fetchAvailabilityAndGenerateTimes(selectedDate).then(options => {
        setTimeOptions(options);
        // Si la hora seleccionada previamente ya no es válida, deseleccionarla
        if (selectedTime && !options.includes(selectedTime)) {
          setSelectedTime('');
        }
      });
    } else {
      setTimeOptions([]); // Limpiar opciones si no hay fecha
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]); // Dependencia: selectedDate


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-100 relative overflow-hidden">
      {/* Decoraciones */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-sky-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      </div>

      {/* --- Evaluación Inicial --- */}
      <AnimatePresence>
        {showAssessment && (
          <motion.div
            key="assessment-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/95 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-blue-100 overflow-hidden"
            >
              {/* Barra de Progreso */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gray-200">
                <motion.div
                  className="h-full bg-blue-600"
                  initial={{ width: '0%' }}
                  animate={{
                    width:
                      assessmentStage === 'support_choice'
                        ? '25%' // Progreso fijo para la primera pregunta
                        : `${((currentStep * 2 + (Object.keys(assessmentResponses).length > 1 ? 2: 1)) / (currentQuestions.length + 1)) * 100}%`, // Progreso basado en preguntas respondidas
                       // : `${25 + (currentStep / Math.ceil(currentQuestions.length / 2)) * 75}%`, // Progreso más lineal por paso
                  }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                />
              </div>

              <div className="p-6 sm:p-8">
                <div className="text-center mb-6">
                   {/* Icono y Título */}
                   <motion.div className="w-12 h-12 mx-auto mb-3 relative">
                    <div className="absolute inset-0 bg-blue-100 rounded-full blur-xl opacity-50" />
                    <div className="relative bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full w-full h-full flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                  </motion.div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">Evaluación Inicial</h3>
                   {/* Indicador de Paso */}
                   {assessmentStage === 'specific' && (
                       <p className="text-xs sm:text-sm text-gray-500 mt-1">
                         Paso {currentStep + 1} de {Math.ceil(currentQuestions.length / 2)}
                       </p>
                   )}
                </div>

                {/* Contenido de Preguntas */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={assessmentStage === 'support_choice' ? 'stage-choice' : `stage-specific-${currentStep}`}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                    >
                      {/* Mostrar preguntas del paso actual */}
                      {currentQuestions
                        .slice(currentStep * 2, (currentStep + 1) * 2)
                        .map((q) => (
                          <motion.div
                            key={q.id} // Clave única para cada pregunta
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }} // Pequeño delay para efecto escalonado
                            className="bg-blue-50/50 p-4 sm:p-5 rounded-xl border border-blue-100"
                          >
                            <h4 className="text-base sm:text-lg font-medium text-gray-800 mb-3">{q.text}</h4>
                            {/* Opciones para tipo de apoyo */}
                            {q.id === 'support_choice' ? (
                              <div className="grid gap-2">
                                {q.options.map((option) => (
                                  <motion.button
                                    key={option.value}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleSupportTypeChange(option.value)}
                                    className={`w-full p-3 sm:p-4 rounded-lg flex items-center gap-3 text-left text-sm sm:text-base transition-colors duration-200 ${
                                      assessmentResponses[q.id] === option.value
                                        ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-300'
                                        : 'bg-white hover:bg-blue-50 text-gray-700 border border-gray-200'
                                    }`}
                                  >
                                    <div
                                      className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 ${
                                        assessmentResponses[q.id] === option.value
                                          ? 'border-white bg-white'
                                          : 'border-blue-400 bg-white group-hover:border-blue-500' // Cambio en hover del padre
                                      }`}
                                    >
                                      {assessmentResponses[q.id] === option.value && (
                                        <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-blue-600" />
                                      )}
                                    </div>
                                    <span className="flex-1">{option.label}</span>
                                  </motion.button>
                                ))}
                              </div>
                            ) : (
                              // Input tipo Rango para otras preguntas
                              <div className="space-y-3">
                                <input
                                  type="range"
                                  min="0"
                                  max={q.max} // Máximo del rango
                                  value={assessmentResponses[q.id] || 0} // Valor actual o 0
                                  onChange={(e) =>
                                    setAssessmentResponses((prev) => ({
                                      ...prev,
                                      [q.id]: parseInt(e.target.value, 10), // Guardar como número
                                    }))
                                  }
                                  className="w-full h-2 bg-blue-100 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-300 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:rounded-full [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-none"
                                />
                                {/* Etiquetas para el rango */}
                                <div className="flex justify-between text-xs text-gray-600 px-1">
                                  {q.section === 'diagnostic' ? (
                                    <>
                                      <span>Nunca</span>
                                      <span>Rara vez</span>
                                      <span>A veces</span>
                                      <span>Frecuente</span>
                                      <span>Siempre</span>
                                    </>
                                  ) : ( /* Asumiendo 'goals' */
                                    <>
                                      <span>Nada</span>
                                      <span>Poco</span>
                                      <span>Medio</span>
                                      <span>Mucho</span>
                                      <span>Total</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            )}
                          </motion.div>
                        ))}
                    </motion.div>
                 </AnimatePresence>


                {/* Botones de Navegación */}
                <div className="flex flex-col sm:flex-row justify-between mt-8 pt-6 border-t border-gray-100 gap-3">
                  {assessmentStage === 'specific' && ( // Mostrar Atrás solo en pasos específicos
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handlePreviousStep}
                      className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors order-2 sm:order-1 text-sm font-medium"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Atrás
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleNextStep}
                    // Deshabilitar si es la primera pantalla y no se ha seleccionado tipo
                    // O si es una pregunta de rango y no se ha movido (opcional, podría empezar en 0)
                    disabled={loading || (assessmentStage === 'support_choice' && !selectedSupportType)}
                    className={`px-5 py-2.5 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors order-1 sm:order-2 ${assessmentStage === 'specific' ? '' : 'sm:ml-auto'} disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium`}
                  >
                    {/* Texto del botón cambia según la etapa y paso */}
                    {assessmentStage === 'support_choice'
                      ? (<>Continuar <ArrowRight className="w-4 h-4" /></>)
                      : currentStep < Math.ceil(currentQuestions.length / 2) - 1
                      ? (<>Siguiente <ArrowRight className="w-4 h-4" /></>)
                      : (<>Finalizar Evaluación <Check className="w-4 h-4" /> </>)}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Pantalla de Diagnóstico --- */}
      <AnimatePresence>
        {showDiagnosis && diagnosisData && ( // Asegurar que hay datos
           <motion.div
           key="diagnosis-modal"
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           className="fixed inset-0 bg-white/95 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6"
         >
           <motion.div
             initial={{ scale: 0.95, y: 20 }}
             animate={{ scale: 1, y: 0 }}
             exit={{ scale: 0.95, y: 20, opacity: 0 }}
             transition={{ duration: 0.3 }}
             className="relative w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-blue-100 overflow-hidden"
           >
             <div className="p-6 sm:p-8">
               {/* Encabezado */}
               <div className="text-center mb-6">
                 <motion.div className="w-12 h-12 mx-auto mb-3 relative">
                   <div className="absolute inset-0 bg-blue-100 rounded-full blur-xl opacity-50" />
                   <div className="relative bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full w-full h-full flex items-center justify-center">
                     <Sparkles className="w-6 h-6 text-white" />
                   </div>
                 </motion.div>
                 <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">Tu Diagnóstico Inicial</h3>
                 <p className="text-xs sm:text-sm text-gray-500 mt-1 capitalize">
                    Resultados para apoyo {diagnosisData?.support_choice || 'desconocido'}
                 </p>
               </div>

               {/* Contenido del Diagnóstico */}
               <div className="space-y-6">
                 {/* Diagnóstico General */}
                 <motion.div
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: 0.1 }}
                   className="bg-blue-50/50 p-4 sm:p-5 rounded-xl border border-blue-100"
                 >
                   <h4 className="text-base sm:text-lg font-medium text-gray-800 mb-2">Diagnóstico General</h4>
                   <p className="text-sm sm:text-base text-gray-700">{diagnosisData.diagnosis || 'Análisis no disponible.'}</p>
                   {diagnosisData.severity && (
                     <p className="text-xs sm:text-sm text-gray-500 mt-2 font-medium">
                       Nivel de severidad identificado:{' '}
                       <span
                         className={`font-semibold ${
                           diagnosisData.severity === 'high' ? 'text-red-600'
                           : diagnosisData.severity === 'moderate' ? 'text-yellow-600'
                           : 'text-green-600'
                         }`}
                       >
                         {diagnosisData.severity.charAt(0).toUpperCase() + diagnosisData.severity.slice(1)}
                       </span>
                     </p>
                   )}
                 </motion.div>

                 {/* Métricas Detalladas */}
                 {diagnosisData.metrics && diagnosisData.metrics.length > 0 && (
                   <motion.div
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: 0.2 }}
                     className="bg-blue-50/50 p-4 sm:p-5 rounded-xl border border-blue-100"
                   >
                     <h4 className="text-base sm:text-lg font-medium text-gray-800 mb-4">Análisis Detallado por Área</h4>
                     <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 place-items-center">
                       {diagnosisData.metrics.map((metric, index) => (
                         <div key={index} className="flex flex-col items-center text-center">
                           <div
                             className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl border-4 shadow-sm ${
                               metric.score >= 75 ? 'bg-red-500 border-red-300'
                               : metric.score >= 40 ? 'bg-yellow-500 border-yellow-300'
                               : 'bg-green-500 border-green-300'
                             }`}
                           >
                             {metric.score}%
                           </div>
                           <p className="text-xs sm:text-sm text-gray-700 mt-2 font-medium">{metric.label}</p>
                         </div>
                       ))}
                     </div>
                   </motion.div>
                 )}

                 {/* Recomendaciones */}
                 {diagnosisData.recommendations && diagnosisData.recommendations.length > 0 && (
                   <motion.div
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: 0.3 }}
                     className="bg-blue-50/50 p-4 sm:p-5 rounded-xl border border-blue-100"
                   >
                     <h4 className="text-base sm:text-lg font-medium text-gray-800 mb-2">Recomendaciones Sugeridas</h4>
                     <ul className="list-disc pl-5 text-sm sm:text-base text-gray-700 space-y-1.5">
                       {diagnosisData.recommendations.map((rec, idx) => (
                         <li key={idx}>{rec}</li>
                       ))}
                     </ul>
                     {diagnosisData.sessionsNeeded && (
                        <p className="text-xs sm:text-sm text-gray-500 mt-3 pt-3 border-t border-blue-100">
                          Número de sesiones recomendadas inicialmente: {diagnosisData.sessionsNeeded}
                        </p>
                     )}
                   </motion.div>
                 )}
               </div>

               {/* Botón para Continuar */}
               <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                 <motion.button
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   onClick={handleNextFromDiagnosis}
                   className="px-5 py-2.5 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors text-sm font-medium"
                 >
                   Continuar al Siguiente Paso <ArrowRight className="w-4 h-4" />
                 </motion.button>
               </div>
             </div>
           </motion.div>
         </motion.div>
        )}
      </AnimatePresence>

      {/* --- Configuración de Terapia (Crear/Unirse) --- */}
      <AnimatePresence>
        {showTherapySetup && (
          <motion.div
            key="therapy-setup-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/90 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative bg-white p-6 rounded-2xl shadow-xl w-full max-w-md border border-gray-100"
            >
              {/* Botón Cerrar (opcional) */}
               <button
                 onClick={() => setShowTherapySetup(false)} // O quizás volver al diagnóstico
                 className="absolute top-3 right-3 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
               >
                 <X className="w-5 h-5" />
               </button>

               {/* Título y Descripción */}
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2 capitalize">
                Configura tu Terapia {tipoTerapia}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mb-6">
                {tipoTerapia === 'pareja'
                    ? 'Crea una nueva terapia de pareja o únete a la de tu compañero/a.'
                    : 'Crea una nueva terapia familiar o únete usando un código de invitación.'}
              </p>

              <div className="space-y-6">
                 {/* Sección Crear Nueva Terapia */}
                <div className="bg-gray-50 p-4 sm:p-5 rounded-xl border border-gray-100">
                  <h4 className="text-base sm:text-lg font-medium text-gray-800 mb-4">Crear Nueva Terapia</h4>
                  {/* Campos específicos para Familiar */}
                  {tipoTerapia === 'familiar' && (
                    <div className="space-y-3 mb-4">
                      <input
                        type="text"
                        value={familyName}
                        onChange={(e) => setFamilyName(e.target.value)}
                        placeholder="Nombre de la familia (Ej: Familia Pérez)"
                        className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all text-sm sm:text-base"
                        disabled={loading}
                      />
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all text-sm sm:text-base appearance-none" // appearance-none para estilo custom
                        disabled={loading}
                      >
                        <option value="" disabled>Selecciona tu rol en la familia</option>
                        {familyRoles.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  {/* Botón Crear Terapia */}
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={async () => {
                      // Validaciones
                      if (!tipoTerapia) return toast.error('Error interno: Tipo de terapia no definido.');
                      if (tipoTerapia === 'familiar' && (!familyName || !selectedRole)) {
                        return toast.error('El nombre de la familia y tu rol son necesarios.');
                      }
                      try {
                        setLoading(true);
                        // Llamada a la API para crear
                        const newTherapy = await createTherapy({
                          tipo: tipoTerapia,
                          nombre_familia: tipoTerapia === 'familiar' ? familyName : undefined,
                          rol: tipoTerapia === 'familiar' ? selectedRole : undefined,
                        });
                        setTerapiaId(newTherapy.id); // Guardar ID de la terapia creada
                        toast.success('¡Terapia creada con éxito!');

                        // Generar invitación automáticamente si es pareja o familiar
                        if (tipoTerapia === 'pareja' || tipoTerapia === 'familiar') {
                            const inviteResponse = await generateInvitation(newTherapy.id);
                            setInvitationLink(inviteResponse.enlace); // Guardar enlace para mostrarlo
                             toast.success('Enlace de invitación generado. Compártelo.');
                        }

                        setShowTherapySetup(false);
                        setShowPlantSelection(true); // Ir a seleccionar planta/árbol

                      } catch (error: any) {
                        console.error('Error creando terapia:', error);
                        toast.error(error.message || 'No se pudo crear la terapia. Inténtalo de nuevo.');
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading || (tipoTerapia === 'familiar' && (!familyName || !selectedRole))} // Deshabilitar si faltan datos familiares
                    className="w-full px-4 py-2 sm:py-3 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm sm:text-base font-medium"
                  >
                    {loading ? <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Plus className="w-4 h-4 sm:w-5 sm:h-5" />}
                    Crear Terapia
                  </motion.button>
                  {/* Mostrar enlace de invitación si se generó */}
                  {invitationLink && (
                     <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                        <p className="text-xs sm:text-sm text-gray-700 mb-1">
                            Comparte este enlace con los otros miembros:
                         </p>
                        <input
                            type="text"
                            readOnly
                            value={invitationLink}
                            className="w-full p-2 text-xs bg-white border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 break-all"
                            onClick={(e) => (e.target as HTMLInputElement).select()} // Seleccionar al hacer clic
                        />
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(invitationLink);
                                toast.success('¡Enlace copiado!');
                            }}
                            className="mt-2 text-xs text-blue-600 hover:underline"
                        >
                            Copiar enlace
                        </button>
                    </div>
                  )}
                </div>

                 {/* Sección Unirse a Terapia Existente */}
                 <div className="relative text-center my-4">
                    <span className="absolute left-0 top-1/2 w-full h-px bg-gray-200"></span>
                    <span className="relative bg-white px-2 text-xs text-gray-500 z-10">O si ya te invitaron</span>
                 </div>

                <div className="bg-gray-50 p-4 sm:p-5 rounded-xl border border-gray-100">
                  <h4 className="text-base sm:text-lg font-medium text-gray-800 mb-4">Unirse a una Terapia</h4>
                  <div className="space-y-3">
                    {/* Campo para Token */}
                    <input
                      type="text"
                      value={joinToken}
                      onChange={(e) => setJoinToken(e.target.value)}
                      placeholder="Pega el código o enlace de invitación aquí"
                      className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all text-sm sm:text-base"
                      disabled={loading}
                    />
                    {/* Selección de Rol para Familiar al Unirse */}
                    {tipoTerapia === 'familiar' && (
                      <select
                        value={joinRole}
                        onChange={(e) => setJoinRole(e.target.value)}
                        className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all text-sm sm:text-base appearance-none"
                        disabled={loading}
                      >
                        <option value="" disabled>Selecciona tu rol al unirte</option>
                        {familyRoles.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    )}
                    {/* Botón Unirse */}
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={async () => {
                        // Extraer token si pegan el enlace completo
                        let tokenToUse = joinToken;
                        if (joinToken.includes('/invitacion/')) {
                           tokenToUse = joinToken.substring(joinToken.lastIndexOf('/') + 1);
                        }

                        // Validaciones
                        if (!tokenToUse) return toast.error('Ingresa el código o enlace de invitación.');
                        if (tipoTerapia === 'familiar' && !joinRole) {
                          return toast.error('Selecciona tu rol para unirte a la terapia familiar.');
                        }
                        try {
                          setLoading(true);
                          // Llamada a la API para unirse
                          const response = await joinTherapy({
                            token: tokenToUse,
                            ...(tipoTerapia === 'familiar' && { rol: joinRole }), // Añadir rol solo si es familiar
                          });
                          setTerapiaId(response.terapia_id); // Guardar ID de la terapia a la que se unió
                          setIsJoinedMember(true); // Marcar como miembro que se unió
                          toast.success('¡Te has unido a la terapia!');
                          setJoinToken(''); // Limpiar campo
                          setJoinRole(''); // Limpiar rol

                          setShowTherapySetup(false);
                          // Como miembro que se une, ir directo al dashboard (no selecciona planta ni agenda sesión)
                          navigate('/dashboard', { state: { terapiaId: response.terapia_id } });

                        } catch (error: any) {
                          console.error('Error uniéndose a terapia:', error);
                          toast.error(error.message || 'No se pudo unir a la terapia. Verifica el código.');
                        } finally {
                          setLoading(false);
                        }
                      }}
                      disabled={loading || !joinToken || (tipoTerapia === 'familiar' && !joinRole)} // Deshabilitar si falta token o rol familiar
                      className="w-full px-4 py-2 sm:py-3 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm sm:text-base font-medium"
                    >
                      {loading ? <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Users className="w-4 h-4 sm:w-5 sm:h-5" />}
                      Unirse a Terapia
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Selección de Planta / Árbol --- */}
      <AnimatePresence>
        {showPlantSelection && tipoTerapia && ( // Solo mostrar si hay un tipo de terapia definido
          <motion.div
            key="plant-selection-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/90 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative bg-white p-6 rounded-2xl shadow-xl w-full max-w-lg border border-gray-100" // Ajustado max-w
            >
               {/* Botón Cerrar (opcional) */}
               <button
                 onClick={() => {
                    setShowPlantSelection(false); // O volver a config terapia
                    setPlantName(''); // Limpiar el nombre al cerrar
                    setSelectedPlantType(''); // Limpiar la selección de planta
                  }}
                 className="absolute top-3 right-3 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
               >
                 <X className="w-5 h-5" />
               </button>

              {/* Título y Descripción */}
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">
                Elige tu {tipoTerapia === 'familiar' ? 'Árbol Familiar' : tipoTerapia === 'pareja' ? 'Planta de Pareja' : 'Planta Personal'}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mb-6">
                Selecciona el diseño que representará vuestro crecimiento {tipoTerapia === 'familiar' ? 'familiar' : tipoTerapia === 'pareja' ? 'en pareja' : 'personal'}.
              </p>

              {/* Input para nombre personalizado de la planta */}
              <div className="mb-4">
                <label htmlFor="plant-name" className="block text-sm font-medium text-gray-700 mb-1">Nombre personalizado (opcional)</label>
                <input
                  id="plant-name"
                  type="text"
                  value={plantName}
                  onChange={(e) => setPlantName(e.target.value)}
                  placeholder={`Nombra tu ${tipoTerapia === 'familiar' ? 'árbol' : 'planta'}`}
                  maxLength={30}
                  className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all text-sm sm:text-base"
                />
                <p className="text-xs text-gray-500 mt-1">{plantName.length}/30 caracteres</p>
              </div>
              
              {/* Grid de Selección */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                 {/* Mapear sobre las plantas/árboles del tipo de terapia actual */}
                 {(plantTypes[tipoTerapia] || []).map((plant) => ( // Asegura que plantTypes[tipoTerapia] exista
                  <motion.button
                    key={plant.name}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedPlantType(plant.name)} // Guarda el nombre/identificador de la planta
                    className={`p-3 sm:p-4 rounded-xl flex flex-col items-center gap-2 transition-all duration-200 text-center border ${
                      selectedPlantType === plant.name
                        ? 'bg-blue-600 text-white shadow-lg border-blue-700 ring-2 ring-blue-300'
                        : 'bg-white hover:bg-blue-50 text-gray-700 border-gray-200 hover:shadow-md hover:border-blue-200'
                    }`}
                  >
                     {/* Imagen */}
                    <img
                      src={plant.image}
                      alt={plant.name}
                      className={`w-16 h-16 sm:w-20 sm:h-20 object-contain mb-2 transition-filter duration-200 ${
                        selectedPlantType === plant.name ? 'filter brightness-0 invert' : '' // Invertir colores si está seleccionada
                      }`}
                    />
                    {/* Nombre */}
                    <span className="text-xs sm:text-sm font-medium">{plant.name}</span>
                    {/* Indicador de Selección (Check) */}
                    <div
                      className={`mt-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                        selectedPlantType === plant.name ? 'border-white bg-white' : 'border-blue-300 bg-white'
                      }`}
                    >
                      {selectedPlantType === plant.name && (
                        <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-blue-600" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Botón de Confirmación */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={async () => { // <--- Manejador onClick actualizado
                  if (!selectedPlantType) return toast.error('Por favor, selecciona un diseño.');
                  if (!terapiaId) return toast.error('Error: No se encontró el ID de la terapia.'); // Validación crucial

                  try {
                    setLoading(true);
                    // --- USA LA FUNCIÓN DEL SERVICIO API ---
                    await selectPlant(terapiaId, selectedPlantType, plantName || undefined);
                    // --- FIN DE LA LLAMADA API ---

                    toast.success(`${tipoTerapia === 'familiar' ? 'Árbol' : 'Planta'} seleccionado con éxito!`);
                    setShowPlantSelection(false); // Ocultar modal de selección
                    setPlantName(''); // Limpiar el nombre después de seleccionar

                    // Decidir el siguiente paso:
                    // Si NO es un miembro que se unió (es el creador), mostrar agenda
                    if (!isJoinedMember) {
                      setShowSessionSetup(true); // Mostrar modal para agendar sesión gratuita
                    } else {
                      // Si es un miembro que se unió, ya no necesita agendar, ir al dashboard
                      navigate('/dashboard', { state: { terapiaId } });
                    }

                  } catch (error: any) {
                    console.error('Error seleccionando planta (componente):', error);
                    // Muestra el error específico del backend si está disponible
                    toast.error(error.response?.data?.error || error.message || 'Error al guardar la selección.');
                  } finally {
                    setLoading(false);
                  }
                }}
                disabled={!selectedPlantType || loading} // Deshabilitado si no hay selección o está cargando
                className="w-full mt-8 px-4 py-2 sm:py-3 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm sm:text-base font-medium"
              >
                {loading ? <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Check className="w-4 h-4 sm:w-5 sm:h-5" />}
                Confirmar Selección
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Programar Sesión Gratuita --- */}
      <AnimatePresence>
         {/* Mostrar solo si se debe agendar y NO es un miembro que se unió */}
        {showSessionSetup && !isJoinedMember && (
          <motion.div
            key="session-setup-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/90 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative bg-white p-6 rounded-2xl shadow-xl w-full max-w-md border border-gray-100"
            >
               {/* Botón Cerrar (opcional, podría llevar al dashboard saltando) */}
               <button
                 onClick={() => {
                    setShowSessionSetup(false);
                    navigate('/dashboard', { state: { terapiaId } }); // Ir al dashboard si cierra
                 }}
                 className="absolute top-3 right-3 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
               >
                 <X className="w-5 h-5" />
               </button>

               {/* Título y Descripción */}
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">Programa tu Sesión Inicial Gratuita</h3>
              <p className="text-xs sm:text-sm text-gray-500 mb-6">
                Elige una fecha y hora convenientes para tu primera sesión de 30 minutos sin costo.
              </p>

              <div className="space-y-6">
                 {/* Selector de Fecha */}
                <div>
                  <label htmlFor="session-date" className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                  <input
                    id="session-date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedTime(''); // Resetear hora al cambiar fecha
                      // La disponibilidad se carga con el useEffect que depende de selectedDate
                    }}
                    // Establecer fecha mínima como hoy
                    min={new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split("T")[0]}
                    className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all disabled:bg-gray-100 text-sm sm:text-base"
                    disabled={loading}
                  />
                </div>

                 {/* Selector de Hora (mostrado si hay fecha y opciones) */}
                {selectedDate && (
                  <div>
                    <label htmlFor="session-time" className="block text-sm font-medium text-gray-700 mb-1">Hora Disponible</label>
                    <select
                      id="session-time"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all disabled:bg-gray-100 text-sm sm:text-base appearance-none"
                      disabled={loading || timeOptions.length === 0} // Deshabilitado si carga o no hay opciones
                    >
                      <option value="" disabled>
                         {loading ? 'Cargando horarios...' : timeOptions.length === 0 ? 'No hay horarios disponibles' : 'Selecciona una hora'}
                      </option>
                      {/* Mapear opciones de tiempo generadas */}
                      {timeOptions.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                    {/* Mostrar rango de disponibilidad si existe */}
                    {availabilityRange.start && availabilityRange.end && (
                      <p className="text-xs text-gray-500 mt-1">
                        Horarios mostrados entre {availabilityRange.start} y {availabilityRange.end}
                      </p>
                    )}
                  </div>
                )}

                 {/* Botones de Acción */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-4 border-t border-gray-100">
                   {/* Botón Programar */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={async () => {
                      if (!selectedDate || !selectedTime) return toast.error('Selecciona fecha y hora para continuar.');
                      if (!terapiaId) return toast.error('Error: ID de terapia no encontrado.'); // Seguridad

                      try {
                        setLoading(true);
                        // Llamada a la API para programar
                        const response: ScheduleResponse = await scheduleFreeSession({
                          date: selectedDate,
                          time: selectedTime,
                          terapia_id: terapiaId, // Enviar ID de la terapia actual
                        });
                        toast.success('¡Sesión gratuita programada con éxito!');
                        setShowSessionSetup(false); // Ocultar modal
                        // Navegar al dashboard pasando el ID de la terapia
                        navigate('/dashboard', { state: { terapiaId: response.session?.terapia_id || terapiaId } });
                      } catch (error: any) {
                        console.error('Error programando sesión:', error);
                        toast.error(error.message || 'No se pudo programar la sesión. Intenta con otro horario.');
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading || !selectedDate || !selectedTime} // Deshabilitado si falta fecha/hora o carga
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm sm:text-base font-medium"
                  >
                    {loading ? <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />}
                    Programar
                  </motion.button>
                   {/* Botón Saltar */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setShowSessionSetup(false); // Ocultar modal
                      navigate('/dashboard', { state: { terapiaId } }); // Ir al dashboard sin agendar
                      toast('Puedes programar tu sesión inicial más tarde desde el dashboard.', { icon: '💡'});
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors text-sm sm:text-base font-medium"
                    disabled={loading}
                  >
                    Saltar por ahora <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div> // Cierre del div principal
  );
};

export default SetupPage;