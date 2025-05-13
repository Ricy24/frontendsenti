// src/pages/diary/DiaryCalendar.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, CalendarDays, Check, HelpCircle } from 'lucide-react';
import { format, startOfWeek, addDays, isSameDay, isPast, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarDay } from './types';

interface DiaryCalendarProps {
  calendarData: CalendarDay[];
  currentStreak: number;
}

const DiaryCalendar: React.FC<DiaryCalendarProps> = ({ calendarData, currentStreak }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  const dayHeaders = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const dayHeadersMobile = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

  const renderCalendar = () => {
    if (!calendarData || calendarData.length === 0) {
      return <div className="text-center text-gray-500 text-xs md:text-sm">No hay datos de calendario.</div>;
    }

    const startOfCurrentWeek = startOfWeek(currentDate);
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const day = addDays(startOfCurrentWeek, i);
      const calendarEntry = calendarData.find(entry =>
        isSameDay(new Date(entry.date), day)
      );
      return {
        date: day,
        has_entry: calendarEntry ? calendarEntry.has_entry : false
      };
    });

    return (
      <div className="mx-auto max-w-md">
        {/* Fila de Encabezados de Días */}
        <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2 md:mb-3">
          {dayHeaders.map((header, index) => (
            <div key={index} className="text-center font-medium text-gray-500">
              <span className="hidden md:inline text-sm">{header}</span>
              <span className="md:hidden text-xs">{dayHeadersMobile[index]}</span>
            </div>
          ))}
        </div>

        {/* Grid de Días */}
        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {weekDays.map((day, index) => {
            const dayDate = day.date;
            const isPastDay = isPast(dayDate) && !isToday(dayDate);
            const isTodayDay = isToday(dayDate);
            const dayNumber = format(dayDate, 'd');

            let cellContent = null;
            let tooltip = format(dayDate, "EEEE d 'de' MMMM", { locale: es });
            let cellBaseStyle = "flex items-center justify-center transition-colors duration-150";
            let cellBgColor = "bg-transparent";
            let cellBorderColor = "border-transparent";
            let hoverBgColor = "";

            if (day.has_entry) {
              cellContent = (
                <div className="flex flex-col items-center">
                  <div className="w-5 h-5 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-green-400 to-green-500 shadow-sm flex items-center justify-center">
                    <Check className="w-3 h-3 md:w-4 md:h-4 text-white" strokeWidth={3} />
                  </div>
                  <span className="hidden md:block mt-1 text-xs font-medium text-gray-600">{dayNumber}</span>
                </div>
              );
              tooltip += ' - Completado';
              hoverBgColor = 'hover:bg-green-50';
            } else if (isTodayDay) {
              tooltip = `Hoy (${format(dayDate, "d 'de' MMMM", { locale: es })}) - Pendiente`;
              cellBorderColor = 'border-sky-400';
              cellBgColor = 'bg-sky-50';
              hoverBgColor = 'hover:bg-sky-100';
              cellContent = (
                <div className="flex flex-col items-center">
                  <div className={`w-5 h-5 md:w-9 md:h-9 rounded-full border ${cellBorderColor} ${cellBgColor} shadow-sm flex items-center justify-center`}>
                    <HelpCircle className="w-3 h-3 md:w-4 md:h-4 text-sky-600" strokeWidth={2} />
                  </div>
                  <span className="hidden md:block mt-1 text-xs font-medium text-sky-600">{dayNumber}</span>
                </div>
              );
            } else if (isPastDay) {
              cellContent = (
                <div className="flex flex-col items-center">
                  <div className="w-5 h-5 md:w-9 md:h-9 rounded-full bg-gray-100 shadow-sm flex items-center justify-center">
                    <HelpCircle className="w-3 h-3 md:w-4 md:h-4 text-gray-400" strokeWidth={2} />
                  </div>
                  <span className="hidden md:block mt-1 text-xs font-medium text-gray-500">{dayNumber}</span>
                </div>
              );
              tooltip += ' - No completado';
              hoverBgColor = 'hover:bg-gray-100';
            } else {
              cellContent = (
                <div className="flex flex-col items-center">
                  <div className="w-5 h-5 md:w-9 md:h-9 flex items-center justify-center">
                    <span className="text-xs md:text-sm text-gray-400">{dayNumber}</span>
                  </div>
                  <span className="hidden md:block mt-1 text-xs font-medium text-transparent">0</span>
                </div>
              );
              hoverBgColor = 'hover:bg-gray-50';
            }

            return (
              <motion.div
                key={index}
                title={tooltip}
                className={`${cellBaseStyle} ${cellBgColor} ${cellBorderColor} ${hoverBgColor} p-1 md:p-2 rounded-lg border`}
                whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              >
                {cellContent}
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.4 }}
      className="mb-4 md:mb-6 bg-white rounded-lg shadow-md p-3 md:p-6 border border-gray-100"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 md:mb-5 pb-2 md:pb-3 border-b border-gray-100">
        <div className="mb-2 sm:mb-0">
          <div className="flex items-center gap-1.5 mb-1">
            <div className="bg-yellow-50 p-1 rounded-full">
              <Star className="w-3.5 h-3.5 md:w-4 md:h-4 text-yellow-500" />
            </div>
            <h2 className="text-sm md:text-base font-medium text-gray-700">Racha Actual</h2>
          </div>
          <p className="text-base md:text-xl font-semibold text-sky-600">
            {currentStreak} {currentStreak === 1 ? 'día' : 'días'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs md:text-sm text-gray-500 bg-gray-50 px-2.5 py-1.5 rounded-full">
          <CalendarDays className="w-3.5 h-3.5 md:w-4 md:h-4" />
          <span>Esta semana</span>
        </div>
      </div>

      <div className="px-1 md:px-2 py-2">
        {renderCalendar()}
      </div>
    </motion.div>
  );
};

export default DiaryCalendar;