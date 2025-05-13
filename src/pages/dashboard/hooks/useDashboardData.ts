// src/pages/dashboard/hooks/useDashboardData.ts
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
// Importa las funciones API necesarias y los tipos
import {
  getDashboardData,
  fetchUserProfile,
  fetchUserTherapies, // <-- Añadido
  fetchPlant          // <-- Añadido
} from '../../../services/api';
import {
  UserStats,
  MoodEntry,
  SleepLog,
  WellnessGoal,
  Plant,             // <-- Añadido
  Therapy            // <-- Añadido
} from '../types';      // Asegúrate que '../types' exporta Plant y Therapy

export const useDashboardData = () => {
  // --- Estados existentes ---
  const [userStats, setUserStats] = useState<UserStats | null>(null); // Inicializar como null es más seguro
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>([]);
  const [wellnessGoals, setWellnessGoals] = useState<WellnessGoal[]>([]);
  const [userFirstName, setUserFirstName] = useState('Usuario');
  const [loading, setLoading] = useState(true);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  // --- Nuevo estado para la planta ---
  const [userPlant, setUserPlant] = useState<Plant | null>(null); // <-- Añadido

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      console.log('[useDashboardData] No auth token found, navigating to /auth');
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      console.log('[useDashboardData] Starting data fetch...');
      setLoading(true);
      setUserPlant(null); // <-- Resetea la planta al iniciar

      try {
        // --- Carga de datos originales ---
        console.log('[useDashboardData] Fetching dashboard data and user profile...');
        // Usar Promise.all para cargar en paralelo si es posible
        const [dashboardData, userProfile] = await Promise.all([
             getDashboardData(),
             fetchUserProfile()
        ]);
        console.log('[useDashboardData] Dashboard data received:', dashboardData);
        console.log('[useDashboardData] User profile received:', userProfile);


        // Procesar nombre de usuario
        const fullName = userProfile.nombre || 'Usuario';
        const firstNameRaw = fullName.split(' ')[0];
        const firstName = firstNameRaw.charAt(0).toUpperCase() + firstNameRaw.slice(1).toLowerCase();
        setUserFirstName(firstName);
        localStorage.setItem('userName', firstName); // Opcional: guardar nombre para usar en otros sitios
        localStorage.setItem('userId', userProfile.id); // Opcional: guardar ID si se necesita

        // Procesar datos del dashboard
        // Usar nullish coalescing (??) para defaults más seguros
        setUserStats(dashboardData.stats ?? { nextAppointment: { date: null, time: null, type: '' }, wellnessDays: 0, averageSleep: 0 });
        setMoodHistory(dashboardData.moodHistory ?? []);
        setSleepLogs(dashboardData.sleepLogs ?? []);
        setWellnessGoals(dashboardData.wellnessGoals ?? []);

        // Establecer el mood inicial seleccionado (lógica existente)
        const initialMoodHistory = dashboardData.moodHistory ?? [];
        if (initialMoodHistory.length > 0) {
           const lastMood = initialMoodHistory[initialMoodHistory.length - 1];
           // Considerar filtrar por fecha también si es necesario
           if (lastMood.mood !== 'Necesito Ayuda') {
               setSelectedMood(lastMood.mood);
           } else {
               setSelectedMood(null); // No preseleccionar si el último fue "Necesito Ayuda"
           }
        } else {
            setSelectedMood(null); // No hay historial, no hay mood seleccionado
        }


        // --- ¡NUEVA LÓGICA PARA CARGAR LA PLANTA! ---
        console.log('[useDashboardData] Fetching user therapies...');
        const therapies: Therapy[] = await fetchUserTherapies(); // Usa la función de tu api.ts
        console.log('[useDashboardData] User therapies received:', therapies);

        if (therapies && therapies.length > 0) {
          // Decide qué planta mostrar (aquí elegimos la de la PRIMERA terapia)
          // Podrías añadir lógica para buscar una terapia "activa" o "principal" si tuvieras ese concepto
          const primaryTherapy = therapies[0];
          console.log(`[useDashboardData] Primary therapy selected (ID: ${primaryTherapy.id}), fetching its plant...`);

          try {
            // Llama a fetchPlant para obtener los datos de la planta de esa terapia
            const plantData: Plant | null = await fetchPlant(primaryTherapy.id);
            console.log(`[useDashboardData] Plant data fetched for therapy ${primaryTherapy.id}:`, plantData);
            // Guarda la planta en el estado del hook
            // plantData será null si fetchPlant devuelve 404 (manejado en api.ts)
            setUserPlant(plantData);
          } catch (plantError) {
            // Error específico al obtener la planta (distinto de 404)
            console.error(`[useDashboardData] Error fetching plant for therapy ${primaryTherapy.id}:`, plantError);
            setUserPlant(null); // Asegura que el estado sea null si falla la carga de la planta
          }

        } else {
          // El usuario no está en ninguna terapia
          console.log('[useDashboardData] User has no therapies, setting userPlant to null.');
          setUserPlant(null);
        }
        // --- FIN LÓGICA PLANTA ---


      } catch (error: any) {
        console.error('[useDashboardData] Error loading dashboard data:', error);
        toast.error(error.message || 'Error al cargar datos. Intenta de nuevo.');
        setUserPlant(null); // Asegura limpiar la planta en caso de error general
        // Manejo de error 401 (ya estaba)
        if (error.response?.status === 401 || error.message?.includes('401')) {
          console.log('[useDashboardData] Unauthorized (401), logging out and redirecting...');
          localStorage.removeItem('authToken');
          localStorage.removeItem('refreshToken');
          navigate('/auth');
        }
      } finally {
        console.log('[useDashboardData] Data fetch finished.');
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]); // Dependencia: navigate para la redirección

  // Retorna todos los estados y setters necesarios para el Dashboard
  return {
    userStats,
    setUserStats,
    moodHistory,
    setMoodHistory,
    sleepLogs,
    setSleepLogs,
    wellnessGoals,
    setWellnessGoals,
    userFirstName,
    loading,
    selectedMood,
    setSelectedMood,
    userPlant, // <--- ¡Retorna el estado de la planta!
  };
};