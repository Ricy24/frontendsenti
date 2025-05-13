// src/pages/Setup/index.tsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import moment from 'moment';

// --- API Imports (Restaurados del original) ---
import {
  submitInitialAssessment,
  createTherapy,
  joinTherapy,
  generateInvitation,
  getPsychologistAvailability,
  createCalendarEvent,
  selectPlant,
} from '../../services/api'; // Asegúrate que la ruta sea correcta

// --- Componentes ---
import AssessmentModal from './components/AssessmentModal';
import DiagnosisModal from './components/DiagnosisModal';
import TherapySetupModal from './components/TherapySetupModal';
import PlantSelectionModal from './components/PlantSelectionModal';
import SessionSetupModal from './components/SessionSetupModal';

// --- Tipos (Restaurados del original) ---
import { DiagnosisData, Therapy, Question, PlantType, FamilyRole } from './components/types'; // Asegúrate que la ruta sea correcta

// --- Interfaces Inline (Restauradas del original) ---
interface Psychologist { id: number; nombre: string; }
interface AvailabilitySlot { psychologist: Psychologist; slots: string[]; }
interface DetailedAvailabilityResponse { available_slots: AvailabilitySlot[]; }
interface CalendarEventResponse { id: string | number; terapia_id?: number; }

// --- Interfaz para el estado guardado (Añadida para persistencia) ---
interface SetupProgressState {
  currentStage: 'assessment' | 'diagnosis' | 'therapy_config' | 'plant_selection' | 'session_schedule' | 'complete';
  assessmentResponses?: Record<string, any>;
  selectedSupportType?: string | null;
  diagnosisData?: DiagnosisData | null;
  tipoTerapia?: 'individual' | 'pareja' | 'familiar' | '';
  terapiaId?: number | null;
  isJoinedMember?: boolean;
  familyName?: string;
  selectedRole?: string;
  selectedPlantType?: string;
}

const SetupPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // --- Claves para localStorage ---
  const SETUP_PROGRESS_KEY = 'setupProgress';
  const SETUP_COMPLETE_KEY = 'setupComplete';
  const TERAPIA_ID_KEY = 'terapiaId'; // Clave para guardar ID final

  // --- Estados Persistentes ---
  const [currentStage, setCurrentStage] = useState<SetupProgressState['currentStage']>('assessment');
  const [assessmentResponses, setAssessmentResponses] = useState<Record<string, any>>({});
  const [selectedSupportType, setSelectedSupportType] = useState<string | null>(null);
  const [diagnosisData, setDiagnosisData] = useState<DiagnosisData | null>(null);
  const [tipoTerapia, setTipoTerapia] = useState<'individual' | 'pareja' | 'familiar' | ''>('');
  const [terapiaId, setTerapiaId] = useState<number | null>(null);
  const [isJoinedMember, setIsJoinedMember] = useState(false);
  const [familyName, setFamilyName] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedPlantType, setSelectedPlantType] = useState('');

  // --- Estados de UI y Transitorios ---
  const [assessmentStage, setAssessmentStage] = useState<'support_choice' | 'specific'>('support_choice');
  const [currentStep, setCurrentStep] = useState(0);
  const [invitationLink, setInvitationLink] = useState('');
  const [joinToken, setJoinToken] = useState('');
  const [joinRole, setJoinRole] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedPsychologistId, setSelectedPsychologistId] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]); // Usa la interfaz restaurada
  const [loading, setLoading] = useState(false);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // --- Constantes (Restauradas del original) ---
  const familyRoles: FamilyRole[] = [ { value: 'padre', label: 'Padre' }, { value: 'madre', label: 'Madre' }, { value: 'hijo', label: 'Hijo' }, { value: 'hija', label: 'Hija' }, { value: 'otro', label: 'Otro' }, ];
  const plantTypes: Record<'individual' | 'pareja' | 'familiar', PlantType[]> = { individual: [ { name: 'Cactus', image: '/SVG/planta1.svg' }, { name: 'Suculenta', image: '/SVG/planta2.svg' }, { name: 'Helecho', image: '/SVG/planta3.svg' }, ], pareja: [ { name: 'Rosa', image: '/SVG/planta4.svg' }, { name: 'Lavanda', image: '/SVG/planta5.svg' }, { name: 'Girasol', image: '/SVG/planta1.svg' }, ], familiar: [ { name: 'Roble', image: '/SVG/arboles/arbol1.webp' }, { name: 'Pino', image: '/SVG/arboles/arbol2.webp' }, { name: 'Cerezo', image: '/SVG/arboles/arbol3.webp' }, ], };
  const supportTypeQuestion: Question = { id: 'support_choice', text: '¿Qué tipo de apoyo emocional o de bienestar te gustaría explorar?', options: [ { value: 'personal', label: 'Apoyo Personal (Crecimiento y manejo de emociones)' }, { value: 'couple', label: 'Apoyo en Pareja (Mejorar la comunicación y conexión)' }, { value: 'family', label: 'Apoyo Familiar (Fortalecer vínculos y resolver conflictos)' }, ], section: 'support_choice', };
  const supportSpecificQuestions: Record<string, Question[]> = { personal: [ { id: 'p1', text: '¿Con qué frecuencia sientes que tus emociones te abruman?', max: 4, section: 'diagnostic' }, { id: 'p2', text: '¿Con qué frecuencia sientes que no puedes resolver tus problemas sin ayuda?', max: 4, section: 'diagnostic' }, { id: 'p3', text: '¿Con qué frecuencia evitas actividades por falta de motivación?', max: 4, section: 'diagnostic' }, { id: 'pg1', text: '¿Qué tan importante es aprender técnicas para manejar el estrés?', max: 4, section: 'goals' }, { id: 'pg2', text: '¿Qué tan importante es mejorar tu autoestima?', max: 4, section: 'goals' }, { id: 'pg3', text: '¿Qué tan importante es desarrollar habilidades para resolver problemas?', max: 4, section: 'goals' }, ], couple: [ { id: 'c1', text: '¿Con qué frecuencia hay desacuerdos en tu relación?', max: 4, section: 'diagnostic' }, { id: 'c2', text: '¿Con qué frecuencia sientes que la comunicación con tu pareja es insuficiente?', max: 4, section: 'diagnostic' }, { id: 'c3', text: '¿Con qué frecuencia experimentas desconexión emocional con tu pareja?', max: 4, section: 'diagnostic' }, { id: 'cg1', text: '¿Qué tan importante es mejorar la comunicación en tu relación?', max: 4, section: 'goals' }, { id: 'cg2', text: '¿Qué tan importante es fortalecer el vínculo emocional con tu pareja?', max: 4, section: 'goals' }, { id: 'cg3', text: '¿Qué tan importante es aprender a gestionar conflictos en pareja?', max: 4, section: 'goals' }, ], family: [ { id: 'f1', text: '¿Con qué frecuencia hay conflictos significativos en tu familia?', max: 4, section: 'diagnostic' }, { id: 'f2', text: '¿Con qué frecuencia sientes que la comunicación en tu familia es deficiente?', max: 4, section: 'diagnostic' }, { id: 'f3', text: '¿Con qué frecuencia sientes que tus necesidades emocionales no son escuchadas?', max: 4, section: 'diagnostic' }, { id: 'fg1', text: '¿Qué tan importante es mejorar la comunicación familiar?', max: 4, section: 'goals' }, { id: 'fg2', text: '¿Qué tan importante es resolver conflictos familiares?', max: 4, section: 'goals' }, { id: 'fg3', text: '¿Qué tan importante es fortalecer los lazos familiares?', max: 4, section: 'goals' }, ], };
  // --- Fin Constantes ---

  // --- Función para Determinar Estado UI (Modificada para persistencia) ---
  const determineUiState = useCallback((progress: SetupProgressState | null) => {
    // ... (lógica igual a la respuesta anterior)
    if (!progress || progress.currentStage === 'assessment') {
      setCurrentStage('assessment');
      setAssessmentResponses(progress?.assessmentResponses || {});
      setSelectedSupportType(progress?.selectedSupportType || null);
      setAssessmentStage(progress?.selectedSupportType ? 'specific' : 'support_choice');
    } else if (progress.currentStage === 'diagnosis') {
      setCurrentStage('diagnosis');
      setDiagnosisData(progress.diagnosisData || null);
    } else if (progress.currentStage === 'therapy_config') {
      setCurrentStage('therapy_config');
      setTipoTerapia(progress.tipoTerapia || '');
      setFamilyName(progress.familyName || '');
      setSelectedRole(progress.selectedRole || '');
    } else if (progress.currentStage === 'plant_selection') {
      setCurrentStage('plant_selection');
      setTerapiaId(progress.terapiaId || null);
      setTipoTerapia(progress.tipoTerapia || '');
      setIsJoinedMember(progress.isJoinedMember || false);
      setSelectedPlantType(progress.selectedPlantType || '');
    } else if (progress.currentStage === 'session_schedule') {
      setCurrentStage('session_schedule');
      setTerapiaId(progress.terapiaId || null);
      setTipoTerapia(progress.tipoTerapia || '');
      setIsJoinedMember(progress.isJoinedMember || false);
      setSelectedPlantType(progress.selectedPlantType || '');
    } else if (progress.currentStage === 'complete') {
      if (progress.terapiaId) {
        console.log("Setup marcado como completo en progreso guardado, asegurando bandera y navegando a dashboard...");
        localStorage.setItem(SETUP_COMPLETE_KEY, 'true');
        localStorage.setItem(TERAPIA_ID_KEY, progress.terapiaId.toString()); // Asegurar ID
        navigate('/dashboard', { replace: true, state: { terapiaId: progress.terapiaId } });
      } else {
         console.warn("Estado 'complete' inválido sin terapiaId. Reiniciando setup.");
         localStorage.removeItem(SETUP_PROGRESS_KEY);
         localStorage.removeItem(SETUP_COMPLETE_KEY);
         localStorage.removeItem(TERAPIA_ID_KEY);
         setCurrentStage('assessment');
      }
    }
    setIsInitializing(false);
  }, [navigate]);

  // --- Cargar Estado al Montar (Modificado para persistencia) ---
  useEffect(() => {
    console.log("SetupPage Montado. Verificando progreso...");
    const savedProgressString = localStorage.getItem(SETUP_PROGRESS_KEY);
    // const isSetupComplete = localStorage.getItem(SETUP_COMPLETE_KEY) === 'true'; // <-- YA NO NECESARIO AQUÍ
    // const terapiaIdFromStorage = localStorage.getItem(TERAPIA_ID_KEY);          // <-- YA NO NECESARIO AQUÍ

    /*
     // --- ELIMINA O COMENTA ESTE BLOQUE IF ---
     // Si ya completó (bandera existe Y hay terapiaId), redirigir a dashboard
     if (isSetupComplete && terapiaIdFromStorage) {
         console.log("Setup ya completo (bandera encontrada). Redirigiendo a dashboard.");
         navigate('/dashboard', { replace: true, state: { terapiaId: parseInt(terapiaIdFromStorage, 10) } });
         setIsInitializing(false);
         return; // Detener ejecución adicional
     }
     // --- FIN DEL BLOQUE A ELIMINAR/COMENTAR ---
     */


    if (savedProgressString) {
      try {
        const savedProgress: SetupProgressState = JSON.parse(savedProgressString);
        console.log("Progreso encontrado para continuar:", savedProgress);
        // Cargar estado persistente para saber DÓNDE continuar dentro del setup
        setAssessmentResponses(savedProgress.assessmentResponses || {});
        setSelectedSupportType(savedProgress.selectedSupportType || null);
        setDiagnosisData(savedProgress.diagnosisData || null);
        setTipoTerapia(savedProgress.tipoTerapia || '');
        setTerapiaId(savedProgress.terapiaId || null);
        setIsJoinedMember(savedProgress.isJoinedMember || false);
        setFamilyName(savedProgress.familyName || '');
        setSelectedRole(savedProgress.selectedRole || '');
        setSelectedPlantType(savedProgress.selectedPlantType || '');
        // Determinar en qué modal empezar basado en el progreso guardado
        determineUiState(savedProgress);
      } catch (error) {
        console.error("Error al parsear progreso guardado:", error);
        localStorage.removeItem(SETUP_PROGRESS_KEY); // Limpiar datos corruptos
        determineUiState(null); // Empezar de cero si hay error
      }
    } else {
      console.log("No se encontró progreso guardado. Iniciando desde el principio.");
      determineUiState(null); // Empezar de cero
    }
    // ¡Importante! Asegúrate de que setIsInitializing(false) se llame al final si no lo hace determineUiState
    // if (!determineUiState sets initializing to false) {
    //    setIsInitializing(false);
    // }
  // }, [determineUiState, navigate]); // Quita navigate si ya no se usa en este useEffect
  }, [determineUiState]); // Dependencia principal es determineUiState

  // --- Guardar Estado en Cambios (Añadido para persistencia) ---
  useEffect(() => {
    if (isInitializing || currentStage === 'complete') return;
    const progressToSave: SetupProgressState = {
      currentStage, assessmentResponses, selectedSupportType, diagnosisData,
      tipoTerapia, terapiaId, isJoinedMember, familyName, selectedRole, selectedPlantType,
    };
    console.log("Guardando progreso:", progressToSave);
    localStorage.setItem(SETUP_PROGRESS_KEY, JSON.stringify(progressToSave));
  }, [
    currentStage, assessmentResponses, selectedSupportType, diagnosisData,
    tipoTerapia, terapiaId, isJoinedMember, familyName, selectedRole,
    selectedPlantType, isInitializing
  ]);

  // --- Función para completar Setup (Añadida para persistencia) ---
  const completeSetupAndNavigate = useCallback((finalTerapiaId: number | null) => {
    if (!finalTerapiaId) {
      console.error("Intentando completar setup sin terapiaId final.");
      toast.error("Ocurrió un error inesperado al finalizar.");
      localStorage.removeItem(SETUP_PROGRESS_KEY);
      localStorage.removeItem(SETUP_COMPLETE_KEY);
      localStorage.removeItem(TERAPIA_ID_KEY);
      // Quizás forzar recarga o reiniciar estado aquí
      // setCurrentStage('assessment'); // Podría ser una opción
      // window.location.reload(); // Opción drástica
      return;
    }
    console.log("Setup completado. Guardando bandera y limpiando progreso.");
    setCurrentStage('complete');
    localStorage.setItem(SETUP_COMPLETE_KEY, 'true');
    localStorage.setItem(TERAPIA_ID_KEY, finalTerapiaId.toString());
    localStorage.removeItem(SETUP_PROGRESS_KEY);
    navigate('/dashboard', {
      replace: true,
      state: { terapiaId: finalTerapiaId, setupJustCompleted: true } // <-- Añadir flag
   });

  }, [navigate]);

  // --- Función getCurrentQuestions (Restaurada del original) ---
  const getCurrentQuestions = () => {
    if (assessmentStage === 'support_choice') return [supportTypeQuestion];
    const type = selectedSupportType as keyof typeof supportSpecificQuestions;
    return type ? supportSpecificQuestions[type] || [] : [];
  };

  // --- Función fetchAvailability (Restaurada/Adaptada) ---
  const fetchAvailabilityForFreeSession = async (date: string) => {
    if (!date) {
      setAvailableSlots([]); setSelectedPsychologistId(null); setSelectedTime(''); return;
    }
    setLoadingAvailability(true);
    try {
      // Usa la función de API importada
      const response: DetailedAvailabilityResponse = await getPsychologistAvailability(date, { detailed: true, free_session_only: true });
      setAvailableSlots(response.available_slots || []);
      setSelectedPsychologistId(null); setSelectedTime('');
    } catch (error: any) {
      console.error('Error obteniendo disponibilidad detallada:', error);
      setAvailableSlots([]); setSelectedPsychologistId(null); setSelectedTime('');
      const errorMsg = error.response?.data?.error || error.message || 'No se pudo cargar la disponibilidad.';
      if (!errorMsg.toLowerCase().includes('no hay') && !errorMsg.toLowerCase().includes('no availability')) {
          toast.error(errorMsg);
      }
    } finally {
      setLoadingAvailability(false);
    }
  };

  // --- useEffect para Cargar Disponibilidad (Restaurado/Adaptado) ---
   useEffect(() => {
    if (currentStage === 'session_schedule' && selectedDate && !isJoinedMember) { // Solo cargar si es el creador y está en la etapa correcta
      fetchAvailabilityForFreeSession(selectedDate);
    } else if (!selectedDate) {
        setAvailableSlots([]); setSelectedPsychologistId(null); setSelectedTime('');
    }
  }, [selectedDate, currentStage, isJoinedMember]); // Añadir currentStage e isJoinedMember

  // --- Handlers de Transición (Modificados para usar setCurrentStage y API importadas) ---

  const handleAssessmentSubmit = async () => {
    setLoading(true);
    try {
      // Usa la función de API importada
      const response: DiagnosisData = await submitInitialAssessment({ responses: assessmentResponses });
      setDiagnosisData(response);
      setCurrentStage('diagnosis');
    } catch (error: any) {
      toast.error(error.message || 'Error al enviar evaluación.');
    } finally {
      setLoading(false);
    }
  };

  const handleDiagnosisNext = () => {
    if (!diagnosisData) return;
    const choice = diagnosisData.support_choice;
    if (choice === 'personal') {
      setTipoTerapia('individual');
      setLoading(true);
      // Usa la función de API importada
      createTherapy({ tipo: 'individual' })
        .then((newTherapy: Therapy) => {
          setTerapiaId(newTherapy.id);
          setCurrentStage('plant_selection');
        })
        .catch((error: any) => {
          toast.error(error.message || 'Error al iniciar terapia individual.');
          // No avanzar de etapa si falla
        })
        .finally(() => setLoading(false));
    } else {
        const therapyType = choice === 'couple' ? 'pareja' : 'familiar';
        setTipoTerapia(therapyType);
        setCurrentStage('therapy_config');
    }
  };

  const handleCreateTherapy = async () => {
    if (!tipoTerapia) return toast.error('Tipo de terapia no definido.');
    if (tipoTerapia === 'familiar' && (!familyName || !selectedRole)) return toast.error('Nombre de familia y rol requeridos.');
    setLoading(true);
    try {
      // Usa la función de API importada
      const newTherapy = await createTherapy({ tipo: tipoTerapia, nombre_familia: familyName || undefined, rol: selectedRole || undefined });
      setTerapiaId(newTherapy.id); toast.success('¡Terapia creada!');
      if (tipoTerapia !== 'individual') {
        // Usa la función de API importada
        const inviteResponse = await generateInvitation(newTherapy.id);
        setInvitationLink(inviteResponse.enlace); toast.success('Enlace de invitación generado.');
      }
      setCurrentStage('plant_selection');
    } catch (error: any) {
      toast.error(error.message || 'No se pudo crear la terapia.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinTherapy = async () => {
    let tokenToUse = joinToken.includes('/') ? joinToken.substring(joinToken.lastIndexOf('/') + 1) : joinToken;
    if (!tokenToUse) return toast.error('Ingresa código o enlace.');
    if (tipoTerapia === 'familiar' && !joinRole) return toast.error('Selecciona tu rol.'); // tipoTerapia debería venir del paso anterior
    setLoading(true);
    try {
      // Usa la función de API importada
      const response = await joinTherapy({ token: tokenToUse, ...(tipoTerapia === 'familiar' && { rol: joinRole }) });
      setTerapiaId(response.terapia_id);
      setIsJoinedMember(true);
      toast.success('¡Te has unido a la terapia!');
      setJoinToken(''); setJoinRole('');

      // Asumiendo que el miembro que se une va directo al dashboard
      completeSetupAndNavigate(response.terapia_id);

    } catch (error: any) {
      toast.error(error.message || 'No se pudo unir a la terapia.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlantConfirm = async () => {
    if (!selectedPlantType) return toast.error('Selecciona un diseño.');
    if (!terapiaId) return toast.error('ID de terapia no encontrado.');
    setLoading(true);
    try {
      // Usa la función de API importada
      await selectPlant(terapiaId, selectedPlantType);
      toast.success(`${tipoTerapia === 'familiar' ? 'Árbol' : 'Planta'} seleccionado.`);
      if (!isJoinedMember) { // El creador va a agendar sesión
        setCurrentStage('session_schedule');
      } else { // El miembro unido (si llegara aquí en una lógica alternativa) completaría
        completeSetupAndNavigate(terapiaId);
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al guardar selección.');
    } finally {
      setLoading(false);
    }
  };

  // --- Handler para Agendar Sesión (Modificado para usar API importada y completeSetup) ---
  const handleScheduleFreeSession = async () => {
      if (!selectedDate || !selectedTime || !selectedPsychologistId) {
          return toast.error('Selecciona fecha, psicóloga y hora para continuar.');
      }
      if (!terapiaId) {
           toast.error("Error interno: No se encontró ID de terapia.");
           return;
      }
      setLoading(true);
      try {
          const [hours, minutes] = selectedTime.split(':');
          const startDateTime = moment(selectedDate).hours(parseInt(hours)).minutes(parseInt(minutes)).seconds(0);
          const endDateTime = startDateTime.clone().add(30, 'minutes');
          const payload = {
              title: 'Sesión Gratuita de Terapia',
              start_time: startDateTime.toISOString(),
              end_time: endDateTime.toISOString(),
              type: 'therapy',
              description: 'Primera sesión gratuita de 30 minutos agendada durante el setup.',
              psychologist_id: parseInt(selectedPsychologistId, 10),
              terapia_id: terapiaId, // Usar el ID del estado
          };
          // Usa la función de API importada
          const response: CalendarEventResponse = await createCalendarEvent(payload);
          toast.success('¡Sesión gratuita programada con éxito!');
          // Usa la función centralizada para completar
          completeSetupAndNavigate(response.terapia_id || terapiaId); // Usa ID de respuesta o el del estado como fallback

      } catch (error: any) {
          console.error('Error programando sesión gratuita:', error);
          let errorMsg = 'No se pudo programar la sesión.';
          // (Manejo de errores detallado como lo tenías)
          if (error.response?.data) {
              const backendError = error.response.data.detail || error.response.data.error || error.response.data.non_field_errors || Object.values(error.response.data).flat().join(' ');
              if (typeof backendError === 'string') { errorMsg = backendError; }
              else if (Array.isArray(backendError) && backendError.length > 0 && typeof backendError[0] === 'string') { errorMsg = backendError[0]; }
              else if (backendError) { try { errorMsg = JSON.stringify(backendError); } catch { /* ignore */ } }
          } else if (error.message) { errorMsg = error.message; }
          toast.error(errorMsg.startsWith('Error:') ? errorMsg : `Error: ${errorMsg}`);
      } finally {
          setLoading(false);
      }
  };

  // --- Handler para Omitir Sesión (Modificado para usar completeSetup) ---
  const handleSkipSession = () => {
      toast('Puedes programar tu sesión más tarde desde el dashboard.', { icon: '💡' });
      completeSetupAndNavigate(terapiaId); // Marcar como completo y navegar
  };

  // --- Renderizado ---

  // Pantalla de carga inicial mientras se verifica localStorage
  if (isInitializing) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-sky-100">
              <p>Cargando configuración...</p> {/* O un spinner */}
          </div>
      );
  }

  // Renderizado principal con modales condicionales
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-100 relative overflow-hidden">
      {/* Fondo animado */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-sky-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      </div>

      <AnimatePresence mode="wait">
        {/* Modal Evaluación Inicial */}
        {currentStage === 'assessment' && (
          <AssessmentModal
            key="assessment"
            assessmentStage={assessmentStage} setAssessmentStage={setAssessmentStage}
            currentStep={currentStep} setCurrentStep={setCurrentStep}
            assessmentResponses={assessmentResponses} setAssessmentResponses={setAssessmentResponses}
            selectedSupportType={selectedSupportType} setSelectedSupportType={setSelectedSupportType}
            questions={getCurrentQuestions()} // Usa la función restaurada
            onSubmit={handleAssessmentSubmit}
            loading={loading}
          />
        )}

        {/* Modal Diagnóstico */}
        {currentStage === 'diagnosis' && diagnosisData && (
          <DiagnosisModal
            key="diagnosis"
            diagnosisData={diagnosisData} // Usa el estado con tipo DiagnosisData
            onNext={handleDiagnosisNext}
          />
        )}

        {/* Modal Configuración Terapia (Crear/Unirse) */}
        {currentStage === 'therapy_config' && (
          <TherapySetupModal
            key="therapy_config"
            tipoTerapia={tipoTerapia} familyName={familyName} setFamilyName={setFamilyName}
            selectedRole={selectedRole} setSelectedRole={setSelectedRole}
            joinToken={joinToken} setJoinToken={setJoinToken}
            joinRole={joinRole} setJoinRole={setJoinRole}
            familyRoles={familyRoles} // Usa la constante restaurada
            invitationLink={invitationLink} // Mostrar enlace generado
            onCreate={handleCreateTherapy}
            onJoin={handleJoinTherapy}
            loading={loading}
          />
        )}

         {/* Modal Selección Planta/Árbol */}
         {currentStage === 'plant_selection' && tipoTerapia && (
          <PlantSelectionModal
            key="plant_selection"
            tipoTerapia={tipoTerapia}
            plantTypes={plantTypes[tipoTerapia]} // Usa la constante restaurada
            selectedPlantType={selectedPlantType} setSelectedPlantType={setSelectedPlantType}
            onConfirm={handlePlantConfirm}
            loading={loading}
          />
        )}

        {/* Modal Agendar Sesión Gratuita */}
        {currentStage === 'session_schedule' && !isJoinedMember && ( // Solo para el creador
          <SessionSetupModal
            key="session_schedule"
            selectedDate={selectedDate} setSelectedDate={setSelectedDate}
            selectedTime={selectedTime} setSelectedTime={setSelectedTime}
            availableSlots={availableSlots} // Usa el estado con tipo AvailabilitySlot[]
            selectedPsychologistId={selectedPsychologistId} setSelectedPsychologistId={setSelectedPsychologistId}
            loadingAvailability={loadingAvailability}
            onSchedule={handleScheduleFreeSession}
            onSkip={handleSkipSession}
            loading={loading}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SetupPage;