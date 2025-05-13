import React, { Dispatch, SetStateAction } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CustomizePlantModalProps {
  showCustomizePlant: number | null;
  setShowCustomizePlant: Dispatch<SetStateAction<number | null>>;
  newPlantName: string;
  setNewPlantName: Dispatch<SetStateAction<string>>;
  onCustomizePlant: (terapiaId: number) => void;
}

const CustomizePlantModal: React.FC<CustomizePlantModalProps> = ({
  showCustomizePlant,
  setShowCustomizePlant,
  newPlantName,
  setNewPlantName,
  onCustomizePlant,
}) => {
  return (
    <AnimatePresence>
      {showCustomizePlant && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
          onClick={() => setShowCustomizePlant(null)}
        >
          <motion.div
            initial={{ scale: 0.9, y: -20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Renombrar Planta</h3>
            <input
              type="text"
              value={newPlantName}
              onChange={(e) => setNewPlantName(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500 text-sm"
              placeholder="Nuevo nombre"
              maxLength={30}
            />
            <div className="flex gap-3">
              <button
                onClick={() => onCustomizePlant(showCustomizePlant)}
                disabled={!newPlantName.trim()}
                className="flex-1 py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Guardar
              </button>
              <button
                onClick={() => setShowCustomizePlant(null)}
                className="flex-1 py-2 px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 transition-colors text-sm font-medium"
              >
                Cancelar
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CustomizePlantModal;