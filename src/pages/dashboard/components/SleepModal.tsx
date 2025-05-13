// src/pages/dashboard/components/SleepModal.tsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon } from 'lucide-react';

interface SleepModalProps {
  isOpen: boolean;
  hoursSlept: string;
  setHoursSlept: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export const SleepModal: React.FC<SleepModalProps> = ({
  isOpen,
  hoursSlept,
  setHoursSlept,
  onClose,
  onSave,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
            className="bg-white p-6 rounded-3xl shadow-xl max-w-xs w-full"
          >
            <div className="flex items-center gap-2 mb-4">
              <Moon className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">Registrar Sueño</h3>
            </div>
            <label htmlFor="hoursSlept" className="block text-sm font-medium text-gray-600 mb-1">
              ¿Cuántas horas dormiste anoche?
            </label>
            <input
              id="hoursSlept"
              type="number"
              value={hoursSlept}
              onChange={(e) => setHoursSlept(e.target.value)}
              placeholder="Ej: 7.5"
              className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm"
              step="0.1"
              min="0"
              max="24"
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
                className="px-5 py-2 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Guardar
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};