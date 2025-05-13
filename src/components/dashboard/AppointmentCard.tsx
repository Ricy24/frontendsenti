import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Video } from 'lucide-react';
import type { Appointment } from '../../types/TherapistTypes';

interface AppointmentCardProps {
  appointment: Appointment;
  onJoin: (id: number) => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({ appointment, onJoin }) => {
  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || colors.pending;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-4 rounded-xl shadow-glass-sm hover:shadow-glass-hover transition-all"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-3">
          <Calendar className="w-5 h-5 text-primary" />
          <div>
            <p className="font-medium">{new Date(appointment.date).toLocaleDateString()}</p>
            <p className="text-sm text-gray-500">{appointment.type}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(appointment.status)}`}>
          {appointment.status}
        </span>
      </div>

      {appointment.status === 'approved' && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          onClick={() => onJoin(appointment.id)}
          className="w-full flex items-center justify-center gap-2 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          <Video className="w-4 h-4" />
          Unirse a la sesión
        </motion.button>
      )}
    </motion.div>
  );
};

export default AppointmentCard;
