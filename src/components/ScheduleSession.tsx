import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/es';
import api, { getPsychologistAvailability, createCalendarEvent, updateCalendarEvent, getUserPurchases } from '../services/api';
import { X, Users, Star } from 'lucide-react';
import '../styles/calendar.css';

moment.locale('es');

interface AvailabilitySlot {
  psychologist: {
    id: number;
    nombre: string;
    email: string;
    profile_pic: string | null;
    offers_free_30min_session: boolean;
  };
  slots: string[];
}

interface Therapy {
  id: number;
  tipo: string;
}

interface Purchase {
  id: number;
  therapy_type_purchased: string;
  remaining_sessions: number;
}

const ScheduleSession: React.FC = () => {
  const [showForm, setShowForm] = useState(true);
  const [formType, setFormType] = useState<'therapy' | 'free'>('therapy');
  const [formData, setFormData] = useState({
    start_time: '',
    terapia_id: '',
    psychologist_id: '',
    description: '',
  });
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(moment().format('YYYY-MM-DD'));
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [terapias, setTerapias] = useState<Therapy[]>([]);
  const [canScheduleFreeSession, setCanScheduleFreeSession] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [terapiasResponse, eventsResponse, purchasesResponse] = await Promise.all([
          api.get('/api/terapias/'),
          api.get('/api/calendar/events/'),
          getUserPurchases(),
        ]);

        setTerapias(Array.isArray(terapiasResponse.data) ? terapiasResponse.data : []);
        setCanScheduleFreeSession(eventsResponse.data.can_schedule_free_session);
        fetchAvailability(selectedDate);
      } catch (error: any) {
        console.error('Error cargando datos:', error);
        if (error.response?.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('refreshToken');
          navigate('/auth');
        } else {
          setError('Error al cargar los datos. Intenta recargar.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const fetchAvailability = async (date: string) => {
    const formattedDate = moment(date).format('YYYY-MM-DD');
    try {
      setLoading(true);
      setAvailableSlots([]);
      setError(null);
      const response = await getPsychologistAvailability(formattedDate, {
        detailed: true,
        free_session_only: formType === 'free',
      });
      setAvailableSlots(response.available_slots || []);
      setSelectedDate(formattedDate);
    } catch (error: any) {
      console.error('Error obteniendo disponibilidad:', error.response?.data || error.message);
      setError('No se pudo cargar la disponibilidad para esta fecha.');
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (!formData.start_time || !formData.psychologist_id) {
        throw new Error('Debes seleccionar una psicóloga y horario.');
      }
      if (formType === 'therapy' && !formData.terapia_id) {
        throw new Error('Debes seleccionar una terapia.');
      }
      if (!selectedDate) {
        throw new Error('Debes seleccionar una fecha.');
      }

      const [hours, minutes] = formData.start_time.split(':');
      const startDateTime = moment(selectedDate).hours(parseInt(hours)).minutes(parseInt(minutes)).seconds(0);
      const duration = formType === 'free' ? 30 : 60;
      const endDateTime = startDateTime.clone().add(duration, 'minutes');

      const payload = {
        title: formType === 'free' ? 'Sesión Gratuita de Terapia' : 'Sesión de Terapia',
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString(),
        type: 'therapy',
        description: formData.description,
        terapia_id: formData.terapia_id ? parseInt(formData.terapia_id) : undefined,
        psychologist_id: parseInt(formData.psychologist_id),
      };

      const response = await createCalendarEvent(payload);
      setSuccessMessage(formType === 'free' ? 'Sesión gratuita programada.' : 'Sesión de terapia programada.');
      setShowForm(false);
      navigate('/dashboard/calendar', { state: { successMessage: successMessage } });
    } catch (error: any) {
      console.error('Error en el formulario:', error);
      const apiErrorMessage = error.response?.data?.error || error.message;
      setError(apiErrorMessage || 'Ha ocurrido un error al programar la sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/70 backdrop-blur-lg rounded-xl shadow-md p-6 border border-white/20">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              {formType === 'free' ? '✨ Agendar Sesión Gratuita' : '🎯 Agendar Sesión de Terapia'}
            </h1>
            <div className="flex gap-2">
              <button
                onClick={() => setFormType(formType === 'free' ? 'therapy' : 'free')}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  formType === 'free' ? 'bg-indigo-600 text-white' : 'bg-emerald-500 text-white'
                } hover:opacity-90`}
              >
                {formType === 'free' ? <Users className="w-4 h-4 inline mr-1" /> : <Star className="w-4 h-4 inline mr-1" />}
                {formType === 'free' ? 'Sesión Normal' : 'Sesión Gratuita'}
              </button>
              <button
                onClick={() => navigate('/dashboard/calendar')}
                className="text-gray-400 hover:text-gray-600 transition-colors rounded-full p-2 hover:bg-gray-200/70"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100/70 border border-red-200/80 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          {successMessage && (
            <div className="mb-4 p-3 bg-green-100/70 border border-green-200/80 text-green-700 rounded-lg text-sm">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label htmlFor="terapia_id" className="block text-sm font-medium text-gray-700 mb-1">
                {formType === 'therapy' ? 'Terapia Asociada (Requerido)' : 'Terapia (Opcional)'}
              </label>
              <select
                id="terapia_id"
                value={formData.terapia_id}
                onChange={(e) => setFormData({ ...formData, terapia_id: e.target.value })}
                className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm appearance-none"
                required={formType === 'therapy'}
              >
                <option value="" disabled={formType === 'therapy'}>
                  {formType === 'therapy' ? '-- Selecciona Terapia --' : '-- Opcional --'}
                </option>
                {terapias.map((terapia) => (
                  <option key={terapia.id} value={terapia.id}>
                    ID: {terapia.id} - {terapia.tipo}
                  </option>
                ))}
                {terapias.length === 0 && <option disabled>No tienes terapias activas</option>}
              </select>
            </div>
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                Fecha
              </label>
              <input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setFormData({ ...formData, start_time: '', psychologist_id: '' });
                  fetchAvailability(e.target.value);
                }}
                min={moment().format('YYYY-MM-DD')}
                className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="psychologist_id" className="block text-sm font-medium text-gray-700 mb-1">
                Psicóloga
              </label>
              <select
                id="psychologist_id"
                value={formData.psychologist_id}
                onChange={(e) => setFormData({ ...formData, psychologist_id: e.target.value })}
                className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm appearance-none"
                required
                disabled={loading || !selectedDate || availableSlots.length === 0}
              >
                <option value="" disabled>
                  {loading ? 'Cargando psicólogas...' : !selectedDate ? 'Selecciona una fecha primero' : 'Selecciona una psicóloga'}
                </option>
                {availableSlots.map((slot) => (
                  <option key={slot.psychologist.id} value={slot.psychologist.id}>
                    {slot.psychologist.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="slot" className="block text-sm font-medium text-gray-700 mb-1">
                Horario Disponible
              </label>
              <select
                id="slot"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm appearance-none"
                required
                disabled={loading || !selectedDate || !formData.psychologist_id || availableSlots.length === 0}
              >
                <option value="" disabled>
                  {loading ? 'Cargando horarios...' : !selectedDate ? 'Selecciona una fecha primero' : !formData.psychologist_id ? 'Selecciona una psicóloga primero' : 'Selecciona una hora'}
                </option>
                {formData.psychologist_id &&
                  availableSlots
                    .find((slot) => slot.psychologist.id === parseInt(formData.psychologist_id))
                    ?.slots.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
              </select>
              {selectedDate && availableSlots.length === 0 && !loading && (
                <p className="text-xs text-gray-500 mt-1">No hay horarios disponibles para el {moment(selectedDate).format('DD/MM/YYYY')}.</p>
              )}
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Descripción (Opcional)
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm placeholder-gray-400"
                placeholder="Añade notas o detalles..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200/70">
              <button
                type="button"
                onClick={() => navigate('/dashboard/calendar')}
                className="px-5 py-2.5 bg-gray-100/80 text-gray-700 rounded-lg hover:bg-gray-200/90 border border-gray-200/50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 transition-all duration-150 text-sm font-medium"
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading || !formData.start_time || !formData.psychologist_id || (formType === 'therapy' && !formData.terapia_id)}
                className={`px-5 py-2.5 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-150 text-sm font-medium ${
                  loading || !formData.start_time || !formData.psychologist_id || (formType === 'therapy' && !formData.terapia_id)
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Guardando...
                  </span>
                ) : 'Programar Sesión'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ScheduleSession;