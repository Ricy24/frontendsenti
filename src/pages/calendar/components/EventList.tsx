import React from 'react';
import { List, Video } from 'lucide-react'; // Importar iconos
import moment from 'moment';
import 'moment/locale/es'; // Asegúrate que el locale esté importado y configurado globalmente si es necesario
import { FullCalendarEvent } from '../types/calendar.types'; // Ajusta la ruta si es diferente

moment.locale('es'); // Puedes establecerlo aquí o en un punto más alto de tu app

interface EventListProps {
  events: FullCalendarEvent[] | undefined | null; // Permitir undefined o null
  handleEventClick: (info: { event: FullCalendarEvent }) => void; // Tipo más específico
  handleJoinVideoCall: (eventId: string, jitsiLink?: string | null) => void;
  isMobile?: boolean; // Hacer opcional por si se usa en otros contextos
}

const EventList: React.FC<EventListProps> = ({
  events, // Puede ser undefined/null
  handleEventClick,
  handleJoinVideoCall,
  isMobile = false, // Valor por defecto si no se pasa
}) => {

  // --- CORRECCIÓN AQUÍ ---
  // Usar '|| []' para asegurar que 'events' sea siempre un array antes de filtrar/ordenar
  const upcomingEvents = (events || [])
    .filter((event) => event.start && new Date(event.start) >= new Date()) // Filtrar eventos futuros o de hoy
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()) // Ordenar por fecha
    .slice(0, isMobile ? 3 : 7); // Limitar cantidad según si es móvil o no
  // --- FIN CORRECCIÓN ---

  return (
    // Contenedor principal con estilos condicionales para móvil
    <div className={`${isMobile ? 'md:hidden mt-3' : ''} bg-white/70 backdrop-blur-lg rounded-xl shadow-md border border-white/20 p-3 sm:p-4`}>
      {/* Encabezado */}
      <div className="flex items-center gap-2 mb-3 border-b border-gray-200/70 pb-2">
        <List className="w-4 h-4 text-indigo-600" />
        <h2 className="text-base font-semibold text-gray-800">Próximos Eventos</h2>
      </div>

      {/* Lista de Eventos con Scroll */}
      <div className={`space-y-2 ${isMobile ? 'max-h-48' : 'max-h-60'} overflow-y-auto pr-1 custom-scrollbar`}>
        {upcomingEvents.length > 0 ? (
          upcomingEvents.map((event) => {
            // Lógica para determinar si se puede unir (asegurarse que extendedProps exista)
            const isTherapy = event.extendedProps?.type === 'therapy';
            const canJoin = isTherapy &&
                            moment().isBetween(moment(event.start).subtract(10, 'minutes'), moment(event.end));

            return (
              <div
                key={event.id} // Usar ID del evento como key
                className="p-2.5 bg-gray-50/80 rounded-lg border border-gray-200/60 hover:bg-white/90 hover:shadow-sm transition-all duration-150 cursor-pointer group"
                onClick={() => handleEventClick({ event })} // Pasar el evento completo
              >
                <div className="flex items-start gap-2">
                  {/* Indicador de color */}
                  <span
                    className="mt-1 w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: event.borderColor || event.backgroundColor }}
                    aria-hidden="true"
                  ></span>
                  {/* Contenido del evento */}
                  <div className="flex-grow min-w-0"> {/* min-w-0 para truncar texto correctamente */}
                    <div className="flex justify-between items-center gap-2"> {/* Gap para espaciar botón */}
                      {/* Título */}
                      <p className="font-medium text-gray-800 text-sm truncate group-hover:text-indigo-700">
                        {event.title}
                      </p>
                      {/* Botón Unirse (si es terapia) */}
                      {isTherapy && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Evitar que el click active el onClick del div padre
                            if (canJoin) {
                              handleJoinVideoCall(event.id, event.extendedProps?.jitsi_meet_link);
                            }
                          }}
                          disabled={!canJoin}
                          className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors flex-shrink-0 ${
                            canJoin
                              ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed opacity-70' // Estilos para deshabilitado
                          }`}
                          title={canJoin ? 'Unirse a la videollamada' : 'Disponible 10 minutos antes'}
                        >
                          <Video size={14} />
                          Unirse
                        </button>
                      )}
                    </div>
                    {/* Fecha y Hora */}
                    <p className="text-xs text-indigo-700/90 mt-0.5">
                      {moment(event.start).format('ddd D MMM, HH:mm')}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          // Mensaje si no hay eventos próximos
          <p className="text-sm text-gray-500 text-center py-4">No hay eventos próximos</p>
        )}
      </div>
    </div>
  );
};

export default EventList;