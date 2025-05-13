import React from 'react';
import { CheckSquare, List, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Purchase, Therapy } from '../types/therapy.types';
import { FullCalendarEvent } from '../types/calendar.types';
import moment from 'moment';
import 'moment/locale/es';

interface CalendarSidebarProps {
  purchases: Purchase[];
  events: FullCalendarEvent[];
  handleEventClick: (info: any) => void;
  handleJoinVideoCall: (eventId: string, jitsiLink?: string | null) => void;
}

const CalendarSidebar: React.FC<CalendarSidebarProps> = ({
  purchases,
  events,
  handleEventClick,
  handleJoinVideoCall,
}) => {
  const navigate = useNavigate();
  const totalSessions = purchases.reduce((sum, p) => sum + (p.remaining_sessions || 0), 0);

  return (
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
            className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-lg hover:opacity-90 text-sm font-medium shadow hover:shadow-md flex items-center justify-center gap-2"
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
                            disabled={false}
                            className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors bg-indigo-100 text-indigo-700 hover:bg-indigo-200`}
                            title={'Unirse a la videollamada'}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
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
  );
};

export default CalendarSidebar;