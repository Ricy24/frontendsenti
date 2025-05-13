// src/pages/diary/index.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Loader2, FileText } from 'lucide-react';
import { getDiaryEntries } from '@/services/api';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import DiaryHeader from './DiaryHeader';
import DiaryCalendar from './DiaryCalendar';
import DiaryEntries from './DiaryEntries';
import { DayEntries, CalendarDay, DiaryEntry } from './types';

const DiaryPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [dayEntries, setDayEntries] = useState<DayEntries[]>([]);
  const [calendarData, setCalendarData] = useState<CalendarDay[]>([]);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
    // Manejar nueva entrada desde DiaryEntryForm
    const { newEntry, date, streak } = (location.state || {}) as {
      newEntry?: DiaryEntry;
      date?: string;
      streak?: number;
    };
    if (newEntry && date && streak !== undefined) {
      setDayEntries((prev) => {
        const existingDay = prev.find((d) => d.date === date);
        let updatedDays;
        if (existingDay) {
          const updatedEntries = [...existingDay.entries, newEntry].sort(
            (a, b) => Number(b.id) - Number(a.id)
          );
          const emotions = updatedEntries.map((e) => e.emotion).filter((e) => e);
          const dominant_emotion =
            emotions.length > 0
              ? emotions
                  .sort(
                    (a, b) =>
                      emotions.filter((v) => v === a).length -
                      emotions.filter((v) => v === b).length
                  )
                  .pop()
              : null;
          updatedDays = prev.map((d) =>
            d.date === date ? { ...d, entries: updatedEntries, dominant_emotion } : d
          );
        } else {
          updatedDays = [
            { date, dominant_emotion: newEntry.emotion, entries: [newEntry] },
            ...prev,
          ];
        }
        return updatedDays.sort((a, b) => b.date.localeCompare(a.date));
      });
      setCurrentStreak(streak);
      setCalendarData((prev) =>
        prev.map((day) =>
          day.date === date ? { ...day, has_entry: true, is_empty: false } : day
        )
      );
      navigate('/dashboard/diary', { replace: true }); // Limpiar estado
    }
  }, [location.state, navigate]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const data = await getDiaryEntries();
      setDayEntries(data.entries);
      setCalendarData(data.calendar);
      setCurrentStreak(data.current_streak);
    } catch (error) {
      toast.error('Error al cargar tu diario. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-cyan-50 p-4 md:p-6 lg:p-8 text-gray-800">
      <div className="max-w-4xl mx-auto">
        <DiaryHeader onWriteToday={() => navigate('/dashboard/diary/emotions')} />
        <DiaryCalendar calendarData={calendarData} currentStreak={currentStreak} />
        {loading ? (
          <div className="text-center py-10">
            <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto" />
          </div>
        ) : dayEntries.length === 0 ? (
          <div className="text-center py-16 bg-white/70 rounded-xl border border-dashed border-gray-300">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 italic text-lg">
              Tu diario está esperando tu primera historia.
            </p>
            <p className="text-gray-500 mt-2">
              Haz clic en "Nueva" para comenzar.
            </p>
          </div>
        ) : (
          <DiaryEntries
            dayEntries={dayEntries}
            setDayEntries={setDayEntries}
            setCurrentStreak={setCurrentStreak}
            calendarData={calendarData}
            setCalendarData={setCalendarData}
          />
        )}
      </div>
    </div>
  );
};

export default DiaryPage;