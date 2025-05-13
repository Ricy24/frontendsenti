// src/pages/calendar/CalendarPage.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/es';
import '../../styles/calendar.css';
import api from '../../services/api';
import {
  fetchCalendarEvents,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  getPsychologistAvailability,
  getUserPurchases,
  getJitsiMeetLink,
  CalendarEvent, // <-- Asegúrate de importar este tipo si no estaba ya
} from '../../services/api';
import CalendarHeader from './components/CalendarHeader';
import CalendarSidebar from './components/CalendarSidebar';
import CalendarFormModal from './components/CalendarFormModal';
import EventList from './components/EventList';
import FullCalendarWrapper from './components/FullCalendarWrapper';
import FabMenu from './components/FabMenu';
import { FullCalendarEvent, AvailabilitySlot, FormData } from './types/calendar.types';
import { Purchase, Therapy } from './types/calendar.types';

moment.locale('es');

const eventColors = {
  therapy: { bg: '#818CF8', border: '#6366F1' },
  personal: { bg: '#7DD3FC', border: '#38BDF8' },
  special: { bg: '#6EE7B7', border: '#34D399' },
  default: { bg: '#A5B4FC', border: '#818CF8' },
};

interface MoodHistoryEntry {
  mood: string;
  date: string;
}

const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<FullCalendarEvent[]>([]);
  const [moodHistory, setMoodHistory] = useState<MoodHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<'therapy' | 'personal' | 'free' | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    start_time: '',
    end_time: '',
    type: 'personal',
    description: '',
    terapia_id: '', // Se inicializa como string vacío
    psychologist_id: '', // Se inicializa como string vacío
  });
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(moment().format('YYYY-MM-DD')); // Inicializar con hoy
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [terapias, setTerapias] = useState<Therapy[]>([]);
  const [canScheduleFreeSession, setCanScheduleFreeSession] = useState<boolean>(true);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const availableGenericSessions = useMemo(() => {
    // ... (código sin cambios)
    if (!Array.isArray(purchases)) return 0;
    return purchases
      .filter(p => !p.terapia && p.therapy_type_purchased === 'individual' && p.payment_status === 'completed') // Asegúrate de verificar p.terapia (o p.terapia_id si es un campo ID)
      .reduce((sum, p) => sum + (p.remaining_sessions || 0), 0);
  }, [purchases]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showFabMenu, setShowFabMenu] = useState(false);
  const [currentCalendarView, setCurrentCalendarView] = useState('dayGridMonth');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // ... (handleResize sin cambios)
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial check
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchEvents = async () => { // <-- Función separada para refrescar eventos
    try {
      const eventsResponse = await fetchCalendarEvents();
      const formattedEvents: FullCalendarEvent[] = eventsResponse.events.map((event: CalendarEvent) => {
        const colorSet = eventColors[event.type as keyof typeof eventColors] || eventColors.default;
        return {
          id: event.id,
          title: event.terapia_info // Usa el campo pre-formateado del backend si existe
                 ? event.terapia_info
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
            terapia_info: event.terapia_info, // Guardar info legible
            psychologist: event.psychologist,
            jitsi_meet_link: event.jitsi_meet_link,
          },
        };
      });
      setEvents(formattedEvents);
      setCanScheduleFreeSession(eventsResponse.can_schedule_free_session);
      return eventsResponse; // Devuelve para usar en fetchData
    } catch (error) {
      console.error('Error fetching events:', error);
      // Manejo de error específico para eventos si es necesario
      throw error; // Propaga el error para que fetchData lo maneje
    }
  };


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
        setSuccessMessage(null); // Limpiar mensaje de éxito al recargar
        // Usar Promise.allSettled para que un fallo no detenga todo
        const results = await Promise.allSettled([
          fetchEvents(), // Llama a la función de fetchEvents
          api.get('/api/terapias/'),
          getUserPurchases(),
          api.get('/api/dashboard/'),
        ]);

        // Procesar resultados
        if (results[0].status === 'rejected') {
            console.error('Error cargando eventos:', results[0].reason);
            setError('Error al cargar los eventos. Intenta recargar.');
        }
        if (results[1].status === 'fulfilled') {
            setTerapias(Array.isArray(results[1].value.data) ? results[1].value.data : []);
        } else {
            console.error('Error cargando terapias:', results[1].reason);
             setError(prev => prev ? `${prev}\nError al cargar terapias.` : 'Error al cargar terapias.');
        }
        if (results[2].status === 'fulfilled') {
            setPurchases(Array.isArray(results[2].value) ? results[2].value : []);
        } else {
             console.error('Error cargando compras:', results[2].reason);
              setError(prev => prev ? `${prev}\nError al cargar compras.` : 'Error al cargar compras.');
        }
         if (results[3].status === 'fulfilled') {
            setMoodHistory(results[3].value.data.moodHistory || []);
         } else {
              console.error('Error cargando dashboard data:', results[3].reason);
               // No mostrar error por esto necesariamente
         }


        if (location.state?.purchaseSuccess) {
          setSuccessMessage('Compra realizada con éxito. Ahora puedes agendar tu terapia.');
          navigate(location.pathname, { replace: true, state: {} });
        }
      } catch (error: any) { // Catch general por si algo más falla
        console.error('Error general cargando datos:', error);
        if (error.response?.status === 401 || error.message?.includes('401')) { // Manejo de 401 más robusto
          localStorage.removeItem('authToken');
          localStorage.removeItem('refreshToken');
          navigate('/auth');
        } else if (!error) { // Solo mostrar error general si no se mostró uno específico
            setError('Error al cargar los datos del calendario. Intenta recargar.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, location]); // Dependencias correctas

  const fetchAvailability = async (date: string) => {
    const formattedDate = moment(date).format('YYYY-MM-DD');
    try {
      setLoading(true); // Podría ser un loading específico para slots
      setAvailableSlots([]);
      setError(null); // Limpiar error antes de la nueva petición
      const response = await getPsychologistAvailability(formattedDate, {
        detailed: true,
        // Determinar si buscar slots para sesión gratuita basado en el tipo de formulario
        // OJO: Si formType es null al inicio, esto podría ser false inesperadamente
        free_session_only: formType === 'free',
      });
      setAvailableSlots(response.available_slots || []);
      // No es necesario setear selectedDate aquí, ya se hace en handleDateClick o openModal
    } catch (error: any) {
      console.error('Error obteniendo disponibilidad:', error.response?.data || error.message);
      setError('No se pudo cargar la disponibilidad para esta fecha.');
      setAvailableSlots([]); // Resetear slots en caso de error
    } finally {
      setLoading(false); // Desactivar loading específico si se usa
    }
  };

  const handleDateClick = (arg: any) => {
    const clickedDate = moment(arg.dateStr).format('YYYY-MM-DD');
    setSelectedDate(clickedDate);
    // No llamar a fetchAvailability aquí directamente, se llamará al abrir el modal si es necesario
    // fetchAvailability(clickedDate); // <-- Quitar esto si se abre modal desde botones
  };

  const openModal = (type: 'therapy' | 'personal' | 'free', eventToEdit?: any) => {
    setShowFabMenu(false); // Ocultar FAB al abrir modal
    setFormType(type);
    setError(null);
    setSuccessMessage(null);

    let initialDate = selectedDate || moment().format('YYYY-MM-DD'); // Usar fecha seleccionada o hoy

    if (eventToEdit) {
      setIsEditing(true);
      setSelectedEventId(eventToEdit.id);

      const eventStartMoment = moment(eventToEdit.start);
      const startTime = eventStartMoment.format('HH:mm');
      const eventDate = eventStartMoment.format('YYYY-MM-DD');
      initialDate = eventDate; // Actualizar fecha base a la del evento

      setFormData({
        // Usar título original si existe, si no, deducirlo
        title: eventToEdit.title || (type === 'free' ? 'Sesión Gratuita de Terapia' : 'Sesión de Terapia'),
        start_time: startTime, // El horario seleccionado
        end_time: '', // No se usa directamente en el formulario de terapia
        type: type, // El tipo con el que se abrió el modal
        description: eventToEdit.extendedProps?.description || '',
        // Asegurar que los IDs sean strings para el estado inicial
        terapia_id: eventToEdit.extendedProps?.terapia_id ? String(eventToEdit.extendedProps.terapia_id) : '',
        psychologist_id: eventToEdit.extendedProps?.psychologist?.id ? String(eventToEdit.extendedProps.psychologist.id) : '',
      });

    } else {
      setIsEditing(false);
      setSelectedEventId(null);
      // Resetear formulario completamente para nuevo evento
      setFormData({
        title: '',
        start_time: '', // Sin horario preseleccionado
        end_time: '',
        type: type,
        description: '',
        terapia_id: '', // Sin terapia preseleccionada
        psychologist_id: '', // Sin psicóloga preseleccionada
      });
    }

    // Actualizar la fecha seleccionada y cargar disponibilidad si es necesario
    setSelectedDate(initialDate);
    if (type === 'therapy' || type === 'free') {
        fetchAvailability(initialDate); // Cargar slots para la fecha correcta
    }

    setShowForm(true); // Mostrar el modal
  };

  // ========================================================================
  // handleFormSubmit MODIFICADO
  // ========================================================================
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
        // --- INICIO VALIDACIÓN MODIFICADA ---
        let missingFields: string[] = [];

        if (formType === 'therapy' || formType === 'free') {
             // Para terapia y gratuita, SIEMPRE se necesita psicóloga y horario
             if (!formData.psychologist_id) missingFields.push("psicóloga");
             if (!formData.start_time) missingFields.push("horario");
             // También necesitamos una fecha seleccionada
             if (!selectedDate) missingFields.push("fecha");

             // YA NO validamos `terapia_id` aquí para `formType === 'therapy'`

        } else if (formType === 'personal') {
             if (!formData.title) missingFields.push("título");
             // Para personal, start_time es un datetime-local
             if (!formData.start_time) missingFields.push("fecha y hora de inicio");
             // Podrías necesitar validar end_time si lo añades para personal
             // if (!formData.end_time) missingFields.push("hora de fin");
        } else {
            // Si formType es null o inesperado
             throw new Error("Tipo de formulario no válido.");
        }

        // Si faltan campos esenciales
        if (missingFields.length > 0) {
            throw new Error(`Faltan datos requeridos: ${missingFields.join(', ')}.`);
        }
        // --- FIN VALIDACIÓN MODIFICADA ---

        let payload: any = {}; // Objeto para enviar a la API
        let successMsg = ''; // Mensaje de éxito
        const isUpdate = isEditing && selectedEventId; // Determinar si es edición

        if (formType === 'personal') {
            // Para personal, start_time ya es datetime-local
            const startDateTime = moment(formData.start_time); // Asume formato que moment pueda parsear
            // Si no hay end_time en el form, calcula uno (ej. 1 hora después)
            const endDateTime = formData.end_time
                ? moment(formData.end_time)
                : startDateTime.clone().add(1, 'hour');

            if (!startDateTime.isValid() || (formData.end_time && !endDateTime.isValid())) {
                throw new Error("Formato de fecha/hora inválido para evento personal.");
            }
            if (formData.end_time && endDateTime.isSameOrBefore(startDateTime)) {
                 throw new Error("La hora de fin debe ser posterior a la de inicio.");
            }

            payload = {
                title: formData.title,
                start_time: startDateTime.toISOString(),
                // Asegúrate de enviar end_time solo si se calculó o proporcionó
                end_time: endDateTime.toISOString(),
                type: 'personal',
                description: formData.description,
            };
            successMsg = isUpdate ? 'Evento personal actualizado.' : 'Evento personal creado.';

        } else if (formType === 'therapy' || formType === 'free') {
            // Construir fecha/hora de inicio desde selectedDate y formData.start_time (HH:mm)
            const [hours, minutes] = formData.start_time.split(':');
            const startDateTime = moment(selectedDate)
                .hours(parseInt(hours))
                .minutes(parseInt(minutes))
                .seconds(0);

            if (!startDateTime.isValid()) {
                 throw new Error("Hora de inicio inválida.");
            }

            const duration = formType === 'free' ? 30 : 60; // Duración en minutos
            const endDateTime = startDateTime.clone().add(duration, 'minutes');

            payload = {
                title: formType === 'free' ? 'Sesión Gratuita de Terapia' : 'Sesión de Terapia', // Título estándar
                start_time: startDateTime.toISOString(),
                end_time: endDateTime.toISOString(),
                type: 'therapy', // Ambos 'therapy' y 'free' usan el tipo 'therapy' en backend
                description: formData.description,
                // Enviar terapia_id como número si existe y no es vacío, de lo contrario null
                terapia_id: formData.terapia_id && formData.terapia_id !== "" ? parseInt(formData.terapia_id, 10) : null,
                // Enviar psychologist_id como número (ya validamos que no esté vacío)
                psychologist_id: parseInt(formData.psychologist_id, 10),
                // Añadir flag para sesión gratuita si es el caso (si tu backend lo usa)
                is_free_session: formType === 'free' // Ajusta si tu backend usa otro nombre para este flag
            };
            successMsg = isUpdate
                ? 'Sesión actualizada.'
                : formType === 'free'
                    ? 'Sesión gratuita programada.'
                    : 'Sesión de terapia programada.';
        }

        // Llamada a la API (Crear o Actualizar)
        let response;
        if (isUpdate) {
            // Asegúrate de que tu API updateCalendarEvent exista y funcione
             response = await updateCalendarEvent(selectedEventId!, payload);
        } else {
             response = await createCalendarEvent(payload);
        }

        // Actualizar estado local (opcionalmente re-fetch)
        await fetchEvents(); // Re-fetch para tener la lista más actualizada del backend

        // Mostrar mensaje de éxito, cerrar modal y limpiar formulario
        setSuccessMessage(successMsg);
        setShowForm(false);
        setFormData({ title: '', start_time: '', end_time: '', type: 'personal', description: '', terapia_id: '', psychologist_id: '' });
        setIsEditing(false);
        setSelectedEventId(null);

        // Actualizar estado de sesión gratuita o compras si es necesario (ya estaba)
         if (!isUpdate) {
             if (formType === 'free') {
               setCanScheduleFreeSession(false);
             }
             // Refrescar compras después de agendar una sesión de terapia pagada
             if (formType === 'therapy') {
               const purchasesResponse = await getUserPurchases();
               setPurchases(Array.isArray(purchasesResponse) ? purchasesResponse : []);
             }
         }


    } catch (error: any) {
        console.error('Error en el formulario:', error);
        // Intenta obtener el mensaje de error específico de la API
        const apiErrorMessage = error.response?.data?.error || error.message;
        setError(apiErrorMessage || 'Ha ocurrido un error al procesar tu solicitud.');
    } finally {
        setLoading(false);
    }
};
// ========================================================================
// FIN handleFormSubmit MODIFICADO
// ========================================================================


  const handleDeleteEvent = async (eventId: string) => {
    // ... (código sin cambios)
    if (window.confirm('¿Estás seguro de que deseas eliminar este evento?')) {
      try {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        const response = await deleteCalendarEvent(eventId);

        // Actualizar estado local (opcionalmente re-fetch)
        await fetchEvents();

        setSuccessMessage(response.message || 'Evento eliminado con éxito.');

        // Actualizar estado de sesión gratuita o compras
         if (response.session_returned || response.can_reschedule) { // Asumo que el backend devuelve esto
           const purchasesResponse = await getUserPurchases();
           setPurchases(Array.isArray(purchasesResponse) ? purchasesResponse : []);
           const deletedEvent = events.find((e) => e.id === eventId); // Encuentra el evento antes de filtrar
           if (response.can_reschedule && deletedEvent?.extendedProps?.type === 'therapy' && deletedEvent?.title.includes('Gratuita')) {
             setCanScheduleFreeSession(true);
           }
         }

         // Lógica de reagendar (quizás mejorar UX)
        // if (response.can_reschedule) {
        //   setTimeout(() => {
        //     if (window.confirm('¿Deseas reagendar esta sesión ahora?')) {
        //       const deletedEvent = events.find((e) => e.id === eventId); // Necesitarías encontrarlo antes de filtrar
        //       openModal(deletedEvent?.title.includes('Gratuita') ? 'free' : 'therapy');
        //     }
        //   }, 500);
        // }

      } catch (error: any) {
        console.error('Error al eliminar evento:', error);
        const apiErrorMessage = error.response?.data?.error || error.message;
        setError(apiErrorMessage || 'Error al eliminar el evento.');
      } finally {
        setLoading(false);
        setShowForm(false); // Cerrar el modal si estaba abierto para editar/borrar
        // Limpiar formulario y estado de edición por si acaso
        setFormData({ title: '', start_time: '', end_time: '', type: 'personal', description: '', terapia_id: '', psychologist_id: '' });
        setIsEditing(false);
        setSelectedEventId(null);
      }
    }
  };

  const handleEditEvent = (eventInfo: any) => {
    // ... (código sin cambios)
     const { event } = eventInfo;
     // Determina el tipo basado en los datos del evento
     const isFree = event.title.includes('Gratuita'); // O usa un flag si lo tienes
     const eventType = event.extendedProps?.type === 'therapy'
       ? (isFree ? 'free' : 'therapy')
       : event.extendedProps?.type || 'personal'; // Fallback a personal
     openModal(eventType, event); // Pasa el evento completo
  };

  const handleJoinVideoCall = async (eventId: string, existingLink?: string | null) => {
    // ... (código sin cambios)
    try {
      setLoading(true); // Podría ser un loading específico
      setError(null);
      let jitsiLink = existingLink;

      if (!jitsiLink) {
        const response = await getJitsiMeetLink(eventId);
        jitsiLink = response.jitsi_meet_link;
        // Actualizar el link en el estado local para no volver a pedirlo
        setEvents(
          events.map((event) =>
            event.id === eventId
              ? { ...event, extendedProps: { ...event.extendedProps, jitsi_meet_link: jitsiLink } }
              : event
          )
        );
      }

      if (jitsiLink) {
        window.open(jitsiLink, '_blank');
      } else {
        // Si la API devuelve que no hay link (ej. muy temprano), debería venir en el error
        setError('No se pudo obtener el enlace de la videollamada en este momento.');
      }
    } catch (error: any) {
      console.error("Error Jitsi Link:", error)
      const apiErrorMessage = error.response?.data?.error || error.message || 'Error al obtener el enlace de la videollamada.';
      setError(apiErrorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEventClick = (info: any) => {
    // ... (código sin cambios)
    handleEditEvent(info);
  };

  // Recalcular total de sesiones completadas genéricas y específicas
  const totalSessions = useMemo(() => {
      if (!Array.isArray(purchases)) return 0;
      return purchases
        .filter(p => p.payment_status === 'completed') // Solo completadas
        .reduce((sum, p) => sum + (p.remaining_sessions || 0), 0);
  }, [purchases]);

  // Renderizado principal (sin cambios significativos, solo usa las funciones actualizadas)
  if (loading && events.length === 0) {
    // ... (Indicador de carga sin cambios)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
        {/* ... SVG Loader ... */}
        <p className="text-lg font-semibold text-gray-700">Cargando Calendario...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-2 sm:p-4 md:p-6 lg:p-8">
      <CalendarHeader
        totalSessions={totalSessions} // Usar el memoized total
        canScheduleFreeSession={canScheduleFreeSession}
        openModal={openModal}
        error={error} // Pasar error actualizado
        successMessage={successMessage} // Pasar success actualizado
        isMobile={isMobile}
        showFabMenu={showFabMenu}
        setShowFabMenu={setShowFabMenu}
      />
      {isMobile && (
        <FabMenu
          showFabMenu={showFabMenu}
          setShowFabMenu={setShowFabMenu}
          canScheduleFreeSession={canScheduleFreeSession}
          openModal={openModal}
        />
      )}
      <div className="max-w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-8">
          <CalendarSidebar
            purchases={purchases} // Pasar compras actualizadas
            events={events} // Pasar eventos actualizados
            handleEventClick={handleEventClick}
            handleJoinVideoCall={handleJoinVideoCall}
          />
          <div className="lg:col-span-9 col-span-1">
            <FullCalendarWrapper
              events={events} // Pasar eventos actualizados
              moodHistory={moodHistory}
              isMobile={isMobile}
              currentCalendarView={currentCalendarView}
              setCurrentCalendarView={setCurrentCalendarView}
              handleDateClick={handleDateClick}
              handleEventClick={handleEventClick}
              handleEditEvent={handleEditEvent} // Pasar handler de edición
              handleDeleteEvent={handleDeleteEvent} // Pasar handler de borrado
            />
            {isMobile && (
              <EventList
                events={events}
                handleEventClick={handleEventClick}
                handleJoinVideoCall={handleJoinVideoCall}
                isMobile={true}
              />
            )}
          </div>
        </div>
      </div>
      {/* Pasar todos los props necesarios al modal */}
      <CalendarFormModal
        showForm={showForm}
        setShowForm={setShowForm}
        formType={formType}
        isEditing={isEditing}
        formData={formData}
        setFormData={setFormData}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        availableSlots={availableSlots}
        terapias={terapias}
        error={error} // Pasar el error del estado principal
        loading={loading} // Pasar el loading principal
        handleFormSubmit={handleFormSubmit} // Pasar el handler actualizado
        handleDeleteEvent={handleDeleteEvent} // Pasar handler de borrado
        selectedEventId={selectedEventId} // Pasar ID del evento en edición
        fetchAvailability={fetchAvailability} // Pasar función para recargar slots
      />
    </div>
  );
};

export default CalendarPage;