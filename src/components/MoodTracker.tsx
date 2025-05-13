import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { moodEmotions, MoodEmotionData } from '../pages/dashboard/constants';

const moodActivities = [
  { icon: Heart, label: 'Meditación', color: 'rose' },
  { icon: Star, label: 'Ejercicio', color: 'yellow' },
  // ...más actividades
];

interface MoodTrackerProps {
  selectedMood: string | null;
  onMoodSelect: (mood: string) => void;
  onActivitySelect: (activity: string) => void;
}

const MoodTracker: React.FC<MoodTrackerProps> = ({ selectedMood, onMoodSelect, onActivitySelect }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-4 md:p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">¿Cómo te sientes hoy?</h2>
      
      {/* Selector de estado de ánimo: HORIZONTAL en móvil (base), GRID en escritorio (md:) */}
      <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 mb-6 md:grid md:grid-cols-5 md:gap-4 md:space-x-0 md:overflow-x-visible md:pb-0 md:mb-8">
        {moodEmotions.map((emotion: MoodEmotionData, index) => (
          <motion.button
            key={index}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              if (emotion.action === 'navigate' && emotion.path) {
                navigate(emotion.path);
              } else {
                onMoodSelect(emotion.label);
              }
            }}
            className={`flex flex-shrink-0 flex-col items-center p-3 w-24 h-28 rounded-xl bg-${emotion.color}-50 
              hover:bg-${emotion.color}-100 transition-all duration-300 group 
              md:w-auto md:h-auto md:p-4 md:flex-shrink-auto`}
          >
            <div className={`p-2 rounded-full bg-${emotion.color}-100 md:p-3 
              group-hover:bg-${emotion.color}-200 transition-colors`}>
              <emotion.icon className={`w-6 h-6 text-${emotion.color}-600`} />
            </div>
            <span className="mt-2 text-sm font-medium text-gray-700">{emotion.label}</span>
            <span className="mt-1 text-xs text-gray-500 text-center hidden md:block">{emotion.description}</span>
          </motion.button>
        ))}
      </div>

      {/* Notas de ánimo */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          ¿Quieres compartir algo más?
        </label>
        <textarea
          className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 
            focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escribe cómo te sientes..."
          rows={3}
        />
      </div>

      {/* Actividades realizadas */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">
          Actividades que has realizado hoy:
        </h3>
        <div className="flex flex-wrap gap-2">
          {moodActivities.map((activity, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onActivitySelect(activity.label)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg 
                bg-${activity.color}-50 hover:bg-${activity.color}-100 
                transition-all duration-300`}
            >
              <activity.icon className={`w-4 h-4 text-${activity.color}-600`} />
              <span className="text-sm text-gray-700">{activity.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MoodTracker;
