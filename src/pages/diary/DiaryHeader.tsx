import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, PlusCircle } from 'lucide-react';

interface DiaryHeaderProps {
  onWriteToday: () => void;
}

const DiaryHeader: React.FC<DiaryHeaderProps> = ({ onWriteToday }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 p-2 sm:p-3 rounded-full">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-800">
              Diario
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm md:text-base hidden sm:block">
              Un espacio para tus reflexiones
            </p>
          </div>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onWriteToday}
          className="group flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm sm:text-base font-medium shadow-sm hover:shadow-md w-auto justify-center transition-all duration-300 mt-2 sm:mt-0"
        >
          <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>Nueva</span>
        </motion.button>
      </motion.header>
    </div>
  );
};

export default DiaryHeader;