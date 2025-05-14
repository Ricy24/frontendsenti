// src/pages/dashboard/components/MoodTracker.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, SmileyWink, SmileyMeh, SmileySad, Smiley, CheckCircle } from 'phosphor-react';
import { MoodModal } from './MoodModal'; // Asegúrate que la ruta sea correcta

interface MoodTrackerProps {
  /** El estado de ánimo actualmente seleccionado */
  selectedMood: string | null;
  /** Función a llamar cuando se selecciona un estado de ánimo */
  onMoodSelect: (mood: string, description?: string) => void;
  // onNeedHelp ya no es necesario aquí para el flujo principal de guardado
}

const moodTrackerOptions = [
  { label: 'Excelente', icon: Star, color: 'bg-yellow-500', borderColor: 'border-yellow-300', description: 'Me siento genial hoy' },
  { label: 'Bien', icon: SmileyWink, color: 'bg-green-500', borderColor: 'border-green-300', description: 'Estoy tranquilo/a' },
  { label: 'Regular', icon: SmileyMeh, color: 'bg-blue-500', borderColor: 'border-blue-300', description: 'Podría estar mejor' },
  { label: 'Necesito Ayuda', icon: SmileySad, color: 'bg-red-500', borderColor: 'border-red-300', description: 'No me siento bien' },
];

export const MoodTracker: React.FC<MoodTrackerProps> = ({ selectedMood, onMoodSelect }) => {
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [tempMood, setTempMood] = useState<string | null>(null);
  const [moodDescription, setMoodDescription] = useState('');

  /** Maneja el clic en una opción de estado de ánimo */
  const handleMoodClick = (mood: string) => {
    setTempMood(mood);
    setShowMoodModal(true); // Siempre abrir el modal para añadir/confirmar descripción
  };

  /** Maneja el cierre del modal */
  const handleCloseModal = () => {
    setShowMoodModal(false);
    setTempMood(null);
    setMoodDescription('');
  };

  /** Maneja el guardado desde el modal */
  const handleSaveMood = () => {
    if (!tempMood) return;

    // Siempre llamamos a onMoodSelect. El componente Dashboard se encargará de la lógica
    // específica de "Necesito Ayuda" (como la navegación) después de este llamado.
    onMoodSelect(tempMood, moodDescription || undefined);

    handleCloseModal();
  };

  return (
    <>
      {/* --- Componente del Tracker UI --- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-gradient-to-b from-purple-50 to-indigo-50 p-4 sm:p-5 rounded-2xl shadow-md flex flex-col sticky top-6 border border-purple-200"
      >
        {/* Encabezado */}
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-purple-200 p-2.5 rounded-xl shadow-sm">
            <Smiley size={24} className="text-purple-700" weight="fill" />
          </div>
          <div className="flex-grow">
            <h3 className="text-xl font-bold text-gray-800 hidden sm:block">¿Cómo te sientes hoy?</h3>
            {/* Vista móvil del título */}
            <div className="sm:hidden">
              <h3 className="text-base font-bold text-gray-800">Tu estado de ánimo</h3>
              <p className="text-xs text-gray-600 mt-0.5">
                {selectedMood ? `Seleccionado: ${selectedMood}` : 'Selecciona cómo te sientes'}
              </p>
            </div>
          </div>
        </div>

        {/* Contenedor de opciones */}
        <div className="flex-grow space-y-0 sm:space-y-3">
          {/* Vista Móvil */}
          <div className="sm:hidden">
            <div className="grid grid-cols-4 gap-2 bg-white/50 p-2 rounded-xl">
              {moodTrackerOptions.map((moodOption) => {
                const isSelected = selectedMood === moodOption.label; // CORREGIDO: "Necesito Ayuda" PUEDE estar seleccionado
                const isHelpButtonButNotSelected = moodOption.label === 'Necesito Ayuda' && !isSelected;

                return (                  <motion.button
                    key={moodOption.label}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleMoodClick(moodOption.label)}
                    className={`relative p-3 rounded-xl flex flex-col items-center gap-1 transition-all duration-200 ${
                      isSelected
                        ? moodOption.label === 'Necesito Ayuda'
                          ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-lg text-white' // Estilo seleccionado para Necesito Ayuda
                          : `${moodOption.color} shadow-lg text-white` // Estilo seleccionado para otros moods
                        : isHelpButtonButNotSelected
                        ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-md text-white' // Estilo específico para 'Necesito Ayuda' no seleccionado
                        : `${moodOption.color} bg-opacity-20 hover:bg-opacity-30` // Estilo normal no seleccionado
                    }`}
                  >
                    <moodOption.icon
                      size={24}
                      className={isSelected || isHelpButtonButNotSelected ? 'text-white' : moodOption.color.includes('yellow') ? 'text-yellow-600' : moodOption.color.includes('green') ? 'text-green-600' : moodOption.color.includes('blue') ? 'text-blue-600' : 'text-red-600'}
                      weight="fill"
                    />
                    <span className={`text-[10px] font-medium ${
                      isSelected || isHelpButtonButNotSelected ? 'text-white' : 'text-gray-600'
                    }`}>
                      {moodOption.label.split(' ')[0]}
                    </span>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 bg-white rounded-full p-0.5"
                      >
                        <CheckCircle size={12} className={`${
                          moodOption.color.includes('yellow') ? 'text-yellow-500' :
                          moodOption.color.includes('green') ? 'text-green-500' :
                          moodOption.color.includes('blue') ? 'text-blue-500' :
                          'text-red-500' // Para "Necesito Ayuda" si está seleccionado
                        }`} weight="fill" />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Descripción del estado seleccionado en móvil */}
            <motion.div
              key={selectedMood || 'no-mood'} 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className="mt-3 text-center px-3 h-6"
            >
              {selectedMood ? ( // CORREGIDO: Muestra descripción si hay CUALQUIER selectedMood
                <p className="text-xs text-gray-600">
                  {moodTrackerOptions.find(m => m.label === selectedMood)?.description}
                </p>
              ) : (
                <p className="text-xs text-gray-500 italic">
                  Toca un ícono para registrar tu ánimo
                </p>
              )}
            </motion.div>
          </div>

          {/* Vista Desktop */}
          <div className="hidden sm:block space-y-3">
            {moodTrackerOptions.map((moodOption) => {
              const isSelected = selectedMood === moodOption.label; // CORREGIDO: "Necesito Ayuda" PUEDE estar seleccionado
              const isHelpButtonButNotSelected = moodOption.label === 'Necesito Ayuda' && !isSelected;

              return (
                <motion.button
                  key={moodOption.label}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleMoodClick(moodOption.label)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200
                    ${isSelected
                      ? `${moodOption.color} text-white ${moodOption.borderColor} border shadow` // Seleccionado
                      : isHelpButtonButNotSelected
                      ? `bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 hover:shadow` // Estilo específico para 'Necesito Ayuda' no seleccionado
                      : 'bg-white hover:bg-gray-50 text-gray-800 border border-gray-100 hover:shadow' // Normal
                    }`}
                >
                  <div className={`p-2 rounded-lg transition-all duration-200 ${
                    isSelected ? 'bg-white/30 border border-white/50' 
                               : moodOption.color // Fondo coloreado para no seleccionados (incluido "Necesito Ayuda" no seleccionado)
                  }`}>
                    {/* Para que el ícono de Necesito Ayuda no seleccionado se vea bien, su color de texto debe ser blanco si el fondo es rojo.
                        Si moodOption.color ya es el color de fondo del div, el ícono necesita color blanco.
                    */}
                    <moodOption.icon 
                        size={22} 
                        className={isSelected || moodOption.label === 'Necesito Ayuda' ? 'text-white' : 'text-white' /* O ajustar según el color de fondo de moodOption.color */}
                        weight="fill" 
                    />
                  </div>
                  <div className="text-left flex-grow">
                    <span className={`font-semibold text-base ${
                      isSelected ? 'text-white' 
                                 : isHelpButtonButNotSelected ? 'text-red-800' 
                                 : 'text-gray-800'
                    }`}>
                      {moodOption.label}
                    </span>
                    <p className={`text-xs mt-0.5 ${
                      isSelected ? 'text-white/80' 
                                 : isHelpButtonButNotSelected ? 'text-red-600' 
                                 : 'text-gray-500'
                    }`}>
                      {moodOption.description}
                    </p>
                  </div>
                  {isSelected && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <CheckCircle size={22} className="text-white" weight="fill" />
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* --- Componente Modal --- */}
      <MoodModal
        isOpen={showMoodModal}
        selectedMood={tempMood}
        moodDescription={moodDescription}
        setMoodDescription={setMoodDescription}
        onClose={handleCloseModal}
        onSave={handleSaveMood}
        needsHelp={tempMood === 'Necesito Ayuda'}
      />
    </>
  );
};