// src/pages/therapy/complements/DailyComponents.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, BookOpen, Sparkles, Bot, Waves, Loader2, AlertCircle } from 'lucide-react'; // Importar iconos necesarios
import GuidedMeditationPlayer from './GuidedMeditationPlayer';
import { fetchDailyComponentStatus, DailyComponentStatus } from '../../../services/api'; // Importar la nueva función y el tipo

// --- Props Actualizadas ---
interface DailyComponentsProps {
  therapyId: number;
  onComponentComplete?: () => void; // Hacerla opcional o eliminarla si no es necesaria
}

const DailyComponents: React.FC<DailyComponentsProps> = ({
  therapyId,
  onComponentComplete // Ahora es opcional
}) => {
  const navigate = useNavigate();
  const [showMeditation, setShowMeditation] = useState(false);

  // --- Estado Interno ---
  const [componentStatus, setComponentStatus] = useState<DailyComponentStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // --- Función para Cargar el Estado ---
  const loadStatus = useCallback(async () => {
    if (!therapyId) return; // No hacer nada si no hay therapyId

    setLoading(true);
    setError(null);
    try {
      const statusData = await fetchDailyComponentStatus(therapyId);
      setComponentStatus(statusData);
    } catch (err: any) {
      setError(err.message || 'Error al cargar el estado de los componentes.');
      setComponentStatus(null); // Limpiar estado en caso de error
    } finally {
      setLoading(false);
    }
  }, [therapyId]); // Depende de therapyId

  // --- Cargar Estado al Montar o si therapyId cambia ---
  useEffect(() => {
    loadStatus();
  }, [loadStatus]); // Ejecutar cuando loadStatus (y por ende therapyId) cambie

  // --- Función para manejar la finalización de la meditación ---
  const handleMeditationCompleted = () => {
    loadStatus(); // Recargar el estado de este componente
    setShowMeditation(false); // Ocultar el reproductor
    if (onComponentComplete) {
      onComponentComplete(); // Llama a la función de TherapyPage si se proporcionó
    }
  };

  // --- Definición de Componentes (Usa estado interno) ---
  const components = [
    {
      id: 'meditation',
      title: 'Meditación Guiada AI',
      description: 'Sesión personalizada con IA que se adapta a tu estado emocional',
      icon: Brain,
      color: 'from-violet-500 to-purple-600',
      bgGlow: 'violet',
      features: ['Asistente IA', 'Adaptativo', 'Personalizado'],
      // Usa el estado interno, con valores por defecto por si aún no ha cargado
      completed: componentStatus?.completed?.meditation ?? false, // CORREGIDO: usa meditation
      action: () => setShowMeditation(true),
      showHistory: false // La meditación no suele tener historial visible aquí
    },
    {
      id: 'diary',
      title: 'Diario Reflexivo',
      description: 'Espacio para explorar y documentar tus pensamientos',
      icon: BookOpen,
      color: 'from-blue-500 to-cyan-500',
      bgGlow: 'blue',
      features: ['Privado', 'Guiado', 'Análisis'],
      // Usa el estado interno
      completed: componentStatus?.completed?.diary ?? false, // CORREGIDO: usa diary
      action: () => navigate('/dashboard/diary/emotions'), // Navega a la página del diario
      showHistory: true // Puede tener sentido ver el historial del diario
    }
  ];

  // --- Renderizado Condicional ---

  if (loading) {
    return (
      <div className="flex justify-center items-center p-10 text-gray-500">
        <Loader2 className="animate-spin mr-2" /> Cargando práctica diaria...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-red-600 bg-red-50 rounded-lg border border-red-200">
        <AlertCircle className="w-8 h-8 mb-2" />
        <p className="font-medium">Error al cargar</p>
        <p className="text-sm text-center mb-3">{error}</p>
        <button
          onClick={loadStatus}
          className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
        >
          Reintentar
        </button>
      </div>
    );
  }

  // Si se está mostrando la meditación
  if (showMeditation) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setShowMeditation(false)}
          className="text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1 mb-2" // Estilo ajustado
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Volver
        </button>
        {/* Pasa la función para refrescar este componente */}
        <GuidedMeditationPlayer
          therapyId={therapyId}
          onMeditationComplete={handleMeditationCompleted}
        />
      </div>
    );
  }

  // Mostrar la lista de componentes
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {components.map((component) => (
        <div key={component.id} className="relative overflow-hidden rounded-xl border border-gray-200 transition-all duration-300 hover:shadow-lg bg-white"> {/* Fondo blanco */}
          {/* Efecto de brillo */}
          <div className={`absolute -inset-4 opacity-15 bg-gradient-radial ${component.color} blur-3xl rounded-full transition-opacity duration-500 ${
            component.completed ? 'opacity-0 scale-0' : 'opacity-20 scale-100' // Animación más suave
          }`} />

          <div className="relative p-6 space-y-4"> {/* Añadir espacio interno */}
            <div className="flex items-start justify-between">
              <div className={`p-3 rounded-lg bg-gradient-to-br ${component.color} text-white shadow-sm`}> {/* Sombra sutil */}
                <component.icon className="w-6 h-6" />
              </div>
              {component.completed && (
                <span className="px-2.5 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full shadow-xs border border-green-200"> {/* Más destacado */}
                  ✓ Completado
                </span>
              )}
            </div>

            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2"> {/* Texto más oscuro */}
              {component.title}
              {component.id === 'meditation' && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium text-purple-800 bg-purple-100 rounded-full border border-purple-200"> {/* Borde */}
                  <Bot className="w-3 h-3 mr-1" />
                  IA
                </span>
              )}
            </h3>

            <p className="text-sm text-gray-600 leading-relaxed"> {/* Leading */}
              {component.description}
            </p>

            <div className="flex flex-wrap gap-1.5"> {/* Gap más pequeño */}
              {component.features.map((feature, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-0.5 text-xs bg-gray-100 text-gray-800 rounded border border-gray-200" /* Borde y texto */
                >
                  {index === 0 && component.id === 'meditation' ? <Sparkles className="w-3 h-3 mr-1 text-purple-500" /> : null}
                  {feature}
                </span>
              ))}
            </div>

            {/* El botón siempre será visible, cambia su texto y acción */}
            <button
              onClick={component.action}
              disabled={component.completed && !component.showHistory} // Deshabilitar si está completo y no es para ver historial
              className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                component.completed
                  ? (component.showHistory
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300 focus:ring-gray-400' // Estilo "Ver Historial"
                      : 'bg-green-50 text-green-600 border border-green-200 cursor-not-allowed' // Estilo "Completado (inactivo)"
                    )
                  : `bg-gradient-to-r ${component.color} text-white hover:shadow-lg transform hover:-translate-y-0.5 focus:ring-purple-500` // Estilo "Comenzar"
              }`}
            >
              {component.completed ? (component.showHistory ? 'Ver registro' : 'Hecho Hoy') : 'Comenzar'}
            </button>
          </div>

          {/* Decorative elements */}
          <div className="absolute bottom-0 right-0 mb-2 mr-2 opacity-5 pointer-events-none">
             {/* Podrías usar iconos diferentes */}
             {component.id === 'meditation' ? (
               <Brain className="w-16 h-16 text-purple-200 transform -rotate-12" />
             ) : (
               <BookOpen className="w-16 h-16 text-blue-200 transform rotate-12" />
             )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DailyComponents;