import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Video } from 'lucide-react';
import axios from 'axios';

interface VideoCallRequestProps {
  onSuccess: () => void;
}

const VideoCallRequest: React.FC<VideoCallRequestProps> = ({ onSuccess }) => {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const datetime = `${date}T${time}:00`;
      await axios.post('http://localhost:8000/api/video-sessions/request/', {
        requested_date: datetime,
        notes
      }, {
        withCredentials: true
      });
      onSuccess();
    } catch (error) {
      console.error('Error requesting video call:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-xl shadow-sm"
    >
      <div className="flex items-center gap-3 mb-6">
        <Video className="w-6 h-6 text-primary" />
        <h3 className="text-xl font-bold">Solicitar Videollamada</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha
            </label>
            <div className="relative">
              <Calendar className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="pl-10 w-full p-2 border rounded-lg focus:border-primary outline-none"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hora
            </label>
            <div className="relative">
              <Clock className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="pl-10 w-full p-2 border rounded-lg focus:border-primary outline-none"
                required
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notas adicionales
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-3 border rounded-lg focus:border-primary outline-none"
            rows={3}
            placeholder="Describe brevemente el motivo de la consulta..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-primary text-white rounded-lg disabled:opacity-50"
        >
          {loading ? 'Enviando solicitud...' : 'Solicitar Videollamada'}
        </button>
      </form>
    </motion.div>
  );
};

export default VideoCallRequest;
