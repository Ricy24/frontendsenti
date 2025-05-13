// src/pages/dashboard/components/WelcomeCard.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Smile, Bed, Calendar, Moon, Flower2, Zap } from 'lucide-react';

// --- Interfaces y Constantes (Asegúrate que Plant coincide con tu API) ---
interface Plant {
  id: number;
  name: string;
  level: number;
  design: string; // <- Clave para buscar en plantDesigns
  type: string;
  current_streak?: number;
}

const plantDesigns: { [key: string]: string } = {
    'Cactus': '/SVG/planta1.svg',
    'Suculenta': '/SVG/planta2.svg',
    'Helecho': '/SVG/planta3.svg',
    'Rosa': '/SVG/planta4.svg',
    'Lavanda': '/SVG/planta5.svg',
    'Girasol': '/SVG/planta1.svg', // Asegúrate que las rutas son correctas
    'Roble': '/SVG/arboles/arbol1.webp',
    'Pino': '/SVG/arboles/arbol2.webp',
    'Cerezo': '/SVG/arboles/arbol3.webp',
    // Añade más si es necesario y verifica que coincidan con los 'design' de tu API
};

interface UserStats {
  wellnessDays: number;
  averageSleep: number;
  nextAppointment: { date: string | null; time: string | null; type: string };
}

interface WelcomeCardProps {
  userFirstName: string;
  userStats: UserStats;
  todayMood: string | null;
  userPlant: Plant | null; // Prop que recibe la planta (o null)
  onNavigateToCalendar: () => void;
  onOpenSleepModal: () => void;
}

// --- Componente WelcomeCard ---
export const WelcomeCard: React.FC<WelcomeCardProps> = ({
  userFirstName,
  userStats,
  todayMood,
  userPlant, // <-- Recibe la planta desde Dashboard.tsx
  onNavigateToCalendar,
  onOpenSleepModal,
}) => {

  // --- DEBUGGING ---
  // Este console.log es CRUCIAL para saber qué datos está recibiendo este componente.
  // Revisa la consola de tu navegador al cargar el Dashboard.
  console.log('[WelcomeCard] Prop received -> userPlant:', userPlant);
  // --- FIN DEBUGGING ---

  // --- Funciones Helper Internas ---
  const getSleepColor = (hours: number): string => {
    if (hours >= 7 && hours <= 9) return 'text-green-600';
    if (hours >= 6 && hours < 7) return 'text-yellow-600';
    if (hours > 9) return 'text-blue-600';
    return 'text-red-600';
  };

  const getMoodBorderColor = (mood: string | null): string => {
    switch (mood) {
      case 'Excelente': return 'border-yellow-400';
      case 'Bien': return 'border-green-400';
      case 'Regular': return 'border-blue-400';
      case 'Necesito Ayuda': return 'border-red-400';
      default: return 'border-gray-200';
    }
  };

  // --- Cálculo de la URL de la imagen ---
  // Busca la URL en 'plantDesigns' usando la propiedad 'design' de la planta recibida.
  // Si no la encuentra o no hay planta, usa null (o una imagen por defecto si prefieres).
  const plantImageUrl = userPlant
                          ? (plantDesigns[userPlant.design] || '/SVG/planta1.svg') // Usa default si design no existe en plantDesigns
                          : null;

   // --- DEBUGGING ---
   if(userPlant) {
     console.log(`[WelcomeCard] Plant Details: design='${userPlant.design}', Calculated Image URL='${plantImageUrl}'`);
   }
   // --- FIN DEBUGGING ---

  // --- Renderizado del Componente ---
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`flex flex-col lg:flex-row bg-white p-4 sm:p-6 lg:p-8 rounded-3xl shadow-lg relative overflow-hidden border-2 ${getMoodBorderColor(todayMood)}`}
    >
      {/* Contenedor principal para móvil */}
      <div className="flex flex-col w-full">
        {/* Encabezado y Planta (juntos en móvil) */}
        <div className="text-center lg:text-left mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            ¡Bienvenido de nuevo, {userFirstName}!
          </h1>
          <p className="text-gray-600 text-lg mb-4">¿Cómo te sientes hoy?</p>

          {/* Planta en móvil (centrada debajo del título) */}
          <div className="lg:hidden mb-6">
            {userPlant && plantImageUrl ? (
              <motion.div className="text-center">
                <div className="relative inline-block">
                  <motion.img
                    src={plantImageUrl}
                    alt={userPlant.design}
                    className="h-[120px] sm:h-[140px] w-auto object-contain mx-auto" // Reducido solo en móvil
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  />
                  <motion.div
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-2 bg-black/5 rounded-full blur-sm"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                  />
                </div>
                <h3 className="text-lg font-semibold text-emerald-800 mt-3 mb-1">
                  {userPlant.name || 'Mi Planta'}
                </h3>
                <div className="flex items-center justify-center gap-2 text-sm">
                  <span className="text-emerald-600 font-medium">Nivel {userPlant.level}</span>
                  {typeof userPlant.current_streak === 'number' && (
                    <span className="flex items-center gap-1 text-amber-600">
                      <Zap className="w-3.5 h-3.5" />
                      {userPlant.current_streak} días
                    </span>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div className="text-center text-gray-500 italic">
                <Flower2 className="w-12 h-12 mx-auto text-gray-300 mb-2"/>
                <p className="text-sm">Aún no tienes una planta activa.</p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          {/* Bienestar */}
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-3 rounded-2xl shadow-sm border border-purple-100">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-purple-100 rounded-lg">
                  <Smile className="w-4 h-4 text-purple-600" />
                </div>
                <span className="text-sm font-medium text-purple-900">Bienestar</span>
              </div>
              <div className="flex items-center text-purple-700">
                <span className="text-lg font-bold">{userStats?.wellnessDays ?? 0}</span>
                <span className="text-sm ml-1">días</span>
              </div>
            </div>
          </div>

          {/* Sueño */}
          <div className="bg-gradient-to-br from-blue-50 to-sky-50 p-3 rounded-2xl shadow-sm border border-blue-100">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-100 rounded-lg">
                  <Bed className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-blue-900">Sueño</span>
              </div>
              <div className={`flex items-center ${getSleepColor(userStats?.averageSleep ?? 0)}`}>
                <span className="text-lg font-bold">{(userStats?.averageSleep ?? 0).toFixed(1)}</span>
                <span className="text-sm ml-1">h</span>
              </div>
            </div>
          </div>

          {/* Próxima Cita */}
          <div className="bg-gradient-to-br from-emerald-50 to-green-50 p-3 rounded-2xl shadow-sm border border-emerald-100">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-100 rounded-lg">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-sm font-medium text-emerald-900">Próxima</span>
              </div>
              <span className="text-sm font-semibold text-emerald-700">
                {userStats?.nextAppointment?.date
                  ? new Date(userStats.nextAppointment.date + 'T00:00:00').toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'short',
                    })
                  : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Botones (ajustados para móvil) */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6 lg:mb-0">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onNavigateToCalendar}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 font-medium"
          >
            <Calendar className="w-5 h-5" />
            <span>Calendario</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenSleepModal}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-700 rounded-xl hover:shadow-md transition-all duration-300 flex items-center justify-center gap-2 font-medium border border-blue-100"
          >
            <Moon className="w-5 h-5" />
            <span>Registrar sueño</span>
          </motion.button>
        </div>
      </div>

      {/* Planta (desktop - manteniendo tamaño original) */}
      <div className="hidden lg:flex lg:w-1/3 items-center justify-center lg:border-l lg:border-gray-100 lg:pl-8">
        {userPlant && plantImageUrl ? (
          <motion.div
            key={userPlant.id}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className="relative">
              <motion.img
                src={plantImageUrl}
                alt={userPlant.design}
                className="h-[260px] w-auto object-contain mx-auto" // Tamaño original en desktop
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-black/5 rounded-full blur-sm"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              />
            </div>
            <h3 className="text-xl font-semibold text-emerald-800 mt-4 mb-1">
              {userPlant.name || 'Mi Planta'}
            </h3>
            <div className="flex items-center justify-center gap-3 text-sm">
              <span className="text-emerald-600 font-medium">Nivel {userPlant.level}</span>
              {typeof userPlant.current_streak === 'number' && (
                <span className="flex items-center gap-1 text-amber-600">
                  <Zap className="w-4 h-4" />
                  {userPlant.current_streak} días
                </span>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-center text-gray-500 italic"
          >
            <Flower2 className="w-16 h-16 mx-auto text-gray-300 mb-2"/>
            <p>Aún no tienes una planta activa.</p>
            <p className="text-xs">¡Únete o crea una terapia!</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};