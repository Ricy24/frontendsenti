import React, { useState, useEffect, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import { useNavigate, useLocation } from 'react-router-dom';
import api, { fetchCalendarEvents, createCalendarEvent, updateCalendarEvent, deleteCalendarEvent, getPsychologistAvailability, getUserPurchases, getJitsiMeetLink } from '../../services/api';
import moment from 'moment';
import 'moment/locale/es';
import '../styles/calendar.css';
import { Calendar, Clock, Plus, Users, Star, CircleDot, X, ShoppingCart, Edit2, CheckSquare, List, Trash2, Video } from 'lucide-react';

moment.locale('es');

interface CalendarEvent {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  type: string;
  description: string;
  psychologist?: { id: number; nombre: string; email: string; profile_pic: string | null };
  terapia_id?: number;
  jitsi_meet_link?: string | null;
}

interface Purchase {
  id: number;
  therapy_type_purchased: string;
  purchased_session_count: number;
  remaining_sessions: number;
  terapia?: { id: number; tipo: string };
}

interface Therapy {
  id: number;
  tipo: string;
}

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

const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<'therapy' | 'personal' | 'free' | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    start_time: '',
    end_time: '',
    type: 'personal',
    description: '',
    terapia_id: '',
    psychologist_id: '',
  });
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [terapias, setTerapias] = useState<Therapy[]>([]);
  const [canScheduleFreeSession, setCanScheduleFreeSession] = useState<boolean>(true);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  const [showFabMenu, setShowFabMenu] = useState(false);
  const fabMenuRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [currentCalendarView, setCurrentCalendarView] = useState('dayGridMonth');

  const eventColors = {
    therapy: { bg: '#818CF8', border: '#6366F1' },
    personal: { bg: '#7DD3FC', border: '#38BDF8' },
    special: { bg: '#6EE7B7', border: '#34D399' },
    default: { bg: '#A5B4FC', border: '#818CF8' },
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (fabMenuRef.current && !fabMenuRef.current.contains(event.target as Node)) {
        setShowFabMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
        setSuccessMessage(null);
        const [eventsResponse, terapiasResponse, purchasesResponse] = await Promise.all([
          fetchCalendarEvents(),
          api.get('/api/terapias/'),
          getUserPurchases(),
        ]);

        const formattedEvents = eventsResponse.events.map((event: CalendarEvent) => {
          const colorSet = eventColors[event.type as keyof typeof eventColors] || eventColors.default;
          return {
            id: event.id,
            title: event.terapia_id
              ? `Terapia #${event.terapia_id}`
              : event.psychologist
              ? `${event.title} (${event.psychologist.nombre})`
              : event.title,
            start: new Date(event.start_time),
            end: new Date(event.end_time),
            backgroundColor: colorSet.bg,
            borderColor: colorSet.border,
            textColor: '#1F2937',
            extendedProps: { 
              type: event.type, 
              description: event.description, 
              terapia_id: event.terapia_id, 
              psychologist: event.psychologist,
              jitsi_meet_link: event.jitsi_meet_link,
            },
          };
        });

        setEvents(formattedEvents);
        setCanScheduleFreeSession(eventsResponse.can_schedule_free_session);
        setTerapias(Array.isArray(terapiasResponse.data) ? terapiasResponse.data : []);
        setPurchases(Array.isArray(purchasesResponse) ? purchasesResponse : []);

        if (location.state?.purchaseSuccess) {
          setSuccessMessage('Compra realizada con éxito. Ahora puedes agendar tu terapia.');
          navigate(location.pathname, { replace: true, state: {} });
        }
      } catch (error: any) {
        console.error('Error cargando datos:', error);
        if (error.response?.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('refreshToken');
          navigate('/auth');
        } else {
          setError('Error al cargar los datos del calendario. Intenta recargar.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, location]);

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

  const handleDateClick = (arg: any) => {
    const clickedDate = moment(arg.dateStr).format('YYYY-MM-DD');
    setSelectedDate(clickedDate);
    fetchAvailability(clickedDate);
  };

  const openModal = (type: 'therapy' | 'personal' | 'free', eventToEdit?: any) => {
    setShowFabMenu(false);
    setFormType(type);
    setError(null);
    setSuccessMessage(null);

    if (eventToEdit) {
      setIsEditing(true);
      setSelectedEventId(eventToEdit.id);

      const startTime = moment(eventToEdit.start).format('HH:mm');
      const eventDate = moment(eventToEdit.start).format('YYYY-MM-DD');

      setFormData({
        title: eventToEdit.title.startsWith('Terapia #') ? '' : eventToEdit.title,
        start_time: startTime,
        end_time: '',
        type: eventToEdit.extendedProps?.type || 'personal',
        description: eventToEdit.extendedProps?.description || '',
        terapia_id: eventToEdit.extendedProps?.terapia_id ? String(eventToEdit.extendedProps.terapia_id) : '',
        psychologist_id: eventToEdit.extendedProps?.psychologist?.id ? String(eventToEdit.extendedProps.psychologist.id) : '',
      });

      setSelectedDate(eventDate);
      fetchAvailability(eventDate);
    } else {
      setIsEditing(false);
      setSelectedEventId(null);

      const now = moment();
      const baseDate = selectedDate || now.format('YYYY-MM-DD');

      setFormData({
        title: '',
        start_time: '',
        end_time: '',
        type: type,
        description: '',
        terapia_id: '',
        psychologist_id: '',
      });

      if (type === 'therapy' || type === 'free') {
        if (!selectedDate) {
          setSelectedDate(baseDate);
        }
        fetchAvailability(baseDate);
      }
    }

    setShowForm(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (formType === 'personal' && (!formData.title || !formData.start_time)) {
        throw new Error('Evento personal: Título e Inicio son obligatorios.');
      }
      if (formType === 'therapy' && (!formData.start_time || !formData.terapia_id || !formData.psychologist_id)) {
        throw new Error('Agendar terapia: Debes seleccionar una terapia, psicóloga y horario.');
      }
      if (formType === 'free' && (!formData.start_time || !formData.psychologist_id)) {
        throw new Error('Sesión gratuita: Debes seleccionar una psicóloga y horario.');
      }
      if ((formType === 'therapy' || formType === 'free') && !selectedDate) {
        throw new Error('Debes seleccionar una fecha.');
      }

      let payload: any = {};
      let successMsg = '';
      const isUpdate = isEditing && selectedEventId;

      if (formType === 'personal') {
        const startDateTime = moment(formData.start_time);
        const endDateTime = startDateTime.clone().add(1, 'hour');
        payload = {
          title: formData.title,
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          type: 'personal',
          description: formData.description,
        };
        successMsg = isUpdate ? 'Evento personal actualizado.' : 'Evento personal creado.';
      } else if (formType === 'therapy' || formType === 'free') {
        const [hours, minutes] = formData.start_time.split(':');
        const startDateTime = moment(selectedDate).hours(parseInt(hours)).minutes(parseInt(minutes)).seconds(0);
        const duration = formType === 'free' ? 30 : 60;
        const endDateTime = startDateTime.clone().add(duration, 'minutes');

        payload = {
          title: formType === 'free' ? 'Sesión Gratuita de Terapia' : 'Sesión de Terapia',
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          type: 'therapy',
          description: formData.description,
          terapia_id: formData.terapia_id ? parseInt(formData.terapia_id) : undefined,
          psychologist_id: parseInt(formData.psychologist_id),
        };
        successMsg = isUpdate ? 'Sesión actualizada.' : formType === 'free' ? 'Sesión gratuita programada.' : 'Sesión de terapia programada.';
      }

      let response;
      if (isUpdate) {
        response = await updateCalendarEvent(selectedEventId!, payload);
      } else {
        response = await createCalendarEvent(payload);
      }

      const eventData = response;

      const newOrUpdatedEvent = {
        id: eventData.id,
        title: eventData.terapia_id
          ? `Terapia #${eventData.terapia_id}`
          : eventData.psychologist
          ? `${eventData.title} (${eventData.psychologist.nombre})`
          : eventData.title,
        start: new Date(eventData.start_time),
        end: new Date(eventData.end_time),
        backgroundColor: eventColors[eventData.type as keyof typeof eventColors]?.bg || eventColors.default.bg,
        borderColor: eventColors[eventData.type as keyof typeof eventColors]?.border || eventColors.default.border,
        textColor: '#1F2937',
        extendedProps: {
          type: eventData.type,
          description: eventData.description || '',
          terapia_id: eventData.terapia_id,
          psychologist: eventData.psychologist,
          jitsi_meet_link: eventData.jitsi_meet_link,
        },
      };

      if (isUpdate) {
        setEvents(events.map(event => event.id === selectedEventId ? newOrUpdatedEvent : event));
      } else {
        setEvents([...events, newOrUpdatedEvent]);
        if (formType === 'free') {
          setCanScheduleFreeSession(false);
        }
        if (formType === 'therapy') {
          const purchasesResponse = await getUserPurchases();
          setPurchases(Array.isArray(purchasesResponse) ? purchasesResponse : []);
        }
      }

      setSuccessMessage(successMsg);
      setShowForm(false);
      setFormData({ title: '', start_time: '', end_time: '', type: 'personal', description: '', terapia_id: '', psychologist_id: '' });
      setIsEditing(false);
      setSelectedEventId(null);
    } catch (error: any) {
      console.error('Error en el formulario:', error);
      const apiErrorMessage = error.response?.data?.error || error.message;
      setError(apiErrorMessage || 'Ha ocurrido un error al procesar tu solicitud.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este evento?')) {
      try {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        const response = await deleteCalendarEvent(eventId);

        setEvents(events.filter(event => event.id !== eventId));
        setSuccessMessage(response.message || 'Evento eliminado con éxito.');

        if (response.session_returned || response.can_reschedule) {
          const purchasesResponse = await getUserPurchases();
          setPurchases(Array.isArray(purchasesResponse) ? purchasesResponse : []);
          if (response.can_reschedule && events.find(e => e.id === eventId)?.title.includes('Gratuita')) {
            setCanScheduleFreeSession(true);
          }
        }

        if (response.can_reschedule) {
          setTimeout(() => {
            if (window.confirm('¿Deseas reagendar esta sesión ahora?')) {
              openModal(events.find(e => e.id === eventId)?.title.includes('Gratuita') ? 'free' : 'therapy');
            }
          }, 500);
        }
      } catch (error: any) {
        console.error('Error al eliminar evento:', error);
        const apiErrorMessage = error.response?.data?.error || error.message;
        setError(apiErrorMessage || 'Error al eliminar el evento.');
      } finally {
        setLoading(false);
        setShowForm(false);
      }
    }
  };

  const handleEditEvent = (eventInfo: any) => {
    const { event } = eventInfo;
    const type = event.extendedProps?.type === 'therapy' && event.title.includes('Gratuita') ? 'free' : event.extendedProps?.type || 'personal';
    openModal(type, event);
  };

  const handleJoinVideoCall = async (eventId: string, existingLink?: string | null) => {
    try {
      setLoading(true);
      setError(null);
      let jitsiLink = existingLink;

      if (!jitsiLink) {
        const response = await getJitsiMeetLink(eventId);
        jitsiLink = response.jitsi_meet_link;
        setEvents(events.map(event => 
          event.id === eventId 
            ? { ...event, extendedProps: { ...event.extendedProps, jitsi_meet_link: jitsiLink } }
            : event
        ));
      }

      if (jitsiLink) {
        window.open(jitsiLink, '_blank');
      } else {
        setError('No se pudo obtener el enlace de la videollamada.');
      }
    } catch (error: any) {
      const apiErrorMessage = error.message || 'Error al obtener el enlace de la videollamada.';
      setError(apiErrorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEventClick = (info: any) => {
    handleEditEvent(info);
  };

  const eventContent = (eventInfo: any) => {
    const { event } = eventInfo;
    const type = event.extendedProps?.type || 'default';
    const iconMap = {
      therapy: <Users size={14} className="mr-1 flex-shrink-0" />,
      personal: <Calendar size={14} className="mr-1 flex-shrink-0" />,
      default: <CircleDot size={14} className="mr-1 flex-shrink-0" />,
    };

    const showActions = !isMobile;
    const isTherapyEvent = type === 'therapy';

    return (
      <div className="fc-event-main-custom flex items-center justify-between px-1 py-0.5 text-xs w-full group">
        <div className="flex items-center overflow-hidden flex-grow">
          {iconMap[type as keyof typeof iconMap]}
          <span className="truncate font-medium">{event.title}</span>
        </div>
        {showActions && (
          <div className="hidden group-hover:flex items-center flex-shrink-0 ml-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEditEvent(eventInfo);
              }}
              className="text-white/80 hover:text-white p-0.5 rounded hover:bg-black/20"
              title="Editar"
            >
              <Edit2 size={12} />
            </button>
            {!isTherapyEvent && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteEvent(event.id);
                }}
                className="text-white/80 hover:text-white p-0.5 rounded hover:bg-black/20 ml-0.5"
                title="Eliminar"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const calendarOptions: any = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    locale: esLocale,
    initialView: 'dayGridMonth',
    headerToolbar: isMobile
      ? { start: 'title', center: '', end: 'prev,next' }
      : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek' },
    footerToolbar: isMobile
      ? { center: 'dayGridMonth,timeGridDay' }
      : undefined,
    height: isMobile ? '55vh' : 'auto',
    aspectRatio: isMobile ? 0.7 : 1.35,
    buttonText: { today: 'Hoy', month: 'Mes', week: 'Semana', day: 'Día', list: 'Lista' },
    events: events,
    dateClick: handleDateClick,
    eventClick: handleEventClick,
    eventContent: eventContent,
    selectable: true,
    eventDisplay: 'block',
    eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
    slotLabelFormat: { hour: 'numeric', minute: '2-digit', hour12: false },
    dayMaxEvents: true,
    moreLinkContent: (args: any) => `+${args.num}`,
    slotMinTime: '07:00:00',
    slotMaxTime: '21:00:00',
    slotDuration: '00:30:00',
    navLinks: true,
    weekNumbers: false,
    editable: false,
    nowIndicator: true,
    viewDidMount: (viewInfo: any) => {
      setCurrentCalendarView(viewInfo.view.type);
    },
  };

  const totalSessions = Array.isArray(purchases) ? purchases.reduce((sum, p) => sum + (p.remaining_sessions || 0), 0) : 0;

  if (loading && events.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
        <div className="text-center p-10 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg">
          <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-lg font-semibold text-gray-700">Cargando Calendario...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-2 sm:p-4 md:p-6 lg:p-8">
      <div className="bg-white/70 backdrop-blur-lg rounded-xl shadow-md mb-3 md:mb-8 border border-white/20 relative">
        <div className="max-w-full mx-auto px-2 py-2 sm:px-6 sm:py-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
            <div className="flex items-center justify-between w-full md:w-auto relative">
              <div className="flex items-center gap-2 md:gap-3">
                <Calendar className="w-5 h-5 md:w-7 md:h-7 text-indigo-600 flex-shrink-0" />
                <div>
                  <h1 className="text-lg sm:text-2xl font-bold text-gray-800">Mi Calendario</h1>
                  <p className="text-indigo-700 text-xs md:text-sm font-medium">
                    {moment().format('dddd, D MMM YYYY')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowFabMenu(!showFabMenu)}
                className={`md:hidden p-2 rounded-lg text-white shadow-md transition-all duration-200 ease-out ${
                  showFabMenu ? 'bg-indigo-700 rotate-45' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <Plus className="w-5 h-5" />
              </button>
              {showFabMenu && (
                <div 
                  ref={fabMenuRef}
                  className="fixed top-16 right-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-[99999] md:hidden backdrop-blur-lg"
                  style={{
                    minWidth: '180px',
                    maxWidth: '90vw'
                  }}
                >
                  <button
                    onClick={() => {
                      openModal('therapy');
                      setShowFabMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-3 border-b border-gray-100"
                  >
                    <Users className="w-4 h-4 text-indigo-500" /> Agendar Terapia
                  </button>
                  <button
                    onClick={() => {
                      openModal('personal');
                      setShowFabMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-3 border-b border-gray-100"
                  >
                    <Edit2 className="w-4 h-4 text-sky-500" /> Evento Personal
                  </button>
                  {canScheduleFreeSession && (
                    <button
                      onClick={() => {
                        openModal('free');
                        setShowFabMenu(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-3"
                    >
                      <Star className="w-4 h-4 text-emerald-500" /> Sesión Gratuita
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="md:hidden flex flex-col gap-2 w-full">
              <div className="flex items-center justify-between gap-3 px-3 py-2 bg-indigo-50/70 rounded-lg">
                <span className="text-indigo-800 font-medium text-sm">Sesiones:</span>
                <span className="text-xl font-bold text-indigo-600">{totalSessions}</span>
              </div>
              <button
                onClick={() => navigate('/dashboard/shop')}
                className="w-full py-2 px-3 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-lg hover:opacity-90 text-sm font-medium shadow flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" /> Comprar Más Sesiones
              </button>
            </div>

            <div className="hidden lg:flex flex-wrap items-center gap-3">
              <button
                onClick={() => openModal('therapy')}
                className="inline-flex items-center px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 transition-all duration-200 shadow hover:shadow-md text-sm font-medium"
              >
                <Users className="w-4 h-4 mr-1.5" /> Agendar Terapia
              </button>
              <button
                onClick={() => openModal('personal')}
                className="inline-flex items-center px-4 py-2 bg-white text-indigo-600 rounded-lg border border-indigo-200 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-1 transition-all duration-200 shadow-sm hover:shadow text-sm font-medium"
              >
                <Edit2 className="w-4 h-4 mr-1.5" /> Evento Personal
              </button>
              {canScheduleFreeSession && (
                <button
                  onClick={() => openModal('free')}
                  className="inline-flex items-center px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 transition-all duration-200 shadow hover:shadow-md text-sm font-medium"
                >
                  <Star className="w-4 h-4 mr-1.5" /> Sesión Gratuita
                </button>
              )}
            </div>
            <div className="w-full lg:w-auto mt-2 lg:mt-0 flex flex-col gap-1 text-xs text-center lg:text-left max-w-xs lg:max-w-sm">
              {error && (
                <p className="text-red-700 bg-red-100/80 p-2 rounded-md border border-red-200/90">
                  {error}
                </p>
              )}
              {successMessage && (
                <p className="text-green-700 bg-green-100/80 p-2 rounded-md border border-green-200/90">
                  {successMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-8">
          <div className="hidden lg:block lg:col-span-3 space-y-6">
            <div className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg p-5 border border-white/20">
              <div className="flex items-center gap-3 mb-4">
                <CheckSquare className="w-5 h-5 text-indigo-600" />
                <h2 className="text-base sm:text-lg font-semibold text-gray-800">Mis Sesiones</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 sm:p-4 bg-indigo-50/70 rounded-xl">
                  <span className="text-indigo-800 font-medium text-xs sm:text-sm">Disponibles</span>
                  <span className="text-2xl sm:text-3xl font-bold text-indigo-600">{totalSessions}</span>
                </div>
                {purchases.length > 0 && (
                  <div className="text-xs text-gray-600 space-y-2">
                    {Object.entries(
                      purchases.reduce((acc, purchase) => {
                        const type = purchase.therapy_type_purchased || 'Sin especificar';
                        if (!acc[type]) acc[type] = 0;
                        acc[type] += purchase.remaining_sessions;
                        return acc;
                      }, {} as Record<string, number>)
                    ).map(([therapyType, sessionCount]) => (
                      <p key={therapyType} className="flex justify-between items-center p-2 bg-indigo-50/50 rounded-lg">
                        <span className="font-medium">{therapyType}:</span>
                        <span className="font-bold">{sessionCount} sesiones</span>
                      </p>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => navigate('/dashboard/shop')}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 transition-all duration-200 text-sm font-medium shadow hover:shadow-md flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" /> Comprar Más
                </button>
              </div>
            </div>

            <div className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg p-5 border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <List className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-base sm:text-lg font-semibold text-gray-800">Próximos Eventos</h2>
                </div>
              </div>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                {events
                  .filter((event) => new Date(event.start) >= new Date())
                  .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
                  .slice(0, 7)
                  .map((event) => {
                    const isToday = moment(event.start).isSame(moment(), 'day');
                    const isWithin10Minutes = moment().isSameOrAfter(moment(event.start).subtract(10, 'minutes'));
                    const canJoin = event.extendedProps.type === 'therapy' && isToday && isWithin10Minutes;
                    const isTherapy = event.extendedProps.type === 'therapy';
                    return (
                      <div
                        key={event.id}
                        className="p-3 bg-gray-50/80 rounded-lg border border-gray-200/60 hover:bg-white/90 hover:shadow-sm transition-all duration-150 cursor-pointer group"
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className="mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: event.borderColor || event.backgroundColor }}
                          ></span>
                          <div className="flex-grow overflow-hidden">
                            <div className="flex justify-between items-start">
                              <p 
                                onClick={() => handleEventClick({ event })}
                                className="font-medium text-gray-800 text-sm line-clamp-1 group-hover:text-indigo-700 truncate"
                              >
                                {event.title}
                              </p>
                              {isTherapy && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (canJoin) {
                                      handleJoinVideoCall(event.id, event.extendedProps.jitsi_meet_link);
                                    }
                                  }}
                                  disabled={!canJoin}
                                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                                    canJoin
                                      ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                  }`}
                                  title={canJoin ? 'Unirse a la videollamada' : 'Disponible 10 minutos antes de la sesión'}
                                >
                                  <Video size={14} />
                                  Unirse
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-indigo-700/90 mt-1">
                              {moment(event.start).format('ddd D MMM, HH:mm')} - {moment(event.end).format('HH:mm')}
                            </p>
                            {event.extendedProps?.description && (
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1 italic">
                                {event.extendedProps.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                {events.filter((event) => new Date(event.start) >= new Date()).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No hay eventos próximos.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-9 col-span-1">
            <div className="bg-white/70 backdrop-blur-lg rounded-xl shadow-lg p-2 sm:p-4 md:p-6 border border-white/20 custom-calendar-style relative z-0">
              <FullCalendar {...calendarOptions} />
            </div>
            
            <div className="md:hidden space-y-2 mt-3">
              {error && (
                <p className="text-red-700 bg-red-100/80 p-2 rounded-md border border-red-200/90 text-sm">
                  {error}
                </p>
              )}
              {successMessage && (
                <p className="text-green-700 bg-green-100/80 p-2 rounded-md border border-green-200/90 text-sm">
                  {successMessage}
                </p>
              )}
            </div>

            <div className="md:hidden mt-3">
              <div className="bg-white/70 backdrop-blur-lg rounded-xl shadow-md border border-white/20 p-2">
                <div className="flex items-center gap-2 mb-3">
                  <List className="w-4 h-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-gray-800">Próximos Eventos</h2>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                  {events
                    .filter((event) => new Date(event.start) >= new Date())
                    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
                    .slice(0, 3)
                    .map((event) => {
                      const isToday = moment(event.start).isSame(moment(), 'day');
                      const isWithin10Minutes = moment().isSameOrAfter(moment(event.start).subtract(10, 'minutes'));
                      const canJoin = event.extendedProps.type === 'therapy' && isToday && isWithin10Minutes;
                      const isTherapy = event.extendedProps.type === 'therapy';
                      return (
                        <div
                          key={event.id}
                          className="p-2 bg-gray-50/80 rounded-lg border border-gray-200/60 hover:bg-white/90 hover:shadow-sm transition-all duration-150 cursor-pointer"
                        >
                          <div className="flex items-start gap-2">
                            <span
                              className="mt-1 w-2 h-2 rounded-full flex-shrink-0"
                              style={{ backgroundColor: event.borderColor || event.backgroundColor }}
                            ></span>
                            <div className="flex-grow min-w-0">
                              <div className="flex justify-between items-start">
                                <p 
                                  onClick={() => handleEventClick({ event })}
                                  className="font-medium text-gray-800 text-sm truncate"
                                >
                                  {event.title}
                                </p>
                                {isTherapy && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (canJoin) {
                                        handleJoinVideoCall(event.id, event.extendedProps.jitsi_meet_link);
                                      }
                                    }}
                                    disabled={!canJoin}
                                    className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                                      canJoin
                                        ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                    }`}
                                    title={canJoin ? 'Unirse a la videollamada' : 'Disponible 10 minutos antes de la sesión'}
                                  >
                                    <Video size={14} />
                                    Unirse
                                  </button>
                                )}
                              </div>
                              <p className="text-xs text-indigo-700/90">
                                {moment(event.start).format('ddd D MMM, HH:mm')}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  {events.filter((event) => new Date(event.start) >= new Date()).length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-2">No hay eventos próximos</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999999] p-3 transition-opacity duration-300 ease-out">
          <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-5 sm:p-6 md:p-8 w-full max-w-lg border border-white/30 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-200/70">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                {isEditing ? '✏️ Editar Evento' : formType === 'therapy' ? '🎯 Agendar Terapia' : formType === 'free' ? '✨ Agendar Sesión Gratuita' : '📝 Nuevo Evento Personal'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormType(null);
                  setError(null);
                  setSuccessMessage(null);
                  setIsEditing(false);
                  setSelectedEventId(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors rounded-full p-1 hover:bg-gray-200/70"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-100/70 border border-red-200/80 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {formType === 'personal' && (
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Título
                  </label>
                  <input
                    id="title"
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm placeholder-gray-400"
                    placeholder="Ej. Reunión equipo"
                    required
                  />
                </div>
              )}

              {(formType === 'therapy' || formType === 'free') && (
                <>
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
                </>
              )}

              {formType === 'personal' && (
                <div>
                  <label htmlFor="start_time" className="block text-sm font-medium text-gray-700 mb-1">
                    Inicio
                  </label>
                  <input
                    id="start_time"
                    type="datetime-local"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm"
                    required
                  />
                </div>
              )}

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

              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200/70 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormType(null);
                    setError(null);
                    setSuccessMessage(null);
                    setIsEditing(false);
                    setSelectedEventId(null);
                  }}
                  className="px-5 py-2.5 bg-gray-100/80 text-gray-700 rounded-lg hover:bg-gray-200/90 border border-gray-200/50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 transition-all duration-150 text-sm font-medium order-2 sm:order-1"
                  disabled={loading}
                >
                  Cancelar
                </button>
                {isEditing && (formType === 'therapy' || formType === 'free') && selectedEventId && (
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(selectedEventId)}
                    className="px-5 py-2.5 bg-red-100/80 text-red-700 rounded-lg hover:bg-red-200/90 border border-red-200/50 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-1 transition-all duration-150 text-sm font-medium order-3"
                    disabled={loading}
                  >
                    Cancelar Terapia
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading || ((formType === 'therapy' || formType === 'free') && (!formData.start_time || !formData.psychologist_id))}
                  className={`px-5 py-2.5 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-150 text-sm font-medium order-1 sm:order-2 flex-grow sm:flex-grow-0 ${
                    loading || ((formType === 'therapy' || formType === 'free') && (!formData.start_time || !formData.psychologist_id))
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
                      {isEditing ? 'Actualizando...' : 'Guardando...'}
                    </span>
                  ) : (isEditing ? 'Actualizar Evento' : 'Guardar Evento')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;