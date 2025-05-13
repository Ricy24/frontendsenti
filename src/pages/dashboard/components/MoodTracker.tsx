// src/pages/dashboard/components/MoodTracker.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion'; // AnimatePresence no es estrictamente necesario aquí si MoodModal lo maneja
import { Star, SmileyWink, SmileyMeh, SmileySad, Smiley, CheckCircle } from 'phosphor-react';
import { MoodModal } from './MoodModal'; // Asegúrate que la ruta sea correcta

interface MoodTrackerProps {
  /** El estado de ánimo actualmente seleccionado y guardado (viene del padre) */
  selectedMood: string | null;
  /** Función a llamar cuando se guarda un estado de ánimo normal (puede recibir descripción) */
  onMoodSelect: (mood: string, description: string) => void;
  /** Función a llamar cuando se selecciona y guarda 'Necesito Ayuda' (puede recibir descripción) */
  onNeedHelp: (description: string) => void; // Cambiado para recibir la descripción
}

const moodTrackerOptions = [
  { label: 'Excelente', icon: Star, color: 'bg-yellow-500', borderColor: 'border-yellow-300', description: 'Me siento genial hoy' },
  { label: 'Bien', icon: SmileyWink, color: 'bg-green-500', borderColor: 'border-green-300', description: 'Estoy tranquilo/a' },
  { label: 'Regular', icon: SmileyMeh, color: 'bg-blue-500', borderColor: 'border-blue-300', description: 'Podría estar mejor' },
  { label: 'Necesito Ayuda', icon: SmileySad, color: 'bg-red-500', borderColor: 'border-red-300', description: 'No me siento bien' },
];

export const MoodTracker: React.FC<MoodTrackerProps> = ({ selectedMood, onMoodSelect, onNeedHelp }) => {
  // Estado para controlar la visibilidad del modal
  const [showMoodModal, setShowMoodModal] = useState(false);
  // Estado para la descripción escrita en el modal
  const [moodDescription, setMoodDescription] = useState('');
  // Estado para saber si el modal se abrió por 'Necesito Ayuda'
  const [pendingHelpMood, setPendingHelpMood] = useState(false);
  // Estado para guardar temporalmente el mood seleccionado antes de confirmar en el modal
  const [tempMood, setTempMood] = useState<string | null>(null);

  /** Maneja el clic en una opción de estado de ánimo */
  const handleMoodClick = (isHelp: boolean, mood: string) => {
    setTempMood(mood); // Guarda el mood clickeado temporalmente
    setPendingHelpMood(isHelp); // Marca si es la opción de ayuda
    setMoodDescription(''); // Resetea la descripción cada vez que se abre el modal
    setShowMoodModal(true); // Abre el modal
  };

  /** Maneja el guardado desde el modal */
  const handleSaveMood = () => {
    // --- PASO 1: Capturar los valores actuales ANTES de resetear el estado ---
    const moodToSave = tempMood;
    const descriptionToSave = moodDescription;
    const shouldCallHelp = pendingHelpMood;

    // --- PASO 2: Actualizar el estado local PRIMERO para cerrar/ocultar el modal ---
    // Esto evita que el modal reaparezca si el padre causa un re-render
    setShowMoodModal(false);
    setPendingHelpMood(false);
    setTempMood(null);
    // No reseteamos la descripción aquí todavía, la necesitamos para las props

    // --- PASO 3: Llamar a las funciones del padre DESPUÉS ---
    if (moodToSave) {
      if (shouldCallHelp) {
        // Si era 'Necesito Ayuda', llamamos a onNeedHelp
        onNeedHelp(descriptionToSave);
        // Opcional: Decide si también quieres registrar 'Necesito Ayuda' como un mood normal.
        // Si es así, descomenta la siguiente línea. Si no, `onNeedHelp` es suficiente.
        // onMoodSelect(moodToSave, descriptionToSave);
      } else {
        // Si era un mood normal, llamamos a onMoodSelect
        onMoodSelect(moodToSave, descriptionToSave);
      }
    }

    // --- PASO 4: Resetear la descripción ahora que ya se envió ---
    setMoodDescription('');
  };

  /** Maneja el cierre del modal (botón Cancelar o clic fuera) */
  const handleCloseModal = () => {
    setShowMoodModal(false); // Cierra el modal
    // Resetea los estados temporales relacionados con el modal
    setPendingHelpMood(false);
    setTempMood(null);
    setMoodDescription('');
  }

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
                // El mood seleccionado es el que viene del padre, *excepto* 'Necesito Ayuda' que no persiste como seleccionado
                const isSelected = selectedMood === moodOption.label && moodOption.label !== 'Necesito Ayuda';
                const isHelp = moodOption.label === 'Necesito Ayuda';

                return (
                  <motion.button
                    key={moodOption.label}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleMoodClick(isHelp, moodOption.label)}
                    className={`relative p-3 rounded-xl flex flex-col items-center gap-1 transition-all duration-200 ${
                      isSelected
                        ? `${moodOption.color} shadow-lg` // Estilo seleccionado
                        : isHelp
                        ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-md' // Estilo 'Necesito Ayuda'
                        : `${moodOption.color} bg-opacity-20 hover:bg-opacity-30` // Estilo normal no seleccionado
                    }`}
                  >
                    <moodOption.icon
                      size={24}
                      className={isSelected || isHelp ? 'text-white' : moodOption.color.includes('yellow') ? 'text-yellow-600' : moodOption.color.includes('green') ? 'text-green-600' : moodOption.color.includes('blue') ? 'text-blue-600' : 'text-red-600'}
                      weight="fill"
                    />
                    <span className={`text-[10px] font-medium ${
                      isSelected || isHelp ? 'text-white' : 'text-gray-600'
                    }`}>
                      {/* Muestra solo la primera palabra para ahorrar espacio en móvil */}
                      {moodOption.label.split(' ')[0]}
                    </span>
                    {/* Indicador de check si está seleccionado */}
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
                          'text-red-500' // Este caso no debería ocurrir si isSelected=true y isHelp=false
                        }`} weight="fill" />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Descripción del estado seleccionado en móvil */}
            <motion.div
              key={selectedMood || 'no-mood'} // Añadir key para animar cambio
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }} // Opcional: animación al cambiar
              transition={{ duration: 0.2 }}
              className="mt-3 text-center px-3 h-6" // Altura fija para evitar saltos
            >
              {selectedMood && selectedMood !== 'Necesito Ayuda' ? (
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
              const isSelected = selectedMood === moodOption.label && moodOption.label !== 'Necesito Ayuda';
              const isHelp = moodOption.label === 'Necesito Ayuda';

              return (
                <motion.button
                  key={moodOption.label}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleMoodClick(isHelp, moodOption.label)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200
                    ${isSelected
                      ? `${moodOption.color} text-white ${moodOption.borderColor} border shadow` // Seleccionado
                      : isHelp
                      ? `bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 hover:shadow` // Ayuda
                      : 'bg-white hover:bg-gray-50 text-gray-800 border border-gray-100 hover:shadow' // Normal
                    }`}
                >
                  {/* Icono */}
                  <div className={`p-2 rounded-lg transition-all duration-200 ${
                    isSelected ? 'bg-white/30 border border-white/50' : moodOption.color // Fondo coloreado para no seleccionados
                  }`}>
                    <moodOption.icon size={22} className="text-white" weight="fill" />
                  </div>

                  {/* Texto */}
                  <div className="text-left flex-grow">
                    <span className={`font-semibold text-base ${
                      isSelected ? 'text-white' : isHelp ? 'text-red-800' : 'text-gray-800'
                    }`}>
                      {moodOption.label}
                    </span>
                    <p className={`text-xs mt-0.5 ${
                      isSelected ? 'text-white/80' : isHelp ? 'text-red-600' : 'text-gray-500'
                    }`}>
                      {moodOption.description}
                    </p>
                  </div>

                  {/* Checkmark si está seleccionado */}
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
      {/* Renderizado fuera del div principal del tracker */}
      {/* AnimatePresence ya está dentro de MoodModal, no es necesario aquí */}
      <MoodModal
        isOpen={showMoodModal}
        selectedMood={tempMood} // Muestra el mood temporalmente seleccionado
        moodDescription={moodDescription}
        setMoodDescription={setMoodDescription}
        onClose={handleCloseModal} // Usa la función de cierre dedicada
        onSave={handleSaveMood} // Usa la función de guardado corregida
        needsHelp={pendingHelpMood} // Pasa el flag para el texto correcto
      />
    </>
  );
};