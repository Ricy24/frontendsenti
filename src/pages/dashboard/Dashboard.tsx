// src/pages/dashboard/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

// --- API Imports ---
import { updateMood, logSleep } from '../../services/api';

// --- Hooks ---
import { useDashboardData } from './hooks/useDashboardData';

// --- Componentes ---
import { WelcomeCard } from './components/WelcomeCard';
import { MoodTracker } from './components/MoodTracker';
import { MoodModal } from './components/MoodModal';
import { SleepModal } from './components/SleepModal';
import { VoiceAssistant } from './components/VoiceAssistant';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ServicesSection } from './components/ServicesSection';
import { AssistantSection } from './components/AssistantSection';
import { QuickActions } from './components/QuickActions';

// --- Interfaces ---
interface Plant { id: number; name: string; level: number; design: string; type: string; current_streak?: number; }
export interface MoodEntry { mood: string; date: string; description?: string; }
export interface SleepLog { hours_slept: number; date: string; sleep_quality?: string; color?: string; }
export interface UserStats { wellnessDays: number; averageSleep: number; nextAppointment: { date: string | null; time: string | null; type: string }; }
// --- Fin Interfaces ---

// --- Funciones Helper ---
const getTodayDateString = (): string => { /* ... código sin cambios ... */ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const getTodayMood = (history: MoodEntry[]): string | null => { /* ... código sin cambios ... */ const t=getTodayDateString(); const e=history.filter(i=>i.date.startsWith(t)).sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()); return e.length>0?e[0].mood:null; };
// --- Fin Funciones Helper ---


// --- Componente Principal Dashboard ---
const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // --- Hook Personalizado para Cargar Datos ---
  // Ya no se pasa el argumento de pausa
  const {
    userStats,
    setUserStats,
    moodHistory,
    setMoodHistory,
    sleepLogs,
    setSleepLogs,
    userFirstName,
    loading: dataLoading, // Estado de carga de los datos del dashboard
    selectedMood,
    setSelectedMood,
    userPlant,
  } = useDashboardData(); // Llamada normal al hook

  // --- Estados Locales de UI (Sin cambios) ---
  const [todayMoodDisplay, setTodayMoodDisplay] = useState<string | null>(null);
  const [showMoodDescription, setShowMoodDescription] = useState(false);
  const [moodDescription, setMoodDescription] = useState('');
  const [showSleepInput, setShowSleepInput] = useState(false);
  const [hoursSlept, setHoursSlept] = useState('');
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);

  /*
  // --- EFECTO 1: Guardia de Ruta ---
  // ¡¡¡ ESTE useEffect SE ELIMINA COMPLETAMENTE !!!
  useEffect(() => {
    // ... (todo el código de verificación de localStorage fue eliminado) ...
  }, [navigate]);
  */

  // --- EFECTO 2: Determinar Mood del Día (SIN DEPENDENCIA de isVerified) ---
  useEffect(() => {
    // Solo se ejecuta si los datos NO están cargando
    if (!dataLoading) {
      if (moodHistory && moodHistory.length > 0) { // Verifica que moodHistory exista
        const latestTodayMood = getTodayMood(moodHistory);
        setTodayMoodDisplay(latestTodayMood);
      } else {
        setTodayMoodDisplay(null);
      }
    }
    // Depende solo del historial y del estado de carga de datos
  }, [moodHistory, dataLoading]);

  // --- EFECTO 3: Sincronizar Botón Activo (SIN DEPENDENCIA de isVerified) ---
  useEffect(() => {
    // Solo sincroniza si el modal de descripción está CERRADO y los datos no cargan
    if (!showMoodDescription && !dataLoading) {
      const moodToSelect = todayMoodDisplay && todayMoodDisplay !== 'Necesito Ayuda' ? todayMoodDisplay : null;
      if (selectedMood !== moodToSelect) {
        setSelectedMood(moodToSelect);
      }
    }
    // Depende del mood mostrado, el botón activo, si el modal está abierto y la carga de datos
  }, [todayMoodDisplay, selectedMood, setSelectedMood, showMoodDescription, dataLoading]);


  // --- Handlers (Lógica interna sin cambios) ---
  const handleMoodSelection = (mood: string) => { /* ... */ if(mood==='Necesito Ayuda') return; setSelectedMood(mood); setShowMoodDescription(true); };
  const handleUpdateMood = async () => { /* ... */ };
  const handleNeedHelp = async () => { /* ... */ };
  const handleLogSleep = async () => { /* ... */ };
  const handleNavigateToCalendar = () => navigate('/dashboard/calendar');


  // --- RENDERIZADO ---

  // 1. Muestra spinner SOLO si los datos del dashboard están cargando.
  //    ProtectedRoute ya se encargó de la carga/verificación de acceso.
  if (dataLoading) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
             <LoadingSpinner />
          </div>
      );
  }

  // 2. Renderizado principal del Dashboard (si ProtectedRoute permitió el acceso Y dataLoading es false)
  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 pt-2">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-10 gap-6">

        {/* Columna Principal */}
        <div className="lg:col-span-7 space-y-6">
          <WelcomeCard
            userFirstName={userFirstName}
            userStats={userStats || { wellnessDays: 0, averageSleep: 0, nextAppointment: { date: null, time: null, type: '' } }}
            todayMood={todayMoodDisplay}
            userPlant={userPlant}
            onNavigateToCalendar={handleNavigateToCalendar}
            onOpenSleepModal={() => setShowSleepInput(true)}
          />
          <div className="lg:hidden">
            <MoodTracker selectedMood={selectedMood} onMoodSelect={handleMoodSelection} onNeedHelp={handleNeedHelp} />
          </div>
          <AssistantSection />
          <QuickActions />
          <ServicesSection />
        </div>

        {/* Columna Secundaria */}
        <div className="hidden lg:block lg:col-span-3 space-y-6">
          <MoodTracker selectedMood={selectedMood} onMoodSelect={handleMoodSelection} onNeedHelp={handleNeedHelp} />
        </div>

      </div>

      {/* Modales */}
      <MoodModal
        isOpen={showMoodDescription}
        selectedMood={selectedMood}
        moodDescription={moodDescription}
        setMoodDescription={setMoodDescription}
        onClose={() => { /* ... */ setShowMoodDescription(false); const m=todayMoodDisplay&&todayMoodDisplay!=='Necesito Ayuda'?todayMoodDisplay:null; if(selectedMood!==m)setSelectedMood(m); setMoodDescription(''); }}
        onSave={handleUpdateMood}
      />
      <SleepModal
        isOpen={showSleepInput}
        hoursSlept={hoursSlept}
        setHoursSlept={setHoursSlept}
        onClose={() => { /* ... */ setShowSleepInput(false); setHoursSlept(''); }}
        onSave={handleLogSleep}
      />
      {showVoiceAssistant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <VoiceAssistant onClose={() => setShowVoiceAssistant(false)} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;