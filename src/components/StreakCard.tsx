import React from 'react';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

interface StreakCardProps {
  currentStreak: number;
  longestStreak: number;
}

const StreakCard: React.FC<StreakCardProps> = ({ currentStreak, longestStreak }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-2xl shadow-glass-sm"
    >
      <div className="flex items-center gap-3 mb-4">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="p-2 rounded-full bg-orange-500/10"
        >
          <Flame className="w-6 h-6 text-orange-500" />
        </motion.div>
        <h3 className="text-lg font-semibold">Racha de Seguimiento</h3>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-4 bg-orange-50 rounded-xl">
          <p className="text-2xl font-bold text-orange-500">{currentStreak}</p>
          <p className="text-sm text-gray-600">Racha actual</p>
        </div>
        <div className="text-center p-4 bg-purple-50 rounded-xl">
          <p className="text-2xl font-bold text-purple-500">{longestStreak}</p>
          <p className="text-sm text-gray-600">Mejor racha</p>
        </div>
      </div>
    </motion.div>
  );
};

export default StreakCard;
