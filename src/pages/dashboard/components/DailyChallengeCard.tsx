import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Trophy, FlameIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DailyChallengeCardProps {
  isCompleted: boolean;
  streak?: number;
}

export const DailyChallengeCard: React.FC<DailyChallengeCardProps> = ({ 
  isCompleted,
  streak = 0
}) => {
  const navigate = useNavigate();

  const handleButtonClick = () => {
    if (isCompleted) {
      navigate('/dashboard/therapy');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
      <div className="relative p-3 sm:p-4 md:p-5">
        {/* Fondo con gradiente elegante y animado */}
        <div className={`absolute inset-0 ${
          isCompleted 
            ? 'bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-pink-100/30 via-sky-100/30 to-violet-100/30 dark:from-pink-900/20 dark:via-sky-900/20 dark:to-violet-900/20'
            : 'bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-gray-100/30 via-slate-100/30 to-zinc-100/30 dark:from-gray-800/30 dark:via-slate-800/30 dark:to-zinc-800/30'
        }`} />
        
        <div className="relative flex items-start gap-3 sm:gap-4">
          {/* Contenido y progreso */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <h3 className="text-sm sm:text-base font-medium text-gray-900 dark:text-gray-100">
                Reto diario
              </h3>
              <div className={`
                w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center flex-shrink-0
                ${isCompleted 
                  ? 'bg-gradient-to-br from-amber-100 to-amber-200 text-amber-600 dark:from-amber-900/40 dark:to-amber-800/40 dark:text-amber-400' 
                  : 'bg-gradient-to-br from-slate-100 to-gray-200 text-gray-400 dark:from-gray-800 dark:to-gray-700 dark:text-gray-500'}
              `}>
                {isCompleted ? <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </div>
            </div>
            
            {/* Racha */}
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <FlameIcon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                isCompleted ? 'text-orange-500' : 'text-gray-400'
              }`} />
              <span className={`text-xs sm:text-sm font-medium ${
                isCompleted 
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent'
                  : 'text-gray-500 dark:text-gray-400'
              }`}>
                {streak} días de racha
              </span>
            </div>
            
            <div className="relative h-2.5 rounded-full mb-2 sm:mb-3 overflow-hidden bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700/50 dark:to-gray-600/50">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: isCompleted ? '100%' : '0%' }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className={`absolute inset-0 ${
                  isCompleted
                    ? 'bg-gradient-to-r from-amber-300 via-orange-400 to-pink-500 opacity-80'
                    : 'bg-gradient-to-r from-gray-300 via-slate-300 to-zinc-300 opacity-50 dark:from-gray-600 dark:via-slate-600 dark:to-zinc-600'
                }`}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleButtonClick}
              className={`
                w-full py-2 sm:py-2.5 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors
                ${isCompleted
                  ? 'bg-gradient-to-br from-amber-50 to-orange-50 text-amber-700 hover:from-amber-100 hover:to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20 dark:text-amber-400 cursor-pointer'
                  : 'bg-gradient-to-br from-slate-50 to-gray-50 text-gray-600 hover:from-slate-100 hover:to-gray-100 dark:from-gray-800/50 dark:to-slate-800/50 dark:text-gray-400'}
              `}
            >
              {isCompleted ? '¡Ver mi progreso!' : 'Completar reto'}
            </motion.button>
          </div>

          {/* Imagen del Koala */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 flex-shrink-0">
            <img
              src="/Koala.webp"
              alt="Koala motivador"
              className={`absolute top-0 right-0 w-full h-full object-contain transition-opacity duration-300 ${
                isCompleted ? 'opacity-100' : 'opacity-50 filter grayscale'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
