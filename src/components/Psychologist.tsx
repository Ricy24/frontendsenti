import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Calendar,
  Heart,
  Target,
  FileText,
  Brain,
  Clock,
  Smile,
  CheckCircle2,
  X,
  ChevronDown,
  ChevronUp,
  BookOpen,
  MessageCircle,
  Search,
  Link as LinkIcon,
  Video,
  LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  fetchPsychologistDashboard,
  completeMeetSession,
  authorizeRejoin,
} from '../services/api';
import { Calendar as CalendarIcon } from 'lucide-react';
import { debounce } from 'lodash'; // Necesitarás instalar lodash: npm install lodash

interface Patient {
  id: string;
  name: string;
  email: string;
  stats: {
    next_appointments: {
      date: string;
      type: string;
      title: string;
      description: string;
      meet_url?: string;
      is_completed?: boolean;
      allow_rejoin?: boolean;
    }[];
    wellness_days: number;
    completed_sessions: number;
    mood: string;
  };
  mood_history: { mood: string; date: string }[];
  wellness_goals: any[];
  psychological_tests: any[];
  initial_assessment: any;
  challenges: any[];
  therapy_sessions: { title: string; start_time: string; end_time: string | null; completed: boolean; meet_url?: string }[];
  daily_reflections: any[];
  emotional_checks: any[];
  support_groups: any[];
  quick_stats: {
    completed_sessions: number;
    streak_days: number;
    total_time_hours: number;
  };
  upcoming_activities: {
    title: string;
    time: string;
    duration: string;
    type: string;
    meet_url?: string;
    is_completed?: boolean;
    allow_rejoin?: boolean;
  }[];
}

const PsychologistPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [expandedPatient, setExpandedPatient] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [view, setView] = useState<'cards' | 'calendar'>('cards');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetchPsychologistDashboard();
        setPatients(response.patients || []);
      } catch (error) {
        console.error('Error cargando datos de psicóloga:', error);
        setMessage('Error cargando datos. Por favor, intenta de nuevo.');
        if (error.response?.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('refreshToken');
          navigate('/auth');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // Función para cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    navigate('/auth');
    setMessage('Sesión cerrada exitosamente');
  };

  // Debounce para la búsqueda
  const debouncedSearch = useCallback(
    debounce((term: string) => {
      setSearchTerm(term);
    }, 300),
    []
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const togglePatient = (patientId: string) => {
    setExpandedPatient(expandedPatient === patientId ? null : patientId);
  };

  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openPatientModal = (patient: Patient) => {
    setSelectedPatient(patient);
    document.body.style.overflow = 'hidden';
  };

  const closePatientModal = () => {
    setSelectedPatient(null);
    document.body.style.overflow = 'unset';
  };

  const getAllAppointments = () => {
    return patients
      .flatMap((patient) =>
        patient.stats.next_appointments.map((apt) => ({
          ...apt,
          patientName: patient.name,
          patientId: patient.id,
        }))
      )
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const handleCompleteSession = async (eventId: string) => {
    try {
      await completeMeetSession(eventId);
      setMessage('Sesión marcada como completada');
      const response = await fetchPsychologistDashboard();
      setPatients(response.patients || []);
    } catch (error) {
      setMessage('Error al completar la sesión');
      console.error('Error completing session:', error);
    }
  };

  const handleAuthorizeRejoin = async (eventId: string) => {
    try {
      await authorizeRejoin(eventId);
      setMessage('Reingreso autorizado');
      const response = await fetchPsychologistDashboard();
      setPatients(response.patients || []);
    } catch (error) {
      setMessage('Error al autorizar reingreso');
      console.error('Error authorizing rejoin:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="bg-gradient-to-r from-teal-400 to-blue-400">
          <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <h1 className="text-lg font-semibold text-white">Panel de Psicóloga</h1>
                </div>
                <div className="flex gap-2">
                  <button
                    className={`p-2 rounded-lg transition-all ${
                      view === 'cards' ? 'bg-white text-teal-600' : 'text-white'
                    }`}
                    onClick={() => setView('cards')}
                  >
                    <Users className="w-5 h-5" />
                  </button>
                  <button
                    className={`p-2 rounded-lg transition-all ${
                      view === 'calendar' ? 'bg-white text-teal-600' : 'text-white'
                    }`}
                    onClick={() => setView('calendar')}
                  >
                    <CalendarIcon className="w-5 h-5" />
                  </button>
                  <button
                    className="p-2 rounded-lg transition-all text-white hover:bg-white/20"
                    onClick={handleLogout}
                    title="Cerrar sesión"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="relative mb-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 rounded-xl border border-transparent focus:ring-2 focus:ring-white focus:border-transparent bg-white/10 text-white placeholder-white/70"
                  placeholder="Buscar pacientes..."
                  onChange={(e) => debouncedSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        {view === 'cards' && (
          <div className="mb-4 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="bg-gradient-to-r from-teal-400 to-blue-400 p-3 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-white" />
                  <h2 className="text-base font-medium text-white">Próximas Citas</h2>
                </div>
                <span className="text-xs bg-white/10 px-2 py-1 rounded-full text-white">
                  Hoy
                </span>
              </div>
            </div>
            <div className="p-3 space-y-2">
              {getAllAppointments()
                .filter((apt) => new Date(apt.date) > new Date())
                .slice(0, 3)
                .map((apt, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <p className="font-medium text-gray-900 text-sm">{apt.patientName}</p>
                    <p className="text-xs text-gray-500">{new Date(apt.date).toLocaleString()}</p>
                    <p className="text-xs text-gray-600">{apt.type}</p>
                    <div className="mt-2 flex gap-2">
                      <a
                        href={apt.meet_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-500 underline flex items-center gap-1"
                      >
                        <LinkIcon className="w-4 h-4" />
                        Jitsi Meet
                      </a>
                      {!apt.is_completed && (
                        <button
                          onClick={() => handleCompleteSession(apt.date)}
                          className="text-xs text-green-500 hover:underline"
                        >
                          Completar
                        </button>
                      )}
                      {apt.is_completed && !apt.allow_rejoin && (
                        <button
                          onClick={() => handleAuthorizeRejoin(apt.date)}
                          className="text-xs text-orange-500 hover:underline"
                        >
                          Autorizar Reingreso
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {view === 'cards' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPatients.map((patient, idx) => {
              const colors = [
                'from-teal-50 to-blue-50 border-teal-100',
                'from-blue-50 to-indigo-50 border-blue-100',
                'from-purple-50 to-pink-50 border-purple-100',
              ];
              const colorIndex = idx % colors.length;

              // Obtener la consulta más reciente
              const latestAppointment = patient.stats.next_appointments
                .filter((apt) => new Date(apt.date) < new Date())
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

              return (
                <motion.div
                  key={patient.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-gradient-to-br ${colors[colorIndex]} rounded-xl shadow-sm border p-4 hover:shadow-md transition-all cursor-pointer`}
                  onClick={() => openPatientModal(patient)}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-white p-2 rounded-lg shadow-sm">
                      <Users className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <h2 className="text-base font-medium text-gray-900">{patient.name}</h2>
                      <p className="text-xs text-gray-500">{patient.email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white/80 p-3 rounded-lg">
                      <p className="text-xs text-gray-600">Sesiones</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {patient.stats.completed_sessions}
                      </p>
                    </div>
                    <div className="bg-white/80 p-3 rounded-lg">
                      <p className="text-xs text-gray-600">Estado</p>
                      <p className="text-lg font-semibold text-gray-900">{patient.stats.mood}</p>
                    </div>
                  </div>
                  {latestAppointment && (
                    <div className="bg-white/80 p-3 rounded-lg">
                      <p className="text-xs text-gray-600">Última consulta</p>
                      <p className="text-sm font-medium text-gray-900">{new Date(latestAppointment.date).toLocaleDateString()}</p>
                      <p className="text-xs text-gray-500">{latestAppointment.type}</p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 p-3">
            <div className="grid grid-cols-7 gap-4 mb-4">
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => (
                <div key={day} className="text-center font-medium text-gray-600">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-4">
              {Array.from({ length: 35 }).map((_, i) => {
                const date = new Date(
                  selectedDate.getFullYear(),
                  selectedDate.getMonth(),
                  i - selectedDate.getDay() + 1
                );
                const appointments = getAllAppointments().filter(
                  (apt) => new Date(apt.date).toDateString() === date.toDateString()
                );

                return (
                  <div
                    key={i}
                    className={`min-h-[100px] p-2 rounded-xl border ${
                      date.getMonth() === selectedDate.getMonth()
                        ? 'bg-white border-gray-100'
                        : 'bg-gray-50 border-gray-100'
                    }`}
                  >
                    <p className="text-sm font-medium text-gray-600">{date.getDate()}</p>
                    <div className="space-y-1 mt-1">
                      {appointments.map((apt, idx) => (
                        <div
                          key={idx}
                          className="text-xs p-1 rounded bg-indigo-100 text-indigo-700 truncate flex flex-col"
                          title={`${apt.patientName} - ${apt.type}`}
                        >
                          <span>{apt.patientName}</span>
                          <div className="flex gap-2 mt-1">
                            <a
                              href={apt.meet_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-500 underline flex items-center gap-1"
                            >
                              <LinkIcon className="w-3 h-3" />
                              Jitsi
                            </a>
                            {!apt.is_completed && (
                              <button
                                onClick={() => handleCompleteSession(apt.date)}
                                className="text-green-500 hover:underline"
                              >
                                Completar
                              </button>
                            )}
                            {apt.is_completed && !apt.allow_rejoin && (
                              <button
                                onClick={() => handleAuthorizeRejoin(apt.date)}
                                className="text-orange-500 hover:underline"
                              >
                                Reingreso
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <AnimatePresence>
          {selectedPatient && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-50 overflow-y-auto"
              onClick={closePatientModal}
            >
              <div className="min-h-screen px-4 py-6">
                <motion.div
                  initial={{ scale: 0.95, y: 50 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.95, y: 50 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-auto overflow-hidden"
                >
                  <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="bg-indigo-100 p-3 rounded-xl">
                        <Users className="w-8 h-8 text-indigo-600" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{selectedPatient.name}</h2>
                        <p className="text-gray-500">{selectedPatient.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={closePatientModal}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6 text-gray-500" />
                    </button>
                  </div>

                  <div className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <Calendar className="w-5 h-5 text-emerald-500 mb-2" />
                        <p className="text-sm text-gray-600">Próximas citas</p>
                        {selectedPatient.stats.next_appointments.length > 0 ? (
                          selectedPatient.stats.next_appointments.map((appt, index) => (
                            <div key={index} className="text-sm mb-2">
                              <p className="font-medium">{new Date(appt.date).toLocaleString()}</p>
                              <p className="text-xs text-gray-500">{appt.type} - {appt.title}</p>
                              <div className="flex gap-2 mt-1">
                                <a
                                  href={appt.meet_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-blue-500 underline flex items-center gap-1"
                                >
                                  <LinkIcon className="w-4 h-4" />
                                  Jitsi Meet
                                </a>
                                {!appt.is_completed && (
                                  <button
                                    onClick={() => handleCompleteSession(appt.date)}
                                    className="text-xs text-green-500 hover:underline"
                                  >
                                    Completar
                                  </button>
                                )}
                                {appt.is_completed && !appt.allow_rejoin && (
                                  <button
                                    onClick={() => handleAuthorizeRejoin(appt.date)}
                                    className="text-xs text-orange-500 hover:underline"
                                  >
                                    Autorizar Reingreso
                                  </button>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="font-medium">No programadas</p>
                        )}
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <Smile className="w-5 h-5 text-purple-500 mb-2" />
                        <p className="text-sm text-gray-600">Días de bienestar</p>
                        <p className="font-medium">{selectedPatient.stats.wellness_days}</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <CheckCircle2 className="w-5 h-5 text-amber-500 mb-2" />
                        <p className="text-sm text-gray-600">Sesiones completadas</p>
                        <p className="font-medium">{selectedPatient.stats.completed_sessions}</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <Heart className="w-5 h-5 text-rose-500 mb-2" />
                        <p className="text-sm text-gray-600">Estado de ánimo</p>
                        <p className="font-medium">{selectedPatient.stats.mood}</p>
                      </div>
                    </div>

                    {/* Resto de las secciones del modal (sin cambios) */}
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <h3 className="text-lg font-medium text-gray-800 mb-2 flex items-center gap-2">
                        <Users className="w-5 h-5 text-indigo-500" />
                        Estadísticas Rápidas
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Sesiones Completadas</p>
                          <p className="font-medium">{selectedPatient.quick_stats.completed_sessions}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Racha de Días</p>
                          <p className="font-medium">{selectedPatient.quick_stats.streak_days}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Horas Totales</p>
                          <p className="font-medium">{selectedPatient.quick_stats.total_time_hours} hrs</p>
                        </div>
                      </div>
                    </div>

                    {/* Aquí irían las demás secciones del modal sin cambios */}
                    {/* Por brevedad, no se repiten en este ejemplo */}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-4 left-4 right-4 bg-white border border-gray-200 text-gray-800 p-3 rounded-xl shadow-lg flex items-center gap-3"
            >
              <div className="bg-green-100 p-2 rounded-full">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium">{message}</p>
                <button
                  onClick={() => setMessage('')}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PsychologistPage;