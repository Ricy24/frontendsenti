// src/pages/therapy/complements/ProgressOverview.tsx
import React, { useState, useEffect, useCallback } from 'react'; // Volvemos a necesitar estado y efectos
import { fetchEmotionalPaths, fetchUserChallenges } from '../../../services/api'; // Ajusta ruta
import { EmotionalPath, UserChallenge } from '../../../types/therapy'; // Ajusta ruta
import { Loader2, AlertTriangle, Award, Activity, CheckSquare, TrendingUp } from 'lucide-react'; // Iconos

interface ProgressOverviewProps {
  therapyId: number; // TherapyId es necesario para fetch
  userLevel: number; // Nivel general sigue siendo útil
}

// --- Estimación de Retos por Nivel (AJUSTA ESTE VALOR) ---
// Este valor es CLAVE para la barra de progreso VISUAL.
// Debería ser una estimación razonable de cuántos retos hay típicamente en un nivel.
// Lo ideal sería obtener el número exacto del backend.
const ESTIMATED_CHALLENGES_PER_LEVEL = 15;

const ProgressOverview: React.FC<ProgressOverviewProps> = ({ therapyId, userLevel }) => {
  const [activePaths, setActivePaths] = useState<EmotionalPath[]>([]);
  // Necesitamos contar los retos completados EN el nivel actual para la barra
  const [completedInCurrentLevel, setCompletedInCurrentLevel] = useState<number>(0);
  const [totalCompleted, setTotalCompleted] = useState<number>(0); // Mantenemos el total general también
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProgressData = useCallback(async () => {
    if (!therapyId) return; // No hacer nada si no hay ID

    setLoading(true);
    setError(null);
    try {
      // Obtener rutas activas y todos los retos completados
      const [pathsData, completedChallengesData] = await Promise.all([
        fetchEmotionalPaths(therapyId),
        // Pedimos todos los completados para poder filtrar por nivel
        fetchUserChallenges(therapyId, 'completed', 1, 1000), // Pedir muchos para asegurar tener todos (o usar API sin paginar si existe)
        // Idealmente, el backend tendría un endpoint que devuelva solo el conteo por nivel
      ]);

      setActivePaths(pathsData || []);
      const allCompleted = completedChallengesData.completed_challenges || [];
      setTotalCompleted(completedChallengesData.count || allCompleted.length); // Usar count si está disponible

      // Calcular completados en el NIVEL ACTUAL (userLevel)
      const completedThisLevel = allCompleted.filter(
        // Comparamos el nivel DEL RETO BASE con el nivel actual del usuario
        (uc) => uc.challenge?.level === userLevel
      ).length;
      setCompletedInCurrentLevel(completedThisLevel);

      console.log("Rutas Activas:", pathsData);
      console.log(`Retos completados en Nivel ${userLevel}:`, completedThisLevel);

    } catch (err: any) {
      console.error("Error cargando datos de progreso:", err);
      setError(err.message || 'Error al cargar resumen de progreso.');
      setActivePaths([]);
      setCompletedInCurrentLevel(0);
      setTotalCompleted(0);
    } finally {
      setLoading(false);
    }
  }, [therapyId, userLevel]); // Depender de therapyId y userLevel

  useEffect(() => {
    loadProgressData();
  }, [loadProgressData]); // Cargar cuando cambien las dependencias

  // --- Calcular Porcentaje para la Barra Visual ---
  // Usamos la estimación. Si completedInCurrentLevel supera la estimación, lo limitamos a 100%.
  const progressPercentage = Math.min(100,
    Math.round((completedInCurrentLevel / ESTIMATED_CHALLENGES_PER_LEVEL) * 100)
  );

  // --- Renderizados Condicionales ---
  if (loading) {
    return (
      <div className="flex justify-center items-center p-6">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
        <span className="ml-2 text-gray-500">Cargando progreso...</span>
      </div>
    );
  }

  if (error) {
    return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
                <p className="text-sm text-red-700">{error}</p>
            </div>
             <button onClick={loadProgressData} className="mt-2 text-xs text-red-600 hover:underline">Reintentar</button>
        </div>
    );
  }

  // --- Renderizado Principal ---
  return (
    <div className="space-y-6"> {/* Aumentar espaciado */}

       {/* Nivel General */}
       <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                <Award className="w-5 h-5 mr-2 text-indigo-500" />
                Nivel General Actual
            </h3>
            <span className="text-2xl font-bold text-indigo-600">{userLevel}</span>
       </div>


      {/* Barra de Progreso Visual */}
      <div>
        <div className="flex justify-between mb-1">
          <span className="text-sm font-medium text-blue-700">Progreso en Nivel {userLevel}</span>
          {/* Mostrar conteo vs estimado */}
          <span className="text-sm font-medium text-blue-700">
            {completedInCurrentLevel} / ~{ESTIMATED_CHALLENGES_PER_LEVEL} Retos
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 dark:bg-gray-700 shadow-inner">
          <div
            className="bg-gradient-to-r from-cyan-400 to-blue-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
            role="progressbar"
            aria-valuenow={progressPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
          ></div>
        </div>
         {/* Mensaje opcional si se completó el 100% visual */}
         {progressPercentage === 100 && (
             <p className="text-xs text-right text-green-600 mt-1">¡Nivel casi superado!</p>
         )}
      </div>

       {/* Rutas Emocionales Activas */}
       <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-purple-500"/>
                Áreas de Enfoque Activas
            </h3>
            {activePaths.length > 0 ? (
            <div className="flex flex-wrap gap-2">
                {activePaths.map((path) => (
                <span key={path.id} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium shadow-sm">
                    {path.category.name}
                    {/* Podríamos mostrar el nivel de la ruta si fuera diferente al general */}
                    {/* (Nivel {path.level}) */}
                </span>
                ))}
            </div>
            ) : (
            <p className="text-sm text-gray-500 italic">Actualmente no hay áreas de enfoque específicas activadas.</p>
            )}
       </div>

       {/* Total Retos Completados */}
       <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                Logros Totales
            </h3>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                <p className="text-sm text-green-800">
                    Has completado <span className="font-bold text-xl">{totalCompleted}</span> reto(s) en total.
                </p>
            </div>
       </div>

    </div>
  );
};

export default ProgressOverview;