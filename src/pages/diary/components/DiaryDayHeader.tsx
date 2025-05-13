import React from 'react';
import { motion } from 'framer-motion';
import { Download, ChevronDown, Calendar } from 'lucide-react';
import { DayEntries } from '../types';
import { exportDayPDF } from '@/services/api';
import toast from 'react-hot-toast';

interface DiaryDayHeaderProps {
  day: DayEntries;
  isExpanded: boolean;
  onToggle: () => void;
  onExport: () => void;
}

const emotionOptions = [
  { value: 'alegre', label: 'Día alegre', icon: '😊', color: 'bg-yellow-100' },
  { value: 'triste', label: 'Día triste', icon: '😔', color: 'bg-blue-100' },
  { value: 'productivo', label: 'Día productivo', icon: '💼', color: 'bg-green-100' },
  { value: 'estresante', label: 'Día estresante', icon: '😓', color: 'bg-red-100' },
  { value: 'gratitud', label: 'Día de gratitud', icon: '🙏', color: 'bg-purple-100' },
  { value: 'caotico', label: 'Día caótico', icon: '🌀', color: 'bg-orange-100' },
  { value: 'relajante', label: 'Día relajante', icon: '🧘', color: 'bg-teal-100' },
  { value: 'emocionante', label: 'Día emocionante', icon: '🎉', color: 'bg-pink-100' },
  { value: 'reflexion', label: 'Día de reflexión', icon: '🤔', color: 'bg-indigo-100' },
  { value: 'vacio', label: 'Día vacío', icon: '😶', color: 'bg-gray-100' },
];

const DiaryDayHeader: React.FC<DiaryDayHeaderProps> = ({ day, isExpanded, onToggle, onExport }) => {
  const handleExportDayPDF = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await exportDayPDF(day.date);
      toast.success('Día exportado a PDF');
    } catch (error) {
      toast.error('Error al exportar el día a PDF');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      weekday: date.toLocaleDateString('es-ES', { weekday: 'long' }),
      day: date.getDate(),
      month: date.toLocaleDateString('es-ES', { month: 'long' }),
      year: date.getFullYear()
    };
  };

  const formattedDate = formatDate(day.date);
  const dominantEmotion = emotionOptions.find((opt) => opt.value === day.dominant_emotion);
  const numEntries = day.entries?.length || 0;

  return (
    <div
      className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 flex justify-between items-center cursor-pointer hover:bg-blue-50/20 transition-colors mb-5"
      onClick={onToggle}
    >
      {/* Left side with calendar icon and date */}
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex flex-col items-center justify-center">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
            <Calendar className="w-6 h-6 text-blue-700" />
          </div>
        </div>
        
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-medium text-gray-800 capitalize">
              {formattedDate.weekday}, {formattedDate.day} de {formattedDate.month}
            </h3>
            <span className="text-sm text-gray-500">
              {formattedDate.year}
            </span>
          </div>
          
          <div className="flex items-center gap-3 mt-1">
            {dominantEmotion && (
              <div 
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-gray-700 text-sm ${dominantEmotion.color}`}
              >
                <span>{dominantEmotion.icon}</span>
                <span>{dominantEmotion.label.replace('Día ', '')}</span>
              </div>
            )}
            
            <span className="text-xs text-gray-500 border-l border-gray-200 pl-2">
              {numEntries} {numEntries === 1 ? 'entrada' : 'entradas'}
            </span>
          </div>
        </div>
      </div>
      
      {/* Right side with actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={handleExportDayPDF}
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
          title="Exportar día a PDF"
          aria-label="Exportar día a PDF"
        >
          <Download className="w-4 h-4" />
        </button>
        <motion.div 
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="p-2 text-gray-500"
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </div>
    </div>
  );
};

export default DiaryDayHeader;