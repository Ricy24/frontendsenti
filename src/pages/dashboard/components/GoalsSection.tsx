// src/pages/dashboard/components/GoalsSection.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Star, Target } from 'lucide-react';
import { WellnessGoal } from '../types';

interface GoalsSectionProps {
  wellnessGoals: WellnessGoal[];
}

export const GoalsSection: React.FC<GoalsSectionProps> = ({ wellnessGoals }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      className="bg-white p-6 sm:p-8 rounded-3xl shadow-lg"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-3 rounded-xl shadow-sm">
            <Star className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">Mis Objetivos</h3>
            <p className="text-sm text-gray-600">Sigue tu progreso</p>
          </div>
        </div>
      </div>
      <div className="space-y-4">
        {wellnessGoals.length === 0 ? (
          <div className="text-center py-6 px-4 bg-gray-50 rounded-xl">
            <Target className="w-10 h-10 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600">Aún no has definido objetivos.</p>
            <p className="text-sm text-gray-500 mt-1">Crea metas para empezar tu camino.</p>
          </div>
        ) : (
          wellnessGoals.map((goal) => (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 flex items-start gap-3"
            >
              <div className="bg-indigo-100 p-2 rounded-lg mt-1">
                <Target className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{goal.title}</p>
                <p className="text-sm text-gray-600 mt-1">{goal.description}</p>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};