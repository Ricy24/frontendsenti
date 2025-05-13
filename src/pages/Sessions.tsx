import React from 'react';
import { motion } from 'framer-motion';
import { 
  Video, Brain, Users, Clock, 
  Calendar, Plus, Search 
} from 'lucide-react';

const Sessions: React.FC = () => {
  const upcomingSessions = [
    {
      id: 1,
      type: 'video',
      title: 'Terapia Individual',
      date: '15 Mar 2024',
      time: '10:00 AM',
      therapist: 'Dra. María García',
      icon: Video,
      color: 'bg-purple-500'
    },
    // ...más sesiones
  ];

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Mis Sesiones
            </h1>
            <p className="text-gray-600">Gestiona tus sesiones de terapia</p>
          </div>
          <button className="w-full sm:w-auto px-4 py-2 bg-primary text-white rounded-xl flex items-center justify-center gap-2 hover:bg-primary-dark transition-colors">
            <Plus className="w-5 h-5" />
            Agendar Sesión
          </button>
        </div>

        {/* Buscador y Filtros */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar sesiones..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <select className="px-4 py-2 rounded-xl border border-gray-200 bg-white">
            <option value="all">Todas las sesiones</option>
            <option value="upcoming">Próximas</option>
            <option value="past">Pasadas</option>
          </select>
        </div>

        {/* Lista de Sesiones */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {upcomingSessions.map((session, index) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl ${session.color}`}>
                  <session.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{session.title}</h3>
                  <p className="text-sm text-gray-500">{session.therapist}</p>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-1" />
                      {session.date}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-1" />
                      {session.time}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button className="px-4 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors">
                  Reprogramar
                </button>
                <button className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors">
                  Unirse
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sessions;
