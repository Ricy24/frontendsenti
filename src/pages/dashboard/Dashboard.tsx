// src/pages/dashboard/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Music2, ArrowRight } from 'lucide-react';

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
import { DailyChallengeCard } from './components/DailyChallengeCard';
import { CouponsBar } from './components/CouponsBar';

// --- Interfaces ---
interface Plant { id: number; name: string; level: number; design: string; type: string; current_streak?: number; }
export interface MoodEntry { mood: string; date: string; description?: string; }
export interface SleepLog { hours_slept: number; date: string; sleep_quality?: string; color?: string; }
export interface UserStats { wellnessDays: number; averageSleep: number; nextAppointment: { date: string | null; time: string | null; type: string }; }

// --- Funciones Helper ---
const getTodayDateString = (): string => { 
  const d = new Date();
  // Usar el formato completo ISO que usa el backend
  return d.toISOString();
};

const getTodayMood = (history: MoodEntry[]): string | null => { 
  console.log("[getTodayMood] DEBUGGING START ---");
  console.log("[getTodayMood] Received history (first 3 entries):", history ? JSON.stringify(history.slice(0, 3)) : "null/undefined");
  
  if (!history || history.length === 0) {
    console.log("[getTodayMood] History is empty or null, returning null.");
    console.log("[getTodayMood] --- DEBUGGING END ---");
    return null;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  console.log("[getTodayMood] Today's date for comparison:", today.toISOString());

  // Filtra las entradas de hoy comparando las fechas correctamente
  const entriesToday = history.filter(entry => {
    const entryDate = new Date(entry.date);
    entryDate.setHours(0, 0, 0, 0);
    return entryDate.getTime() === today.getTime();
  });

  console.log("[getTodayMood] Entries for today after filter (length " + entriesToday.length + "):", JSON.stringify(entriesToday));
  
  const sortedEntries = [...entriesToday].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); 
  console.log("[getTodayMood] Sorted entries for today (length " + sortedEntries.length + "):", JSON.stringify(sortedEntries));
  
  const result = sortedEntries.length > 0 ? sortedEntries[0].mood : null;
  console.log("[getTodayMood] FINAL RESULT based on sorted entries:", result);
  console.log("[getTodayMood] --- DEBUGGING END ---");
  return result; 
};

// --- Componente Principal Dashboard ---
const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const {
    userStats,
    moodHistory,
    setMoodHistory,
    userFirstName,
    loading: dataLoading,
    selectedMood,
    setSelectedMood,
    userPlant,
  } = useDashboardData();

  const [todayMoodDisplay, setTodayMoodDisplay] = useState<string | null>(null);
  const [moodDescription, setMoodDescription] = useState('');
  const [showSleepInput, setShowSleepInput] = useState(false);
  const [hoursSlept, setHoursSlept] = useState('');
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [showDashboardMoodModal, setShowDashboardMoodModal] = useState(false);
  const [showMoodDescriptionEffectTrigger, setShowMoodDescriptionEffectTrigger] = useState(false);

  console.log("DASHBOARD RENDER - Current states: dataLoading:", dataLoading, "selectedMood:", selectedMood, "todayMoodDisplay:", todayMoodDisplay);

  // EFECTO 1: Guardia de Ruta (Eliminado según tu prompt)
  useEffect(() => {
    // ...
  }, [navigate]);

  // EFECTO 2: Determinar Mood del Día
  useEffect(() => {
    console.log("[Effect 2 - Set todayMoodDisplay] TRIGGERED. dataLoading:", dataLoading, "moodHistory available:", !!moodHistory);
    if (!dataLoading && moodHistory) { // Solo procesar si no está cargando y moodHistory tiene datos
      console.log("[Effect 2] moodHistory is loaded, length:", moodHistory.length, "(first 3):", JSON.stringify(moodHistory.slice(0,3)));
      const latestTodayMood = getTodayMood(moodHistory);
      console.log("[Effect 2] latestTodayMood determined by getTodayMood:", `"${latestTodayMood}"`);
      setTodayMoodDisplay(latestTodayMood);
      console.log("[Effect 2] setTodayMoodDisplay CALLED with:", `"${latestTodayMood}"`);
    } else if (!dataLoading && !moodHistory) {
      console.log("[Effect 2] moodHistory is null/undefined after loading, setting todayMoodDisplay to null.");
      setTodayMoodDisplay(null);
    } else if (dataLoading) {
      console.log("[Effect 2] Still dataLoading, not processing moodHistory yet.");
    }
  }, [moodHistory, dataLoading]);

  // EFECTO 3: Sincronizar Botón Activo
  useEffect(() => {
    console.log("[Effect 3 - Set selectedMood] TRIGGERED. showMoodDescriptionEffectTrigger:", showMoodDescriptionEffectTrigger, "dataLoading:", dataLoading, "todayMoodDisplay:", `"${todayMoodDisplay}"`);
    if (!showMoodDescriptionEffectTrigger && !dataLoading) {
      const moodToSelect = todayMoodDisplay ? todayMoodDisplay : null;
      console.log("[Effect 3] Current selectedMood:", `"${selectedMood}"`, "moodToSelect based on todayMoodDisplay:", `"${moodToSelect}"`);
      if (selectedMood !== moodToSelect) {
        setSelectedMood(moodToSelect);
        console.log("[Effect 3] setSelectedMood CALLED with:", `"${moodToSelect}"`);
      } else {
        console.log("[Effect 3] selectedMood already matches moodToSelect. No change needed.");
      }
    } else {
        console.log("[Effect 3] Conditions not met (either showMoodDescriptionEffectTrigger is true or dataLoading is true). Not setting selectedMood.");
    }
  }, [todayMoodDisplay, selectedMood, setSelectedMood, showMoodDescriptionEffectTrigger, dataLoading]);


  const handleMoodSelection = async (mood: string, description: string = '') => {
    console.log(`[handleMoodSelection] TRIGGERED with mood: "${mood}", description: "${description}"`);
    const isHelpMood = mood === 'Necesito Ayuda';

    if (showDashboardMoodModal) setShowDashboardMoodModal(false);
    setShowMoodDescriptionEffectTrigger(false);

    try {
      // Actualizar estado visual inmediatamente si es posible
      console.log(`[handleMoodSelection] Setting UI states: selectedMood to "${mood}", todayMoodDisplay to "${mood}"`);
      setSelectedMood(mood);
      setTodayMoodDisplay(mood);
      
      console.log(`[handleMoodSelection] Calling API: updateMood("${mood}", "${description}")`);
      await updateMood(mood, description);
      console.log(`[handleMoodSelection] API call updateMood successful.`);

      const newMoodEntry: MoodEntry = {
        mood,
        description: description || undefined,
        date: getTodayDateString(), // Asegúrate que esta fecha coincida con el formato esperado por getTodayMood
      };
      console.log(`[handleMoodSelection] New mood entry created:`, JSON.stringify(newMoodEntry));
      
      setMoodHistory(prev => {
        const newHistory = prev ? [newMoodEntry, ...prev] : [newMoodEntry];
        console.log(`[handleMoodSelection] setMoodHistory CALLED. New history (first 3):`, JSON.stringify(newHistory.slice(0,3)));
        return newHistory;
      });
          
      setMoodDescription('');

      if (isHelpMood) {
        toast.success('Se ha registrado tu necesidad de ayuda.');
        console.log(`[handleMoodSelection] "Necesito Ayuda" branch. Calling handleNeedHelp.`);
        handleNeedHelp(description); 
      } else {
        toast.success('¡Estado de ánimo actualizado!');
        console.log(`[handleMoodSelection] Normal mood branch. Update successful.`);
      }

    } catch (error) {
      console.error('[handleMoodSelection] Error:', error);
      toast.error('No se pudo actualizar el estado de ánimo.');
      
      const previousMoodInHistory = moodHistory && moodHistory.length > 1 ? getTodayMood(moodHistory.slice(1)) : null;
      const moodToRevertTo = previousMoodInHistory || null;
      console.log(`[handleMoodSelection] Error occurred. Reverting selectedMood to "${moodToRevertTo}" and todayMoodDisplay to "${moodToRevertTo}"`);
      setSelectedMood(moodToRevertTo);
      setTodayMoodDisplay(moodToRevertTo);
    }
  };

  const handleNeedHelp = (description: string = '') => {
    console.log('[handleNeedHelp] Navigating to /dashboard/ayuda. Description:', description);
    navigate('/dashboard/ayuda');
  };

  const handleMoodClickFromTracker = async (mood: string, description?: string) => {
    console.log(`[handleMoodClickFromTracker] Received from MoodTracker: mood "${mood}", desc: "${description}"`);
    await handleMoodSelection(mood, description || '');
  };

  const handleCloseDashboardMoodModal = () => {
    setShowDashboardMoodModal(false);
    setMoodDescription('');
    if (selectedMood !== todayMoodDisplay) {
        setSelectedMood(todayMoodDisplay);
    }
  };

  const handleUpdateMoodFromDashboardModal = async () => {
    if (selectedMood) {
      await handleMoodSelection(selectedMood, moodDescription);
    } else {
      toast.error("No hay un estado de ánimo seleccionado para actualizar.");
    }
  };

  const handleLogSleep = async () => { 
    if (!hoursSlept || isNaN(Number(hoursSlept)) || Number(hoursSlept) <= 0) {
        toast.error("Por favor, ingresa un número válido de horas.");
        return;
    }
    try {
        await logSleep(Number(hoursSlept));
        toast.success("Horas de sueño guardadas.");
        setShowSleepInput(false);
        setHoursSlept('');
    } catch (error) {
        toast.error("No se pudo guardar el sueño.");
        console.error("Error al guardar sueño:", error);
    }
  };
  
  const handleNavigateToCalendar = () => navigate('/dashboard/calendar');
  const handleNavigateToWrapped = () => navigate('/dashboard/spotify-connect');

  if (dataLoading) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
             <LoadingSpinner />
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 pt-2">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-10 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-4">            <CouponsBar />
            <WelcomeCard
              userFirstName={userFirstName}
              userStats={userStats || { 
                wellnessDays: 0, 
                averageSleep: 0, 
                nextAppointment: { date: null, time: null, type: '' } 
              }}
              todayMood={todayMoodDisplay}
              userPlant={userPlant}
              onNavigateToCalendar={handleNavigateToCalendar}
              onOpenSleepModal={() => setShowSleepInput(true)}
            />
          </div>
          
          <DailyChallengeCard 
            isCompleted={!!todayMoodDisplay} 
            streak={userPlant?.current_streak || 0} 
          />
            <div className="lg:hidden">
            <MoodTracker 
              selectedMood={selectedMood} 
              onMoodSelect={handleMoodClickFromTracker}
            />
          </div>          {/* Nuevo Wrapped Psicológico Card */}
          <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl shadow-md border border-blue-100/50 overflow-hidden hover:shadow-xl transition-all duration-500 relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-[#1DB954]/10 via-purple-200/5 to-[#1DB954]/10 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
            
            <div className="relative p-5 sm:p-6">
              {/* Badge "Nuevo" */}
              <div className="absolute top-0 right-0">
                <div className="bg-[#1DB954] text-white px-3 py-1 text-sm font-bold shadow-lg rounded-bl-xl">
                  ¡NUEVO!
                </div>
              </div>

              <div className="relative flex flex-col md:flex-row items-center gap-6 max-w-3xl mx-auto">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 flex-grow w-full sm:w-auto">
                  {/* Icono de Spotify con efecto hover */}
                  <div className="relative">
                    <div className="w-16 h-16 sm:w-14 sm:h-14 bg-[#1DB954] rounded-2xl flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-all duration-300">
                      <svg className="w-8 h-8 sm:w-7 sm:h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.371-.721.53-1.07.33-3.001-1.81-6.762-2.22-11.222-1.21-.419.09-.81-.13-.92-.55-.11-.42.13-.81.55-.91 4.871-1.11 9.012-.63 12.452 1.42.36.22.48.67.21 1.04zm1.471-3.27c-.301.45-.851.67-1.291.37-3.441-2.11-8.671-2.72-12.722-1.49-.501.15-1.041-.15-1.191-.65-.15-.5.15-1.04.65-1.19 4.651-1.41 10.441-.72 14.442 1.77.44.27.65.81.37 1.29zm.127-3.37c-4.121-2.45-10.932-2.68-14.862-1.48-.631.2-1.291-.16-1.491-.79-.2-.63.16-1.29.79-1.49 4.531-1.37 12.092-1.11 16.862 1.7.59.35.79 1.11.44 1.69-.35.57-1.11.79-1.69.44z"/>
                      </svg>
                    </div>
                    {/* Círculos decorativos */}
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-400 rounded-full opacity-0 group-hover:opacity-75 transition-opacity duration-300"></div>
                    <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-[#1ed760] rounded-full opacity-0 group-hover:opacity-75 transition-opacity duration-300"></div>
                  </div>

                  {/* Contenido de texto */}
                  <div className="flex-1 text-center sm:text-left space-y-2">
                    <h3 className="text-2xl sm:text-xl text-gray-800 font-bold">Tu Resumen Musical y Emocional</h3>
                    <p className="text-gray-600 text-sm leading-relaxed max-w-lg">
                      Descubre insights únicos sobre cómo tu música favorita influye en tu estado de ánimo y bienestar
                    </p>
                    {/* Tags decorativos */}
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
                      <span className="px-2 py-1 bg-[#1DB954]/10 text-[#1DB954] text-xs rounded-full">Spotify</span>
                      <span className="px-2 py-1 bg-purple-100 text-purple-600 text-xs rounded-full">Personalizado</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">Insights</span>
                    </div>
                  </div>
                </div>
                
                {/* Botón con efectos mejorados */}
                <div className="w-full sm:w-auto mt-6 md:mt-0">
                  <button 
                    onClick={handleNavigateToWrapped}
                    className="w-full sm:w-auto px-6 py-3.5 bg-[#1DB954] text-white rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-xl hover:bg-[#1ed760] relative group/btn overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-[#1ed760] to-[#1DB954] opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                    <span className="relative z-10 font-semibold">Explorar mi Wrapped</span>
                    <ArrowRight className="w-5 h-5 relative z-10 transform group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <AssistantSection />
          <QuickActions />
          <ServicesSection />
        </div>

        <div className="hidden lg:block lg:col-span-3 space-y-6">
          <MoodTracker 
            selectedMood={selectedMood} 
            onMoodSelect={handleMoodClickFromTracker}
          />
        </div>

      </div>
      
      <MoodModal
        isOpen={showDashboardMoodModal}
        selectedMood={selectedMood}
        moodDescription={moodDescription}
        setMoodDescription={setMoodDescription}
        onClose={handleCloseDashboardMoodModal}
        onSave={handleUpdateMoodFromDashboardModal}
        needsHelp={selectedMood === 'Necesito Ayuda'}
      />
      <SleepModal
        isOpen={showSleepInput}
        hoursSlept={hoursSlept}
        setHoursSlept={setHoursSlept}
        onClose={() => { setShowSleepInput(false); setHoursSlept(''); }}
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