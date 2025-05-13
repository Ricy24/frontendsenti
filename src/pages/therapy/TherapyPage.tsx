// src/pages/therapy/TherapyPage.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchUserTherapies,
  fetchEmotionalPaths,
  fetchPendingUserChallenges, // Correcto para retos pendientes
  activateEmotionalPaths,
  fetchUserPathProgress,
  replaceDailyChallenge,
  fetchUserChallenges, // Para obtener el count de completados
  // Tipos
  UserTherapy,
  UserChallenge,
  UserPathProgress,
  UserChallengesResponse,
  EmotionalPath,
  ActivatePathsResult,
} from '../../services/api';
import {
  Loader2, ChevronDown, ChevronUp, Award, Calendar, Target,
  CheckCircle, Clock, BookOpen, Shield, Brain, Star, Users,
  RefreshCw, ArrowRight, Music, Play, Pause, Volume2, X,
  Smile, List, GitBranch,
  HeartPulse
} from 'lucide-react';
import ProgressOverview from './complements/ProgressOverview';
import DailyComponents from './complements/DailyComponents'; // **** REINTEGRADO: Importar el componente ****
import SoundSection, { sounds } from './complements/SoundSection';
import SoundBar from '../../components/SoundBar';

const TherapyPage: React.FC = () => {
  // ... (estados existentes: selectedSound, isPlaying, audioRef, plantMotivationalPhrases, currentPhrase) ...
  const [selectedSound, setSelectedSound] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const plantMotivationalPhrases = [
    "🌱 Cada paso cuenta. ¡Tu constancia nutre tu bienestar!",
    "💧 Riega tu mente con el reto de hoy. ¡Florecerás!",
    "🌿 Tu jardín interior necesita cuidado diario. ¡Completa tu reto!",
    "🌺 El crecimiento ocurre un día a la vez. ¡Sigue adelante!",
    "🌸 Cultiva la calma y la claridad con tu práctica diaria.",
    "🍃 Tu compromiso es la luz que guía tu crecimiento.",
    "🌹 Dedica tiempo a tu bienestar. Tu planta virtual te lo agradecerá.",
    "🌼 ¡No te rindas! Cada pequeño esfuerzo suma.",
  ];

  const [currentPhrase, setCurrentPhrase] = useState(() =>
    plantMotivationalPhrases[Math.floor(Math.random() * plantMotivationalPhrases.length)]
  );


  // ... (estados existentes: therapyId, therapyType, userLevel, dailyChallenge, missedChallenges, completedChallengesCount) ...
  const [therapyId, setTherapyId] = useState<number | null>(null);
  const [therapyType, setTherapyType] = useState<'individual' | 'couple' | 'family'>('individual');
  const [userLevel, setUserLevel] = useState<number>(1);
  const [dailyChallenge, setDailyChallenge] = useState<UserChallenge | null>(null);
  const [missedChallenges, setMissedChallenges] = useState<UserChallenge[]>([]);
  const [completedChallengesCount, setCompletedChallengesCount] = useState<number>(0);

  // NO necesitamos el estado dailyComponentsStatus aquí
  // const [dailyComponentsStatus, setDailyComponentsStatus] = useState... // MANTENER ELIMINADO

  // ... (estados existentes: loading, error, showMissedChallenges, isReplacingChallenge, replaceError, showTips) ...
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMissedChallenges, setShowMissedChallenges] = useState(false);
  const [isReplacingChallenge, setIsReplacingChallenge] = useState(false);
  const [replaceError, setReplaceError] = useState<string | null>(null);
  const [showTips, setShowTips] = useState(false);

  const navigate = useNavigate();

  // --- Función de Carga (sin cambios respecto a la versión anterior) ---
  // loadData sigue usando fetchPendingUserChallenges y NO carga el estado de DailyComponents
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setReplaceError(null);
    setDailyChallenge(null);
    setMissedChallenges([]);
    setCompletedChallengesCount(0);
    setTherapyId(null);
    setUserLevel(1);

    let currentTherapyId: number | null = null;

    try {
      const therapies: UserTherapy[] = await fetchUserTherapies();
      if (therapies.length === 0) { setError('No tienes terapias activas.'); setLoading(false); return; }
      const selectedTherapy = therapies[0];
      currentTherapyId = selectedTherapy.id;
      setTherapyId(currentTherapyId); // Establece therapyId aquí
      setTherapyType(selectedTherapy.tipo || 'individual');

      const progressData: UserPathProgress = await fetchUserPathProgress(currentTherapyId);
      setUserLevel(progressData.current_level || 1);

      try {
        const paths: EmotionalPath[] = await fetchEmotionalPaths(currentTherapyId);
        if (paths.length === 0) { await activateEmotionalPaths(currentTherapyId); console.log("Rutas activadas/verificadas."); }
      } catch (activationError: any) {
        if (activationError.message?.includes('Perfil emocional no encontrado')) { navigate('/dashboard/therapy/assessment', { replace: true }); return; }
        else { throw activationError; }
      }

      const pendingData: UserChallengesResponse = await fetchPendingUserChallenges(currentTherapyId);
      setDailyChallenge(pendingData.daily_challenge || null);
      setMissedChallenges(pendingData.missed_challenges || []);

      const completedResponse: UserChallengesResponse = await fetchUserChallenges(currentTherapyId, 'completed', 1, 1);
      setCompletedChallengesCount(completedResponse.count || 0);

    } catch (err: any) {
      console.error('Error detallado en loadData:', err);
      const errorMsg = err.message || err.response?.data?.error || 'Ocurrió un error inesperado.';
      if (errorMsg.includes('Perfil emocional no encontrado') || (err.response?.status === 404 && err.config?.url?.includes('/therapy/user-progress/'))) {
        console.warn("Perfil/Progreso no encontrado. Redirigiendo..."); navigate('/dashboard/therapy/assessment', { replace: true }); return;
      } else {
        setError(`Error al cargar datos: ${errorMsg}`);
      }
    } finally { setLoading(false); }
  }, [navigate]);

  useEffect(() => {
    loadData();
    const checkMidnight = () => { const now = new Date(); if (now.getHours() === 0 && now.getMinutes() === 1) loadData(); };
    const intervalId = setInterval(checkMidnight, 60000);
    return () => clearInterval(intervalId);
  }, [loadData]);

  // --- Manejador de reemplazo de reto (sin cambios) ---
  const handleReplaceChallenge = async () => {
    if (!therapyId || !dailyChallenge) return;
    setIsReplacingChallenge(true); setReplaceError(null); setError(null);
    try { const newChallenge = await replaceDailyChallenge(therapyId); setDailyChallenge(newChallenge); }
    catch (error: any) { const msg = error.message || 'Error reemplazando.'; setReplaceError(msg); if (msg.includes('No se encontraron más retos')) setDailyChallenge(null); }
    finally { setIsReplacingChallenge(false); }
  };

  // --- Manejadores de Sonido (sin cambios) ---
  const handleSoundSelect = (soundId: string) => {
    const sound = sounds.find(s => s.id === soundId);
    if (!sound) return;

    if (selectedSound?.id === soundId) {
      if (isPlaying) audioRef.current?.pause();
      else audioRef.current?.play();
      setIsPlaying(!isPlaying);
    } else {
      if (audioRef.current) audioRef.current.pause();
      setSelectedSound(sound);
      const audio = new Audio(sound.file);
      audio.loop = true;
      audioRef.current = audio;
      audio.play().catch(e => console.error("Error playing audio:", e));
      setIsPlaying(true);
    }
  };

  const handleStopSound = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setSelectedSound(null);
    setIsPlaying(false);
  };

  const handleVolumeChange = (volume: number) => {
    if (audioRef.current) audioRef.current.volume = volume;
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);


  // --- Render States (sin cambios) ---
  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 text-center p-6">
        <div className="relative mb-6">
          <Loader2 className="w-20 h-20 animate-spin text-blue-500" />
          <Brain className="w-10 h-10 text-indigo-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
        </div>
        <h2 className="text-xl font-semibold text-blue-800 mb-2">Preparando tu espacio seguro...</h2>
        <p className="text-indigo-600 max-w-xs">Estamos cargando tus herramientas de bienestar y progreso.</p>
      </div>
    );
  }

  if (error) {
    return (
       <div className="flex flex-col justify-center items-center h-screen bg-gradient-to-br from-amber-50 via-red-50 to-orange-50 p-6 text-center">
         <div className="bg-white p-8 rounded-xl shadow-lg text-center border border-red-100 max-w-md">
           <Shield className="w-12 h-12 text-red-400 mx-auto mb-4" />
           <h2 className="text-xl font-semibold text-red-700 mb-3">¡Ups! Algo no salió bien</h2>
           <p className="text-red-600 mb-6">{error}</p>
           <button
             onClick={loadData}
             className="px-6 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors shadow hover:shadow-md"
           >
             Intentar de Nuevo
           </button>
         </div>
       </div>
     );
  }

  // --- Render Main Content ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 pb-20 font-sans relative">

      {/* Header (sin cambios) */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <div>
              <h1 className="text-2xl font-semibold text-slate-800">
                Tu Espacio Terapéutico
              </h1>
              <p className="text-sm text-slate-500">Bienestar y crecimiento personal a tu ritmo.</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 capitalize">
                {therapyType}
              </span>
              <div className="flex items-center gap-1.5 bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-medium">
                <Shield className="w-3.5 h-3.5" />
                <span>Nivel {userLevel}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Layout principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

        {/* Sección Superior: Reto Diario y Progreso (sin cambios) */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Reto Diario */}
           <div className="lg:col-span-3 bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-lg border border-blue-100 overflow-hidden order-1 lg:order-2">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Target className="w-6 h-6 text-blue-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-blue-800">Reto del Día</h2>
                </div>
                <span className="px-3 py-1 bg-white text-blue-600 rounded-full text-xs font-medium border border-blue-100 shadow-sm">
                  Enfócate Hoy
                </span>
              </div>

              <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-400 rounded-r-lg">
                <p className="text-sm text-green-800 italic">{currentPhrase}</p>
              </div>

              {dailyChallenge && dailyChallenge.challenge ? (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-medium text-slate-700 mb-2">{dailyChallenge.challenge.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed line-clamp-3">{dailyChallenge.challenge.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dailyChallenge.challenge.category?.name && (
                      <span className="px-2.5 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                        {dailyChallenge.challenge.category.name}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 bg-teal-100 text-teal-700 rounded-full text-xs font-medium capitalize">
                      {dailyChallenge.challenge.tools}
                    </span>
                  </div>
                  <div className="mt-6 space-y-3">
                    {replaceError && (
                      <p className="text-xs text-center text-red-600 bg-red-100/50 p-2 rounded-md">{replaceError}</p>
                    )}
                    <button
                      onClick={() => { if (therapyId && dailyChallenge.id) navigate(`/dashboard/therapy/${therapyId}/challenge/${dailyChallenge.id}`); }}
                      className="w-full px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg shadow-md hover:shadow-lg font-semibold flex items-center justify-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
                      disabled={isReplacingChallenge || !therapyId}
                    >
                      <BookOpen size={18} />
                      Comenzar Reto Ahora
                    </button>
                    <button
                      onClick={handleReplaceChallenge}
                      className={`w-full px-4 py-2 text-sm rounded-lg flex items-center justify-center transition-colors duration-200 border ${
                        isReplacingChallenge
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait'
                          : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50 hover:border-slate-400'
                      }`}
                      disabled={isReplacingChallenge}
                    >
                      <RefreshCw className={`mr-2 ${isReplacingChallenge ? 'animate-spin' : ''}`} size={16} />
                      {isReplacingChallenge ? 'Buscando otro...' : 'Probar un reto diferente'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 px-6 bg-green-50 rounded-lg border border-green-200">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-green-800 mb-2">¡Excelente trabajo hoy!</h3>
                  <p className="text-sm text-green-700">Has cuidado tu planta y completado tu reto.</p>
                  {replaceError && <p className="text-xs text-red-500 mt-3">{replaceError}</p>}
                </div>
              )}
            </div>
          </div>

          {/* Progress Overview */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden order-2 lg:order-1">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-100 rounded-lg">
                  <Award className="w-5 h-5 text-teal-600" />
                </div>
                <h2 className="text-lg font-medium text-slate-700">Tu Progreso General</h2>
              </div>
            </div>
            <div className="p-6">
              {therapyId ? (
                <ProgressOverview therapyId={therapyId} userLevel={userLevel} />
              ) : (
                <p className="text-slate-500 text-sm">Cargando datos de progreso...</p>
              )}
            </div>
          </div>
        </section>

        {/* **** REINTEGRADO: Sección Media para Práctica Diaria **** */}
        <section className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-purple-100 rounded-lg">
                  <Calendar className="text-purple-600" size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-medium text-slate-700">Mi Práctica Diaria</h2>
                  <p className="text-sm text-slate-500">Pequeños hábitos para un gran bienestar.</p>
                </div>
              </div>
              <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                Se actualiza cada día
              </span>
            </div>
          </div>
          <div className="p-6">
            {/* Renderiza DailyComponents SI therapyId ya se cargó */}
            {therapyId ? (
              <DailyComponents
                therapyId={therapyId}
                // El prop 'onComponentComplete' es opcional ahora. Si quieres
                // que toda la TherapyPage se recargue cuando se complete
                // algo en DailyComponents, puedes pasarlo:
                // onComponentComplete={loadData}
              />
            ) : (
              <div className="flex justify-center items-center text-slate-500">
                <Loader2 className="animate-spin mr-2" size={16} />
                Cargando práctica...
              </div>
            )}
          </div>
        </section>
        {/* **** FIN DE LA SECCIÓN REINTEGRADA **** */}

        {/* Sección de Recursos de Bienestar (sin cambios) */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <HeartPulse className="text-red-500" />
              Kit de Bienestar
            </h2>
            <p className="text-sm text-slate-500">Herramientas para encontrar calma y enfoque.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sonidos Relajantes */}
            <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                 {/* ... contenido header sonidos ... */}
                 <div className="flex items-center gap-3">
                  <div className="p-2 bg-sky-100 rounded-lg">
                    <Music className="text-sky-600 w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-slate-700">Sonidos Relajantes</h3>
                    <p className="text-xs text-slate-500">Paisajes sonoros para la calma.</p>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-5">
                {/* ... contenido body sonidos ... */}
                 <button
                  onClick={() => setShowTips(!showTips)}
                  className="w-full bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 text-left transition-all hover:shadow-sm border border-indigo-100/50 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Brain className="w-5 h-5 text-indigo-600" />
                      <h4 className="font-medium text-sm text-indigo-800">Beneficios de la Musicoterapia</h4>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-indigo-500 transition-transform duration-300 ${showTips ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>

                {showTips && (
                  <div className="space-y-3 animate-fadeIn">
                    <div className="bg-slate-50 p-3 rounded-md border border-slate-100">
                      <p className="text-xs text-slate-600"><strong className="text-slate-700">Respuesta Fisiológica:</strong> Activa el sistema parasimpático, reduce cortisol.</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-md border border-slate-100">
                      <p className="text-xs text-slate-600"><strong className="text-slate-700">Función Cognitiva:</strong> Mejora concentración y claridad mental.</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-md border border-slate-100">
                      <p className="text-xs text-slate-600"><strong className="text-slate-700">Estado Meditativo:</strong> Facilita la relajación profunda.</p>
                    </div>
                  </div>
                )}
                <SoundSection
                  selectedSound={selectedSound}
                  isPlaying={isPlaying}
                  onSoundSelect={handleSoundSelect}
                  compact={true}
                />
              </div>
            </div>
            {/* Playlists de Spotify */}
            <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                 {/* ... contenido header spotify ... */}
                  <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <svg className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="currentColor">
                       <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm6.887 17.41c-.24.396-.726.528-1.125.288-3.102-1.914-6.996-2.31-11.616-1.254-.46.134-.858-.198-.988-.648-.132-.45.198-.858.648-.988 4.98-.948 9.252-.528 12.804 1.452.396.24.528.726.288 1.124zm1.585-3.63c-.33.462-.924.66-1.386.33-3.564-2.178-8.976-2.838-13.133-1.518-.528.132-1.122-.132-1.254-.66-.132-.528.132-1.122.66-1.254 4.62-.144 10.465.588 14.533 3.131.462.33.66.924.33 1.385zm.132-3.7c-1.584-2.508-8.184-2.748-11.88-1.488-.66.24-1.32-.132-1.518-.792-.198-.66.132-1.32.792-1.518 4.224-1.386 11.88-1.122 16.193 1.782.594.396.792 1.122.396 1.65-.396.594-1.122.792-1.65.396z"/>
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-slate-700">Playlists Recomendadas</h3>
                    <p className="text-xs text-slate-500">Música curada para tu bienestar.</p>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-3">
                 {/* ... contenido body spotify ... */}
                  {[
                  { title: "Peaceful Meditation", desc: "Calma para meditar", url: "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO", icon: <Smile size={18} className="text-blue-500" /> },
                  { title: "Peaceful Piano", desc: "Melodías suaves para enfocar", url: "https://open.spotify.com/playlist/37i9dQZF1DWZqd5JICZI0u", icon: <Brain size={18} className="text-purple-500" /> },
                  { title: "Ambient Relaxation", desc: "Sonidos envolventes", url: "https://open.spotify.com/playlist/37i9dQZF1DX3Ogo9pFvBkY", icon: <GitBranch size={18} className="text-teal-500" /> }
                ].map((playlist) => (
                  <a key={playlist.title} href={playlist.url} target="_blank" rel="noopener noreferrer"
                     className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg group border border-transparent hover:border-slate-100 transition-all">
                    <div className="w-10 h-10 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                      {playlist.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-slate-700 group-hover:text-indigo-600">{playlist.title}</h4>
                      <p className="text-xs text-slate-500">{playlist.desc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-transform" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Sección Inferior: Historial (sin cambios) */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <List className="text-orange-500" />
              Registro de Actividades
            </h2>
            <p className="text-sm text-slate-500">Revisa tus retos pendientes y completados.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Retos Pendientes */}
            <div className="bg-white rounded-xl shadow-md border border-slate-100">
               {/* ... contenido retos pendientes ... */}
                 <button
                onClick={() => setShowMissedChallenges(!showMissedChallenges)}
                className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors rounded-t-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-amber-100 rounded-md">
                    <Clock className="text-amber-600 w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-700">Retos Pendientes</h3>
                    <p className="text-xs text-slate-500">
                      {missedChallenges.length} por completar
                    </p>
                  </div>
                </div>
                <ChevronDown
                  size={18}
                  className={`text-slate-400 transform transition-transform ${showMissedChallenges ? 'rotate-180' : ''}`}
                />
              </button>

              {showMissedChallenges && (
                <div className="border-t border-slate-100 max-h-60 overflow-y-auto divide-y divide-slate-100 animate-fadeIn">
                  {missedChallenges.length > 0 ? (
                    missedChallenges.map((challenge) => (
                      <div key={challenge.id} className="px-5 py-3 hover:bg-slate-50/50">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate">{challenge.challenge.title}</p>
                            <p className="text-xs text-slate-400 mt-0.5 flex items-center">
                              <Calendar className="w-3 h-3 mr-1.5" />
                              {new Date(challenge.available_date + 'T00:00:00').toLocaleDateString()}
                            </p>
                          </div>
                          <button
                            onClick={() => { if (therapyId && challenge.id) navigate(`/dashboard/therapy/${therapyId}/challenge/${challenge.id}`); }}
                            className="px-2.5 py-1 text-xs bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 font-medium"
                          >
                            Ver
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center">
                      <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-2" />
                      <p className="text-sm text-slate-600 font-medium">¡Todo al día!</p>
                      <p className="text-xs text-slate-500">No tienes retos pendientes.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            {/* Historial Completados */}
            <div className="bg-white rounded-xl shadow-md border border-slate-100 flex flex-col">
               {/* ... contenido historial ... */}
               <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-green-100 rounded-md">
                    <CheckCircle className="text-green-600 w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-700">Historial de Retos</h3>
                    <p className="text-xs text-slate-500">
                      {completedChallengesCount} completados
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => { if (therapyId) navigate(`/dashboard/therapy/${therapyId}/completed`); }}
                  className="text-xs px-3 py-1 bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 font-medium flex items-center gap-1"
                >
                  Ver todos <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <div className="flex-grow flex flex-col items-center justify-center p-6 text-center">
                 <Award className="w-10 h-10 text-yellow-400 mb-3" />
                 <p className="text-sm text-slate-600 font-medium">Revisa tu progreso</p>
                 <p className="text-xs text-slate-500 mt-1">
                   Accede a tus logros y reflexiones pasadas.
                 </p>
              </div>
            </div>
          </div>
        </section>

        {/* Botón Colaborativo (si aplica) */}
        {therapyType !== 'individual' && (
          <section className="text-center mt-6">
            <button
              onClick={() => navigate(`/dashboard/therapy/collaborative-challenge`)}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 font-semibold gap-2"
            >
              <Users size={20} />
              Asignar Reto Colaborativo
            </button>
          </section>
        )}
      </main>

      {/* SoundBar (sin cambios) */}
      <SoundBar
        isPlaying={isPlaying}
        selectedSound={selectedSound}
        onTogglePlay={() => selectedSound && handleSoundSelect(selectedSound.id)}
        onStop={handleStopSound}
        onVolumeChange={handleVolumeChange}
      />
    </div>
  );
};

// --- CSS para fadeIn (asegúrate de tenerlo) ---
/* En tu archivo CSS global o config de Tailwind:
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fadeIn {
  animation: fadeIn 0.5s ease-out forwards;
}
*/

export default TherapyPage;