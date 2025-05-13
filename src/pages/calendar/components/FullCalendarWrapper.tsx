import React from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import { FullCalendarEvent } from '../types/calendar.types';
import { CircleDot, Edit2, Trash2, Users } from 'lucide-react';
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
  isMobile: boolean;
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
  isMobile,
  currentCalendarView,
  setCurrentCalendarView,
  handleDateClick,
  handleEventClick,
  handleEditEvent,
  handleDeleteEvent,
}) => {
  // Procesar moodHistory para obtener el último estado de ánimo por día
  const getLatestMoodByDate = (dateStr: string) => {
    const moodsForDate = moodHistory.filter((entry) => entry.date.startsWith(dateStr));
    if (moodsForDate.length === 0) return null;
    const latestMood = moodsForDate.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    return latestMood;
  };

  const eventContent = (eventInfo: any) => {
    const { event } = eventInfo;
    const type = event.extendedProps?.type || 'default';
    const iconMap = {
      therapy: <Users size={14} className="mr-1 flex-shrink-0" />,
      personal: (
        <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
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

  const dayCellContent = (arg: any) => {
    const dateStr = arg.date.toISOString().split('T')[0];
    const latestMood = getLatestMoodByDate(dateStr);
    const moodConfig = latestMood ? moodIcons[latestMood.mood as keyof typeof moodIcons] : null;

    return (
      <div className="relative flex flex-col h-full justify-between p-0.5">
        <div className="fc-daygrid-day-number text-gray-700 font-medium self-start flex-shrink-0">
          {arg.dayNumberText}
        </div>
        {moodConfig && latestMood && (
          <div className="relative group self-start mt-auto mb-0.5">
            <div
              className={`flex items-center justify-center w-6 h-6 rounded-full ${moodConfig.bgColor} shadow-sm border border-white/50 transform transition-transform group-hover:scale-110`}
            >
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

  const calendarOptions: any = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    locale: esLocale,
    initialView: isMobile ? 'dayGridMonth' : 'dayGridMonth',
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
    dayCellContent: dayCellContent,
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

  return (
    <div className="bg-white/70 backdrop-blur-lg rounded-xl shadow-lg p-2 sm:p-4 md:p-6 border border-white/20 custom-calendar-style relative z-0">
      <FullCalendar {...calendarOptions} />
    </div>
  );
};

export default FullCalendarWrapper;