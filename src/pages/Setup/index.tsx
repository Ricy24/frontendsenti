// src/pages/Setup/index.tsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import moment from 'moment';

// API Imports - Usando la nueva estructura organizada
import {
  submitInitialAssessment,
  getDiagnosis,
  selectPlant,
  customizePlant,
  fetchPlant,
  createTherapy,
  getTherapyDetails,
  getPsychologistAvailability,
  createCalendarEvent,
  scheduleAppointment
} from './api';

// Components
import AssessmentModal from './components/AssessmentModal';
import DiagnosisModal from './components/DiagnosisModal';
import PlantSelectionModal from './components/PlantSelectionModal';
import SessionSetupModal from './components/SessionSetupModal';

// Types
import { DiagnosisData, Question, PlantType } from './components/types';

// Interfaces
interface Psychologist { 
  id: number; 
  nombre: string; 
}

interface AvailabilitySlot { 
  psychologist: Psychologist; 
  slots: string[]; 
}

interface SetupProgressState {
  currentStage: 'assessment' | 'diagnosis' | 'plant_selection' | 'session_schedule' | 'complete';
  assessmentResponses: Record<string, any>;
  diagnosisData: DiagnosisData | null;
  terapiaId: number | null;
  selectedPlantType: string;
  plantName: string;
  tipoTerapia: 'individual'; // Added to match PlantSelectionModal's expectations
}

const SetupPage = () => {


  // Persistent state
  const [currentStage, setCurrentStage] = useState<SetupProgressState['currentStage']>('assessment');
  const [assessmentResponses, setAssessmentResponses] = useState<Record<string, any>>({});
  const [diagnosisData, setDiagnosisData] = useState<DiagnosisData | null>(null);
  const [terapiaId, setTerapiaId] = useState<number | null>(null);
  const [selectedPlantType, setSelectedPlantType] = useState('');
  const [plantName, setPlantName] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  // LocalStorage keys
  const SETUP_PROGRESS_KEY = 'setupProgress';
  const SETUP_COMPLETE_KEY = 'setupComplete';
  const TERAPIA_ID_KEY = 'terapiaId';

  // UI state
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedPsychologistId, setSelectedPsychologistId] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Constants
  const plantTypes: PlantType[] = [
    { name: 'Cactus', image: '/SVG/planta1.svg' },
    { name: 'Suculenta', image: '/SVG/planta2.svg' },
    { name: 'Helecho', image: '/SVG/planta3.svg' }
  ];
  
  const assessmentQuestions: Question[] = [
    { id: 'p1', text: '¿Con qué frecuencia sientes que tus emociones te abruman?', max: 4, section: 'diagnostic' },
    { id: 'p2', text: '¿Con qué frecuencia sientes que no puedes resolver tus problemas sin ayuda?', max: 4, section: 'diagnostic' },
    { id: 'p3', text: '¿Con qué frecuencia evitas actividades por falta de motivación?', max: 4, section: 'diagnostic' },
    { id: 'pg1', text: '¿Qué tan importante es aprender técnicas para manejar el estrés?', max: 4, section: 'goals' },
    { id: 'pg2', text: '¿Qué tan importante es mejorar tu autoestima?', max: 4, section: 'goals' },
    { id: 'pg3', text: '¿Qué tan importante es desarrollar habilidades para resolver problemas?', max: 4, section: 'goals' }
  ];

  // Determine UI state based on current stage
  const determineUiState = useCallback(() => {
    switch (currentStage) {
      case 'assessment':
        return { stage: 'assessment', step: 0 };
      case 'diagnosis':
        return { stage: 'diagnosis', step: 0 };
      case 'plant_selection':
        return { stage: 'plant_selection', step: 0 };
      case 'session_schedule':
        return { stage: 'session_schedule', step: 0 };
      case 'complete':
        return { stage: 'complete', step: 0 };
      default:
        return { stage: 'assessment', step: 0 };
    }
  }, [currentStage]);

  // Load progress from localStorage on component mount
  useEffect(() => {
    const savedProgress = localStorage.getItem(SETUP_PROGRESS_KEY);
    if (savedProgress) {
      const parsed = JSON.parse(savedProgress) as SetupProgressState;
      setCurrentStage(parsed.currentStage);
      setAssessmentResponses(parsed.assessmentResponses || {});
      setDiagnosisData(parsed.diagnosisData || null);
      setTerapiaId(parsed.terapiaId || null);
      setSelectedPlantType(parsed.selectedPlantType || '');
      setPlantName(parsed.plantName || '');
      // Ensure tipoTerapia is set to 'individual' if not present
      if (!parsed.tipoTerapia) {
        const updatedProgress = { ...parsed, tipoTerapia: 'individual' };
        localStorage.setItem(SETUP_PROGRESS_KEY, JSON.stringify(updatedProgress));
      }
    }
    // Finaliza la inicialización después de cargar el progreso
    setIsInitializing(false);
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    const progress: SetupProgressState = {
      currentStage,
      assessmentResponses,
      diagnosisData,
      terapiaId,
      selectedPlantType,
      plantName,
      tipoTerapia: 'individual', // Always individual therapy
    };
    localStorage.setItem(SETUP_PROGRESS_KEY, JSON.stringify(progress));
  }, [currentStage, assessmentResponses, diagnosisData, terapiaId, selectedPlantType, plantName]);

  // Handlers
  const handleAssessmentSubmit = useCallback(async (finalAssessmentResponses: any) => {
    try {
      setLoading(true);
      
      // Asegurarse de que support_choice esté presente en las respuestas
      if (!finalAssessmentResponses.support_choice) {
        // Si no está presente, establecer un valor predeterminado 'personal'
        finalAssessmentResponses.support_choice = 'personal';
      }
      
      // Preparar payload para la API
      const payload = {
        responses: finalAssessmentResponses
      };
      
      console.log('Enviando payload con support_choice:', finalAssessmentResponses.support_choice);
      
      // Enviar evaluación y obtener diagnóstico
      const result = await submitInitialAssessment(payload);
      console.log('Assessment response:', result);

      // Log the entire result object to see all available properties
      console.log('Assessment response full object:', JSON.stringify(result, null, 2));
      
      // Check if result is valid
      if (!result) {
        throw new Error('Empty response received from assessment submission');
      }

      // Update the assessment responses in the parent state
      setAssessmentResponses(finalAssessmentResponses);
      setDiagnosisData(result);
      
      // Determinar el tipo de terapia basado en la elección de soporte
      const supportChoice = finalAssessmentResponses.support_choice || 'personal';
      const therapyType = supportChoice === 'personal' ? 'individual' : 
                         supportChoice === 'couple' ? 'pareja' : 'familiar';
      
      // Primero mostrar el diagnóstico al usuario
      setCurrentStage('diagnosis');
      
      // La creación de la terapia se hará después de que el usuario vea el diagnóstico
      
    } catch (error: any) {
      console.error('Error submitting assessment:', error);
      toast.error(error.message || 'Error al procesar la evaluación. Por favor, inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDiagnosisContinue = useCallback(async () => {
    try {
      setLoading(true);
      
      // Determinar el tipo de terapia basado en la elección de soporte
      const supportChoice = assessmentResponses.support_choice || 'personal';
      const therapyType = supportChoice === 'personal' ? 'individual' : 
                         supportChoice === 'couple' ? 'pareja' : 'familiar';
      
      // Crear la terapia explícitamente después de ver el diagnóstico
      if (therapyType === 'individual') {
        // Para terapia individual, crear directamente
        const newTherapy = await createTherapy({ tipo_terapia: therapyType });
        console.log('Terapia individual creada:', newTherapy);
        
        if (newTherapy && newTherapy.id) {
          setTerapiaId(newTherapy.id);
          localStorage.setItem('currentTherapyId', newTherapy.id.toString());
          setCurrentStage('plant_selection');
        } else {
          throw new Error('No se pudo crear la terapia individual');
        }
      } else {
        // Para terapias de pareja o familiar, avanzar a la configuración de terapia
        setCurrentStage('therapy_setup');
      }
    } catch (error: any) {
      console.error('Error al continuar después del diagnóstico:', error);
      toast.error(error.message || 'Error al procesar la terapia. Por favor, inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [assessmentResponses]);

  const handlePlantSelectionConfirm = useCallback(async () => {
    // Start a console group for better log organization
    console.group('🌱 handlePlantSelectionConfirm');
    
    // Log initial state for debugging
    const initialTherapyId = terapiaId || localStorage.getItem('currentTherapyId') || 'not found';
    console.log('🔍 Initial State:', { 
      terapiaId, 
      selectedPlantType,
      plantName,
      localStorageTherapyId: localStorage.getItem('currentTherapyId'),
      currentStage,
      hasDiagnosisData: !!diagnosisData,
      diagnosisDataKeys: diagnosisData ? Object.keys(diagnosisData) : []
    });
    
    // Validate plant selection
    if (!selectedPlantType) {
      const errorMsg = 'Por favor selecciona un tipo de planta';
      console.error('❌', errorMsg);
      toast.error(errorMsg);
      console.groupEnd();
      return;
    }

    // Function to safely parse therapy ID from different sources
    const getTherapyId = (): { id: number | null; source: string } => {
      // 1. Check component state first
      if (terapiaId) {
        console.log('🔹 Using terapiaId from component state:', terapiaId);
        return { id: terapiaId, source: 'component_state' };
      }

      // 2. Check localStorage as fallback
      const storedTherapyId = localStorage.getItem('currentTherapyId');
      if (storedTherapyId) {
        try {
          const parsedId = parseInt(storedTherapyId, 10);
          if (!isNaN(parsedId)) {
            console.log('🔹 Using terapiaId from localStorage:', parsedId);
            return { id: parsedId, source: 'localStorage' };
          }
        } catch (e) {
          console.warn('⚠️ Error parsing terapiaId from localStorage:', e);
        }
      }

      // 3. Try to extract from diagnosis data
      if (diagnosisData) {
        const idFromDiagnosis = (diagnosisData as any)?.terapiaId || 
                              (diagnosisData as any)?.therapy_id || 
                              (diagnosisData as any)?.id;
        if (idFromDiagnosis) {
          console.log('🔹 Using terapiaId from diagnosisData:', idFromDiagnosis);
          return { id: idFromDiagnosis, source: 'diagnosisData' };
        }
      }

      return { id: null, source: 'none' };
    };

    // Get the therapy ID from the best available source
    const { id: currentTherapyId, source } = getTherapyId();

    // If no valid ID was found, show an error
    if (!currentTherapyId) {
      const errorMsg = 'No se pudo identificar la sesión de terapia. Por favor, recarga la página e inténtalo de nuevo.';
      console.error('❌ No therapy ID available. Sources checked:', {
        componentState: terapiaId,
        localStorage: localStorage.getItem('currentTherapyId'),
        diagnosisData: diagnosisData ? 'available' : 'not available',
        diagnosisDataKeys: diagnosisData ? Object.keys(diagnosisData) : []
      });
      toast.error(errorMsg);
      console.groupEnd();
      return;
    }

    // Update component state and localStorage with the found ID
    if (currentTherapyId !== terapiaId) {
      console.log(`🔄 Updating terapiaId in state and localStorage from ${source}:`, currentTherapyId);
      setTerapiaId(currentTherapyId);
      localStorage.setItem('currentTherapyId', currentTherapyId.toString());
    }

    try {
      console.log('🚀 Starting plant selection process...');
      setLoading(true);
      
      const requestDetails = {
        terapiaId: currentTherapyId,
        selectedPlantType,
        plantName,
        source,
        timestamp: new Date().toISOString()
      };
      
      console.log('📤 Sending plant selection request:', requestDetails);
      
      // Make the API call to select the plant with the plant name parameter
      const response = await selectPlant(currentTherapyId, selectedPlantType, plantName);
      
      console.log('✅ Plant selection successful:', {
        response,
        request: requestDetails
      });
      
      // Validate the response
      if (!response) {
        throw new Error('Empty response received from plant selection');
      }
      
      // Update the UI state
      setCurrentStage('session_schedule');
      console.log('🎉 Successfully advanced to session_schedule stage');
      
    } catch (error: any) {
      console.error('❌ Error in plant selection:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        stack: error.stack
      });
      
      // Provide user-friendly error messages based on the error type
      let errorMessage = 'Error al procesar la selección de planta. ';
      
      if (error.response) {
        // Server responded with an error status code
        if (error.response.status === 404) {
          errorMessage += 'No se encontró la sesión de terapia especificada.';
        } else if (error.response.status === 400) {
          errorMessage += 'Datos de solicitud inválidos.';
        } else if (error.response.status >= 500) {
          errorMessage += 'Error del servidor. Por favor, inténtalo de nuevo más tarde.';
        }
      } else if (error.request) {
        // Request was made but no response was received
        errorMessage += 'No se pudo conectar con el servidor. Verifica tu conexión a internet.';
      } else {
        // Something happened in setting up the request
        errorMessage += 'Error al configurar la solicitud.';
      }
      
      // Log detailed error information
      console.error('Error selecting plant:', {
        message: error.message,
        status: error.response?.status,
        response: error.response?.data,
        request: {
          therapyId: currentTherapyId,
          plantType: selectedPlantType,
          plantName,
          source,
          timestamp: new Date().toISOString()
        },
        stack: error.stack
      });
      
      // Show error to user
      toast.error(errorMessage);
      
      // If it's a 404 or 400 error, suggest refreshing the page
      if (error.response?.status === 404 || error.response?.status === 400) {
        console.warn('Suggesting page refresh due to error status:', error.response.status);
        toast('Por favor, recarga la página e inténtalo de nuevo', {
          icon: '🔄',
          duration: 5000
        });
      }
    } finally {
      setLoading(false);
      console.groupEnd(); // Close the console group
    }
  }, [selectedPlantType, plantName, terapiaId]);

  const handleScheduleSession = useCallback(async () => {
    if (!selectedDate || !selectedTime || !selectedPsychologistId || !terapiaId) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    try {
      setLoading(true);
      await createCalendarEvent({
        date: selectedDate,
        time: selectedTime,
        psychologistId: selectedPsychologistId,
        therapyId: terapiaId
      });
      setCurrentStage('complete');
    } catch (error) {
      console.error('Error al agendar sesión:', error);
      toast.error('Error al agendar la sesión. Por favor, inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedTime, selectedPsychologistId, terapiaId]);

  const handleSkipSession = useCallback(() => {
    setCurrentStage('complete');
  }, []);

  const handleCompleteSetup = useCallback(() => {
    localStorage.setItem('setupComplete', 'true');
    localStorage.setItem('setupJustCompleted', 'true');
    navigate('/dashboard', { state: { setupJustCompleted: true } });
  }, [navigate]);

  // --- Renderizado ---
  if (isInitializing) {
    return <div className="flex items-center justify-center min-h-screen">Cargando...</div>;
  }

  const { stage: currentUiStage } = determineUiState();
  const progressPercentage = currentStage === 'assessment' ? 20 : 
                           currentStage === 'diagnosis' ? 40 :
                           currentStage === 'plant_selection' ? 60 :
                           currentStage === 'session_schedule' ? 80 : 100;

  // Render debug info in development only
  // Eliminado el componente DebugInfo para producción

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900">
            {currentUiStage === 'assessment' && 'Evaluación Inicial'}
            {currentUiStage === 'diagnosis' && 'Tu Diagnóstico'}
            {currentUiStage === 'plant_selection' && 'Selecciona tu Planta'}
            {currentUiStage === 'session_schedule' && 'Agenda tu Sesión'}
            {currentUiStage === 'complete' && '¡Listo!'}
          </h1>
          <div className="mt-2">
            <span className="text-sm font-medium text-gray-500">
              {currentUiStage === 'assessment' && 'Paso 1 de 4'}
              {currentUiStage === 'diagnosis' && 'Paso 2 de 4'}
              {currentUiStage === 'plant_selection' && 'Paso 3 de 4'}
              {currentUiStage === 'session_schedule' && 'Paso 4 de 4'}
              {currentUiStage === 'complete' && 'Completado'}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
            <div 
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Content Area */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <AnimatePresence mode="wait">
              {currentUiStage === 'assessment' && (
                <AssessmentModal
                  isOpen={true}
                  onClose={() => {}}
                  questions={assessmentQuestions}
                  initialResponses={assessmentResponses}
                  currentStep={currentStep}
                  onStepChange={setCurrentStep}
                  onAssessmentStageChange={() => {}}
                  loading={loading}
                  onSubmit={handleAssessmentSubmit}
                  tipoTerapia="individual"
                />
              )}

              {currentUiStage === 'diagnosis' && diagnosisData && (
                <DiagnosisModal
                  diagnosisData={diagnosisData}
                  onNext={handleDiagnosisContinue}
                />
              )}

              {currentUiStage === 'plant_selection' && (
                <PlantSelectionModal
                  plantTypes={plantTypes}
                  selectedPlantType={selectedPlantType}
                  setSelectedPlantType={setSelectedPlantType}
                  plantName={plantName}
                  setPlantName={setPlantName}
                  onConfirm={handlePlantSelectionConfirm}
                  loading={loading}
                />
              )}

              {currentUiStage === 'session_schedule' && (
                <SessionSetupModal
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  selectedTime={selectedTime}
                  setSelectedTime={setSelectedTime}
                  availableSlots={availableSlots}
                  loading={loading}
                  loadingAvailability={loadingAvailability}
                  selectedPsychologistId={selectedPsychologistId}
                  setSelectedPsychologistId={setSelectedPsychologistId}
                  onSchedule={handleScheduleSession}
                  onSkip={() => setCurrentStage('complete')}
                />
              )}

              {currentUiStage === 'complete' && (
                <div className="text-center py-12">
                  <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-green-100">
                    <svg
                      className="h-12 w-12 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h2 className="mt-4 text-2xl font-semibold text-gray-900">¡Todo listo!</h2>
                  <p className="mt-2 text-gray-600">
                    Has completado la configuración inicial. Estamos listos para comenzar tu viaje de crecimiento personal.
                  </p>
                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem(SETUP_PROGRESS_KEY);
                        localStorage.setItem('setupJustCompleted', 'true');
                        navigate('/dashboard', { state: { setupJustCompleted: true } });
                      }}
                      className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Ir al Dashboard
                    </button>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SetupPage;

