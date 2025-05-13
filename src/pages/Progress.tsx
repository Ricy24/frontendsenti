import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, Brain, Heart, 
  Smile, Target, Award 
} from 'lucide-react';

const Progress: React.FC = () => {
  const stats = [
    {
      title: 'Sesiones Completadas',
      value: '12',
      change: '+2',
      trend: 'up',
      icon: Brain,
      color: 'bg-purple-500'
    },
    {
      title: 'Estado de Ánimo',
      value: '85%',
      change: '+5%',
      trend: 'up',
      icon: Smile,
      color: 'bg-blue-500'
    },
    // ...más estadísticas
  ];

  const goals = [
    {
      title: 'Meditación Diaria',
      progress: 80,
      icon: Brain,
      color: 'from-purple-500 to-indigo-600'
    },
    {
      title: 'Ejercicios de Gratitud',
      progress: 60,
      icon: Heart,
      color: 'from-pink-500 to-rose-600'
    },
    // ...más objetivos
  ];

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Mi Progreso
          </h1>
          <p className="text-gray-600">
            Seguimiento de tu desarrollo personal
          </p>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-6 rounded-2xl shadow-lg"
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-gray-800">
                      {stat.value}
                    </span>
                    <span className={`text-sm ${
                      stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Gráfico de Progreso */}
        <div className="bg-white p-6 rounded-2xl shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">
            Evolución del Estado de Ánimo
          </h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            Aquí irá el gráfico de evolución
          </div>
        </div>

        {/* Objetivos */}
        <div className="bg-white p-6 rounded-2xl shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">
            Objetivos de Bienestar
          </h3>
          <div className="space-y-6">
            {goals.map((goal) => (
              <div key={goal.title} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-gradient-to-r ${goal.color}`}>
                      <goal.icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-medium">{goal.title}</span>
                  </div>
                  <span className="text-sm text-gray-500">{goal.progress}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    className={`h-full rounded-full bg-gradient-to-r ${goal.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Progress;
