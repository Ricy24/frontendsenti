import React from 'react';
import FullCalendar from '@fullcalendar/react'; // Asegúrate de que esta importación esté bien para tu estructura de proyecto
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import { FullCalendarEvent } from '../types/calendar.types'; // Ajusta la ruta si es necesario
import { CircleDot, Edit2, Trash2, Users, Calendar as CalendarIcon } from 'lucide-react';
import { Star, SmileyWink, SmileyMeh, SmileySad } from 'phosphor-react';

// Definir la interfaz para moodHistory
interface MoodHistoryEntry {
  mood: string;
  date: string;
}

// Mapa de estados de ánimo a iconos, basado en MoodTracker
const moodIcons = {
  Excelente: { icon: Star, color: 'text-yellow-500', bgColor: 'bg-yellow-100/50' },
  Bien: { icon: SmileyWink, color: 'text-green-500', bgColor: 'bg-green-100/50' },
  Regular: { icon: SmileyMeh, color: 'text-blue-500', bgColor: 'bg-blue-100/50' },
  'Necesito Ayuda': { icon: SmileySad, color: 'text-red-500', bgColor: 'bg-red-100/50' },
};

interface FullCalendarWrapperProps {
  events: FullCalendarEvent[];
  moodHistory: MoodHistoryEntry[];
  isMobile: boolean; // Esta prop se usa para el estado inicial de isMobile
  currentCalendarView: string;
  setCurrentCalendarView: (view: string) => void;
  handleDateClick: (arg: any) => void;
  handleEventClick: (info: any) => void;
  handleEditEvent: (info: any) => void;
  handleDeleteEvent: (eventId: string) => void;
}

const FullCalendarWrapper: React.FC<FullCalendarWrapperProps> = ({
  events,
  moodHistory,
  isMobile: initialIsMobile, // Usamos la prop para el estado inicial
  currentCalendarView,
  setCurrentCalendarView,
  handleDateClick,
  handleEventClick,
  handleEditEvent,
  handleDeleteEvent,
}) => {
  const [isMobile, setIsMobile] = React.useState(initialIsMobile);

  React.useEffect(() => {
    // Función para manejar el cambio de tamaño de la ventana
    const handleResize = () => {
      const newIsMobile = window.innerWidth <= 767;
      // Solo actualiza el estado si el valor realmente cambia
      // React ya optimiza esto, pero es buena práctica ser explícito si se desea
      if (newIsMobile !== isMobile) {
        setIsMobile(newIsMobile);
      }
    };

    // Añadir el listener cuando el componente se monta
    window.addEventListener('resize', handleResize);
    // Llamar a handleResize una vez al montar para establecer el estado inicial correctamente
    handleResize();

    // Limpiar el listener cuando el componente se desmonta
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobile]); // Se vuelve a ejecutar si isMobile cambia, asegurando que la comparación newIsMobile !== isMobile use el valor actualizado.
                   // Alternativamente, con dependencias vacías [], handleResize cerraría sobre el valor inicial de isMobile,
                   // pero setIsMobile(fn) puede manejar eso. Sin embargo, [isMobile] es más claro aquí para la lógica interna de handleResize.


  const getLatestMoodByDate = (dateStr: string) => {
    const moodsForDate = moodHistory.filter((entry) => entry.date.startsWith(dateStr));
    if (moodsForDate.length === 0) return null;
    return moodsForDate.sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )[0];
  };

  const dayCellContent = (arg: any) => {
    const dateStr = arg.date.toISOString().split('T')[0];
    const latestMood = getLatestMoodByDate(dateStr);
    const moodConfig = latestMood ? moodIcons[latestMood.mood as keyof typeof moodIcons] : null;
    
    // Comparar las fechas correctamente
    const today = new Date();
    const isToday = arg.date.getDate() === today.getDate() &&
                   arg.date.getMonth() === today.getMonth() &&
                   arg.date.getFullYear() === today.getFullYear();
    
    const day = arg.date.getDate();

    return (
      <div className="relative flex flex-col h-full justify-between p-0.5">
        <div className={`fc-daygrid-day-number text-sm font-medium flex items-center justify-center ${
          isToday 
            ? 'bg-primary text-white shadow-sm' 
            : 'bg-transparent text-gray-700'
        }`}>
          {day}
        </div>
        {moodConfig && latestMood && (
          <div className="relative group self-start mt-1">
            <div className={`flex items-center justify-center w-6 h-6 rounded-full ${moodConfig.bgColor} shadow-sm border border-white/50 transform transition-transform group-hover:scale-110`}>
              <moodConfig.icon size={16} className={`${moodConfig.color} transform transition-transform`} weight="fill" />
            </div>
            <div className="absolute bottom-full mb-1 left-0 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 shadow-lg whitespace-nowrap z-20">
              {latestMood.mood}
            </div>
          </div>
        )}
      </div>
    );
  };

  const eventContent = (eventInfo: any) => {
    const { event } = eventInfo;
    const type = event.extendedProps?.type || 'default';

    const el = eventInfo.el as HTMLElement;
    if (el) {
      el.setAttribute('data-type', type);
    }

    const iconMap = {
      therapy: <Users size={14} className="mr-1 flex-shrink-0" />,
      personal: <CalendarIcon size={14} className="mr-1 flex-shrink-0" />,
      default: <CircleDot size={14} className="mr-1 flex-shrink-0" />,
    };

    const showActions = !isMobile; // Las acciones se muestran/ocultan según el estado isMobile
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

  // Las opciones del calendario se recalculan si 'isMobile' cambia,
  // lo cual es necesario para que el 'key' funcione correctamente
  // al forzar un re-montado con las nuevas opciones.
  const calendarOptions = React.useMemo(() => ({
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    locale: esLocale,
    initialView: isMobile ? 'dayGridWeek' : 'dayGridMonth',
    headerToolbar: isMobile
      ? {
          left: 'prev',
          center: 'title',
          right: 'next'
        }
      : {
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
        },
    height: 'auto', // FullCalendar ajustará su altura al contenido
    contentHeight: isMobile ? 'auto' : undefined, // Para móviles, puede que 'auto' sea mejor o un valor fijo. Desktop 'undefined' usa aspectRatio.
    aspectRatio: isMobile ? 0.8 : 1.35, // Ajusta según sea necesario para diferentes vistas/tamaños
    buttonText: {
      today: 'Hoy',
      month: 'Mes',
      week: 'Semana',
      day: 'Día',
      list: 'Lista'
    },
    events,
    dateClick: handleDateClick,
    eventClick: handleEventClick,
    eventContent,
    dayCellContent,
    selectable: true,
    eventDisplay: 'block',
    eventTimeFormat: {
      hour: '2-digit' as const,
      minute: '2-digit' as const,
      hour12: false
    },
    slotLabelFormat: {
      hour: 'numeric' as const,
      minute: '2-digit' as const,
      hour12: false
    },
    dayHeaderFormat: {
      weekday: 'narrow' as const
    },
    titleFormat: {
      year: 'numeric' as const,
      month: 'long' as const
    },
    dayMaxEvents: true, // o un número si prefieres
    moreLinkContent: (args: any) => `+${args.num}`,
    slotMinTime: '07:00:00',
    slotMaxTime: '21:00:00',
    slotDuration: '00:30:00',
    navLinks: true,
    weekNumbers: false,
    editable: false, // Asumo que la edición se maneja a través de tus propios modales/funciones
    nowIndicator: true,
    viewDidMount: (viewInfo: any) => {
      setCurrentCalendarView(viewInfo.view.type);
    },
  }), [isMobile, events, handleDateClick, handleEventClick, setCurrentCalendarView, eventContent, dayCellContent]); // Asegúrate de que todas las dependencias de calendarOptions estén listadas
  return (
    <div className="bg-white/70 backdrop-blur-lg rounded-xl shadow-lg p-2 sm:p-4 md:p-6 border border-white/20 custom-calendar-style relative z-10 mb-20">
      <FullCalendar
        // LA CLAVE DEL CAMBIO:
        // Cuando 'isMobile' cambia, esta 'key' también cambiará.
        // React desmontará el componente FullCalendar anterior y montará uno nuevo,
        // forzando una reinicialización completa con las nuevas 'calendarOptions'.
        key={isMobile ? 'mobile' : 'desktop'}
        {...calendarOptions}
      />
    </div>
  );
};

export default FullCalendarWrapper;