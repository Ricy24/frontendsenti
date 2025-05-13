 // src/pages/dashboard/components/MoodModal.tsx
 import React from 'react';
 import { motion, AnimatePresence } from 'framer-motion';
 interface MoodModalProps {
 isOpen: boolean;
 selectedMood: string | null;
 moodDescription: string;
 setMoodDescription: (value: string) => void;
 onClose: () => void;
 onSave: () => void;
 needsHelp?: boolean; // Añadimos esta prop
 }
 export const MoodModal: React.FC<MoodModalProps> = ({
 isOpen,
 selectedMood,
 moodDescription,
 setMoodDescription,
 onClose,
 onSave,
 needsHelp = false // Valor por defecto
 }) => {
 // Evitar múltiples renderizados
 if (!isOpen || !selectedMood) return null;
 return (
 <AnimatePresence>
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
 onClick={onClose}
 >
 <motion.div
 initial={{ scale: 0.9, y: 20, opacity: 0 }}
 animate={{ scale: 1, y: 0, opacity: 1 }}
 exit={{ scale: 0.9, y: 20, opacity: 0 }}
 transition={{ type: 'spring', damping: 15, stiffness: 200 }}
 className="bg-white p-6 rounded-3xl shadow-xl max-w-md w-full"
 onClick={(e) => e.stopPropagation()}
 >
 <h3 className="text-lg font-semibold text-gray-800 mb-1">
 Te sientes: <span className="font-bold">{selectedMood}</span>
 </h3>
 <p className="text-sm text-gray-600 mb-4">
 {needsHelp
 ? "Cuéntanos más sobre tu situación para poder ayudarte mejor"
 : "¿Hay algo más que quieras compartir?"}
 </p>
 <textarea
         value={moodDescription}
         onChange={(e) => setMoodDescription(e.target.value)}
         placeholder={needsHelp 
           ? "Describe tu situación actual..."
           : "Opcional: Describe brevemente cómo te sientes, qué pasó..."}
         className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none text-sm"
         rows={4}
       />
       
       <div className="mt-5 flex gap-3 justify-end">
         <motion.button
           whileHover={{ scale: 1.05 }}
           whileTap={{ scale: 0.95 }}
           onClick={onClose}
           className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
         >
           Cancelar
         </motion.button>
         <motion.button
           whileHover={{ scale: 1.05 }}
           whileTap={{ scale: 0.95 }}
           onClick={onSave}
           className="px-5 py-2 bg-indigo-600 text-white rounded-xl shadow-md hover:bg-indigo-700 transition-colors text-sm font-medium"
         >
           {needsHelp ? "Continuar" : "Guardar"}
         </motion.button>
       </div>
     </motion.div>
   </motion.div>
 </AnimatePresence>
 );
 };    