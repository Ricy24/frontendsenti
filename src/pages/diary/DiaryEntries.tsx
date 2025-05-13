import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, FileText, MoonStar } from 'lucide-react';
import DiaryDayHeader from './components/DiaryDayHeader';
import DiaryEntryCard from './components/DiaryEntryCard';
import { DayEntries, CalendarDay } from './types';

interface DiaryEntriesProps {
  dayEntries: DayEntries[];
  setDayEntries: React.Dispatch<React.SetStateAction<DayEntries[]>>;
  setCurrentStreak: React.Dispatch<React.SetStateAction<number>>;
  calendarData: CalendarDay[];
  setCalendarData: React.Dispatch<React.SetStateAction<CalendarDay[]>>;
}

const DiaryEntries: React.FC<DiaryEntriesProps> = ({
  dayEntries,
  setDayEntries,
  setCurrentStreak,
  calendarData,
  setCalendarData,
}) => {
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const dayRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent'>('recent');

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setExpandedDay(today);
    if (dayRefs.current[today]) {
      setTimeout(() => {
        dayRefs.current[today]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    }
  }, []);

  const handleToggleDayExpand = (date: string) => {
    setExpandedDay(expandedDay === date ? null : date);
  };

  // Filter entries based on active filter
  const filteredEntries = activeFilter === 'recent' 
    ? dayEntries.slice(0, 7) 
    : dayEntries;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="bg-gradient-to-b from-blue-50/50 to-white rounded-xl p-4 sm:p-6 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 rounded-full p-2 flex-shrink-0">
            <FileText className="h-5 w-5 text-blue-600" />
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">Mi diario reflexivo</h2>
        </div>
        
        <div className="flex gap-2 items-center bg-white p-1 rounded-lg shadow-sm self-start sm:self-auto">
          <button 
            onClick={() => setActiveFilter('recent')}
            className={`px-3 py-1.5 text-sm rounded-md transition-all ${
              activeFilter === 'recent' 
                ? 'bg-blue-500 text-white font-medium' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Recientes
          </button>
          <button 
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 text-sm rounded-md transition-all ${
              activeFilter === 'all' 
                ? 'bg-blue-500 text-white font-medium' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Todos
          </button>
        </div>
      </div>

      {dayEntries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="bg-blue-100 rounded-full p-4 mb-4">
            <MoonStar className="h-8 w-8 text-blue-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-700 mb-2">Tu diario está vacío</h3>
          <p className="text-gray-500 max-w-md">
            Comienza a registrar tus pensamientos y emociones para iniciar tu camino de autoconocimiento
          </p>
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-4">
            {filteredEntries.map((day) => (
              <motion.div
                key={day.date}
                ref={(el) => (dayRefs.current[day.date] = el)}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden"
              >
                <DiaryDayHeader
                  day={day}
                  isExpanded={expandedDay === day.date}
                  onToggle={() => handleToggleDayExpand(day.date)}
                  onExport={() => {
                    /* Implementar exportDayPDF si se necesita */
                  }}
                />
                <AnimatePresence>
                  {expandedDay === day.date && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 border-t border-gray-100 bg-blue-50/30">
                        {day.entries.length === 0 ? (
                          <div className="py-6 text-center">
                            <p className="text-gray-500 text-sm">No hay reflexiones registradas para este día.</p>
                            <p className="text-blue-600 text-sm mt-1">
                              Añade una nueva para comenzar tu proceso de introspección.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {day.entries.map((entry) => (
                              <DiaryEntryCard
                                key={entry.id}
                                entry={entry}
                                date={day.date}
                                setDayEntries={setDayEntries}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
      
      {activeFilter === 'recent' && dayEntries.length > 7 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6 text-center"
        >
          <button
            onClick={() => setActiveFilter('all')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mx-auto bg-white py-2 px-4 rounded-full text-sm shadow-sm border border-blue-100 transition-all"
          >
            <Calendar className="w-4 h-4" />
            <span>Ver todas las entradas</span>
          </button>
        </motion.div>
      )}

      {/* Sección del asistente de análisis psicológico */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-6 text-center flex flex-col items-center justify-center space-y-4 sm:space-y-6"
      >
        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 text-center">
          ¿Listo para reflexionar?
        </h3>
        <p className="text-sm sm:text-base text-gray-600 max-w-md text-center">
          Usa nuestro asistente para analizar tus pensamientos y emociones de manera más profunda.
        </p>
        <button
          onClick={() => {/* Implementar lógica para abrir el asistente */}}
          className="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 py-3 px-6 rounded-full text-sm sm:text-base shadow-md transition-all"
        >
          <MoonStar className="w-5 h-5 sm:w-6 sm:h-6" />
          <span>Analicemos tu entrada</span>
        </button>
      </motion.div>
    </motion.div>
  );
};

export default DiaryEntries;