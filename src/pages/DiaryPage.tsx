import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookText, Loader2, Plus, Download, MessageSquare, Edit3, CalendarDays, Star, X, SendHorizontal, ChevronDown, ChevronUp, FileText,
  Mic, MicOff 
} from 'lucide-react';
import { getDiaryEntries, createDiaryEntry, talkAboutEntry, exportDayPDF, transcribeAudio } from '../services/api';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface DiaryEntry {
  id: string | number;
  title?: string;
  content: string;
  day_name: string;
  is_empty?: boolean;
  emotion?: string;
  conversations?: ChatMessage[];
}

interface DayEntries {
  date: string;
  dominant_emotion: string | null;
  entries: DiaryEntry[];
}

interface CalendarDay {
  date: string;
  has_entry: boolean;
  is_empty?: boolean;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const emotionOptions = [
  { value: 'alegre', label: 'Día alegre' },
  { value: 'triste', label: 'Día triste' },
  { value: 'productivo', label: 'Día productivo' },
  { value: 'estresante', label: 'Día estresante' },
  { value: 'gratitud', label: 'Día de gratitud' },
  { value: 'caotico', label: 'Día caótico' },
  { value: 'relajante', label: 'Día relajante' },
  { value: 'emocionante', label: 'Día emocionante' },
  { value: 'reflexion', label: 'Día de reflexión' },
  { value: 'vacio', label: 'Día vacío' },
];

const DiaryPage: React.FC = () => {
  const [dayEntries, setDayEntries] = useState<DayEntries[]>([]);
  const [calendarData, setCalendarData] = useState<CalendarDay[]>([]);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [isSavingEntry, setIsSavingEntry] = useState(false);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');
  const [entryEmotion, setEntryEmotion] = useState<string>('');
    // --- Nuevos Estados para Grabación/Transcripción ---
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [expandedEntryId, setExpandedEntryId] = useState<string | number | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userMessage, setUserMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const dayRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (chatScrollRef.current && expandedEntryId) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, expandedEntryId]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (expandedDay === today && dayRefs.current[today]) {
      setTimeout(() => {
        dayRefs.current[today]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    }
  }, [expandedDay]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const data = await getDiaryEntries();
      setDayEntries(data.entries);
      setCalendarData(data.calendar);
      setCurrentStreak(data.current_streak);
      const today = new Date().toISOString().split('T')[0];
      setExpandedDay(today);
    } catch (error) {
      toast.error('Error al cargar tu diario. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDayExpand = (date: string) => {
    setExpandedDay(expandedDay === date ? null : date);
    setExpandedEntryId(null);
    setChatMessages([]);
    setUserMessage('');
  };

  const handleToggleEntryExpand = (entryId: string | number) => {
    if (expandedEntryId === entryId) {
      setExpandedEntryId(null);
      setChatMessages([]);
      setUserMessage('');
    } else {
      setExpandedEntryId(entryId);
      const day = dayEntries.find(d => d.entries.some(e => e.id === entryId));
      const entry = day?.entries.find(e => e.id === entryId);
      setChatMessages(entry?.conversations || []);
      setUserMessage('');
    }
  };

  const handleOpenEntryForm = () => {
    setEntryTitle('');
    setEntryContent('');
    setEntryEmotion('');
    setShowEntryForm(true);
  };

  const handleSaveEntry = async () => {
    if (!entryContent.trim()) {
      toast.error('El contenido no puede estar vacío.');
      return;
    }
    if (!entryEmotion) {
      toast.error('Por favor selecciona una emoción.');
      return;
    }
    setIsSavingEntry(true);
    try {
      const response = await createDiaryEntry(entryTitle, entryContent, entryEmotion);
      setDayEntries((prev) => {
        const dateStr = response.date;
        const existingDay = prev.find(d => d.date === dateStr);
        const newEntry: DiaryEntry = {
          id: response.id,
          title: response.title,
          content: response.content,
          day_name: response.day_name,
          is_empty: response.is_empty,
          emotion: response.emotion,
          conversations: [],
        };
        let updatedDays;
        if (existingDay) {
          const updatedEntries = [...existingDay.entries, newEntry].sort((a, b) => Number(b.id) - Number(a.id));
          const emotions = updatedEntries.map(e => e.emotion).filter(e => e);
          const dominant_emotion = emotions.length > 0 ? emotions.sort((a, b) => emotions.filter(v => v === a).length - emotions.filter(v => v === b).length).pop() : null;
          updatedDays = prev.map(d =>
            d.date === dateStr ? { ...d, entries: updatedEntries, dominant_emotion } : d
          );
        } else {
          updatedDays = [{ date: dateStr, dominant_emotion: response.emotion, entries: [newEntry] }, ...prev];
        }
        return updatedDays.sort((a, b) => b.date.localeCompare(a.date));
      });
      setCurrentStreak(response.current_streak);
      setShowEntryForm(false);
      toast.success(response.message);
      setCalendarData(prev =>
        prev.map(day =>
          day.date === response.date ? { ...day, has_entry: true, is_empty: false } : day
        )
      );
      const today = new Date().toISOString().split('T')[0];
      if (response.date === today) {
        setExpandedDay(today);
        setTimeout(() => handleToggleEntryExpand(response.id), 100);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al guardar la entrada');
    } finally {
      setIsSavingEntry(false);
    }
  };

  const handleExportEntryPDF = (entry: DiaryEntry, date: string) => {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;
    let y = margin;

    doc.setFont('helvetica', 'normal');

    if (entry.title) {
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(entry.title, margin, y);
      y += 10;
    }

    doc.setFontSize(11);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100);
    doc.text(`Fecha: ${new Date(date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, margin, y);
    y += 5;
    doc.text(`Emoción: ${emotionOptions.find(opt => opt.value === entry.emotion)?.label || 'Sin emoción'}`, margin, y);
    y += 10;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0);
    const contentLines = doc.splitTextToSize(entry.content, pageWidth - margin * 2);
    if (y + (contentLines.length * 6) > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(contentLines, margin, y);
    y += contentLines.length * 6 + 10;

    if (entry.conversations && entry.conversations.length > 0) {
      if (y + 10 > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Conversación con la IA:', margin, y);
      y += 8;

      doc.setFontSize(11);
      entry.conversations.forEach((conv) => {
        const prefix = conv.role === 'user' ? 'Tú: ' : 'Asistente: ';
        const message = `${prefix}${conv.content}`;
        const messageLines = doc.splitTextToSize(message, pageWidth - margin * 2 - (conv.role === 'user' ? 10 : 0));

        if (y + (messageLines.length * 5) > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }

        doc.setFont('helvetica', conv.role === 'user' ? 'italic' : 'normal');
        doc.setTextColor(conv.role === 'user' ? 80 : 0);
        doc.text(messageLines, conv.role === 'user' ? margin + 5 : margin, y);
        y += messageLines.length * 5 + 4;
      });
    }

    doc.save(`diario-entrada-${entry.id}-${date}.pdf`);
    toast.success('Entrada exportada a PDF');
  };

  const handleExportDayPDF = async (date: string) => {
    try {
      await exportDayPDF(date);
      toast.success('Día exportado a PDF');
    } catch (error) {
      toast.error('Error al exportar el día a PDF');
    }
  };

  const handleTalkAboutDay = async (entry: DiaryEntry) => {
    if (!entry || chatLoading || entry.is_empty) return;

    if (expandedEntryId !== entry.id) {
      handleToggleEntryExpand(entry.id);
    }

    if (!chatMessages || chatMessages.length === 0) {
      setChatLoading(true);
      try {
        const response = await talkAboutEntry(entry.id);
        const firstMessage = { role: 'assistant', content: response.message } as ChatMessage;
        setChatMessages([firstMessage]);
        updateEntryConversations(entry.id, [firstMessage]);
      } catch (error: any) {
        toast.error(error.response?.data?.error || 'No se pudo iniciar la conversación');
      } finally {
        setChatLoading(false);
      }
    }
  };

  const handleSendMessage = async (entry: DiaryEntry) => {
    if (!userMessage.trim() || !entry || chatLoading) return;

    const newUserMessage: ChatMessage = { role: 'user', content: userMessage };
    const currentMessages = [...chatMessages, newUserMessage];
    setChatMessages(currentMessages);
    setUserMessage('');
    setChatLoading(true);

    try {
      const response = await talkAboutEntry(entry.id, userMessage);
      const newAssistantMessage: ChatMessage = { role: 'assistant', content: response.message };
      const finalMessages = [...currentMessages, newAssistantMessage];
      setChatMessages(finalMessages);
      updateEntryConversations(entry.id, finalMessages);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'No se pudo enviar el mensaje');
      setChatMessages(currentMessages.slice(0, -1));
    } finally {
      setChatLoading(false);
    }
  };

  const updateEntryConversations = (entryId: string | number, conversations: ChatMessage[]) => {
    setDayEntries(prev =>
      prev.map(day => ({
        ...day,
        entries: day.entries.map(entry =>
          entry.id === entryId ? { ...entry, conversations } : entry
        ),
      }))
    );
  };

  const renderCalendar = () => {
    const today = new Date().toDateString();
    return (
      <div className="grid grid-cols-7 gap-1.5 md:gap-2">
        {calendarData.map((day) => {
          const dayDate = new Date(day.date);
          const isToday = dayDate.toDateString() === today;
          const isPast = dayDate < new Date() && !isToday;

          let bgColor = 'bg-gray-100';
          let textColor = 'text-gray-400';
          let borderColor = 'border-transparent';
          let tooltip = `${dayDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}`;

          if (day.has_entry) {
            bgColor = 'bg-gradient-to-br from-teal-400 to-cyan-500';
            textColor = 'text-white font-medium';
            tooltip += ' - Entrada escrita';
          } else if (isPast) {
            bgColor = 'bg-gray-200';
            textColor = 'text-gray-500';
            tooltip += ' - Sin entrada';
          } else if (!isToday) {
            tooltip += ' - Próximo día';
          }

          if (isToday) {
            borderColor = 'border-teal-500';
            tooltip = `Hoy (${dayDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })})` + (day.has_entry ? ' - Entrada escrita' : ' - Pendiente');
            bgColor = day.has_entry ? bgColor : 'bg-teal-50';
            textColor = day.has_entry ? textColor : 'text-teal-700 font-semibold';
          }

          return (
            <motion.div
              key={day.date}
              title={tooltip}
              className={`h-9 w-9 md:h-10 md:w-10 flex items-center justify-center rounded-lg text-xs md:text-sm border-2 ${bgColor} ${textColor} ${borderColor} transition-colors duration-200`}
              whileHover={{ scale: 1.1, transition: { duration: 0.1 } }}
            >
              {dayDate.getDate()}
            </motion.div>
          );
        })}
      </div>
    );
  };

  const renderDiaryEntryCard = (entry: DiaryEntry, date: string) => {
    const isExpanded = expandedEntryId === entry.id;

    return (
      <motion.div
        key={entry.id}
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="bg-white/90 backdrop-blur-md rounded-xl shadow-md border border-gray-200/80 overflow-hidden mb-4"
      >
        <div
          className="p-4 md:p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50/70 transition-colors"
          onClick={() => handleToggleEntryExpand(entry.id)}
        >
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              {entry.title || `Entrada sin título`}
            </h3>
            <p className="text-sm text-gray-600">
              Emoción: {emotionOptions.find(opt => opt.value === entry.emotion)?.label || 'Sin emoción'}
            </p>
            {entry.is_empty && <p className="text-xs text-red-500 italic mt-1">Entrada marcada como vacía</p>}
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); handleExportEntryPDF(entry, date); }}
              className="p-2 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
              title="Exportar entrada a PDF"
            >
              <Download className="w-5 h-5" />
            </motion.button>
            <motion.div animate={{ rotate: isExpanded ? 180 : 0 }}>
              <ChevronDown className="w-6 h-6 text-gray-500" />
            </motion.div>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="p-4 md:p-6 border-t border-gray-200/80">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap mb-6">
                  {entry.content || <span className="italic text-gray-500">Esta entrada está vacía.</span>}
                </p>

                {!entry.is_empty && (
                  <div className="mt-4 pt-4 border-t border-gray-200/60">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-md font-semibold text-teal-700">Conversación con IA</h4>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleTalkAboutDay(entry)}
                        disabled={chatLoading}
                        className="flex items-center gap-2 px-3 py-1.5 bg-teal-50 text-teal-700 rounded-md text-sm hover:bg-teal-100 transition-colors disabled:opacity-60"
                        title={chatMessages.length > 0 ? "Continuar conversación" : "Hablar sobre este día"}
                      >
                        {chatLoading && chatMessages.length === 0 ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                        {chatMessages.length > 0 ? 'Continuar' : 'Iniciar Chat'}
                      </motion.button>
                    </div>

                    {(chatMessages.length > 0 || chatLoading) && (
                      <div className="space-y-3 max-h-72 overflow-y-auto pr-2 custom-scrollbar mb-4 bg-gray-50 p-3 rounded-lg">
                        <div ref={chatScrollRef}>
                          {chatMessages.map((msg, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3 }}
                              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-2`}
                            >
                              <div
                                className={`p-2.5 rounded-lg max-w-xs md:max-w-md text-sm shadow-sm ${
                                  msg.role === 'user'
                                    ? 'bg-teal-100 text-teal-900 rounded-br-none'
                                    : 'bg-white text-gray-800 rounded-bl-none border border-gray-200'
                                }`}
                              >
                                {msg.content}
                              </div>
                            </motion.div>
                          ))}
                          {chatLoading && chatMessages.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="flex justify-start"
                            >
                              <div className="p-3 rounded-lg bg-white border border-gray-200 rounded-bl-none inline-flex items-center space-x-1.5 shadow-sm">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></div>
                              </div>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    )}

                    {(chatMessages.length > 0 || chatLoading) && (
                      <div className="flex gap-2 items-center mt-2">
                        <input
                          value={userMessage}
                          onChange={(e) => setUserMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && !chatLoading && handleSendMessage(entry)}
                          placeholder="Escribe tu mensaje..."
                          disabled={chatLoading}
                          className="flex-grow p-2.5 rounded-lg border border-gray-300 bg-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500 disabled:opacity-50"
                        />
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleSendMessage(entry)}
                          disabled={chatLoading || !userMessage.trim()}
                          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                          aria-label="Enviar mensaje"
                        >
                          {chatLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendHorizontal className="w-5 h-5" />}
                        </motion.button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-cyan-50 p-4 md:p-6 lg:p-8 font-sans text-gray-800">
      <div className="max-w-4xl mx-auto">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-between mb-6 md:mb-10"
        >
          <div className="flex items-center gap-3 mb-4 sm:mb-0">
            <BookText className="w-8 h-8 text-teal-600" />
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
              Mi Diario Personal
            </h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0px 4px 12px rgba(13, 148, 136, 0.3)" }}
            whileTap={{ scale: 0.95 }}
            onClick={handleOpenEntryForm}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg flex items-center gap-2 shadow-md transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">Escribir Hoy</span>
          </motion.button>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-8 md:mb-12 bg-white/80 backdrop-blur-md rounded-xl shadow-lg p-5 md:p-6 border border-gray-200/60"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
            <div className='mb-4 sm:mb-0'>
              <div className="flex items-center gap-2 mb-1">
                <Star className="w-5 h-5 text-yellow-500" />
                <h2 className="text-lg font-semibold text-gray-800">Tu Racha Actual</h2>
              </div>
              <p className="text-xl font-bold text-teal-600">
                {currentStreak} {currentStreak === 1 ? 'día' : 'días'} consecutivos
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CalendarDays className="w-5 h-5" />
              <span>Últimos 7 días</span>
            </div>
          </div>
          {renderCalendar()}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Mis Días</h2>
          {loading && (
            <div className="text-center py-10">
              <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto" />
            </div>
          )}
          {!loading && dayEntries.length === 0 ? (
            <div className="text-center py-16 bg-white/70 rounded-xl border border-dashed border-gray-300">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 italic text-lg">
                Tu diario está esperando tu primera historia.
              </p>
              <p className="text-gray-500 mt-2">
                Haz clic en "Escribir Hoy" para comenzar.
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {dayEntries.map(day => (
                <motion.div
                  key={day.date}
                  ref={el => (dayRefs.current[day.date] = el)}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.4 }}
                  className="mb-6"
                >
                  <div
                    className="bg-white/80 backdrop-blur-md rounded-xl shadow-md border border-gray-200/80 p-4 md:p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50/70 transition-colors"
                    onClick={() => handleToggleDayExpand(day.date)}
                  >
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {new Date(day.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Emoción dominante: {emotionOptions.find(opt => opt.value === day.dominant_emotion)?.label || 'Sin emoción'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => { e.stopPropagation(); handleExportDayPDF(day.date); }}
                        className="p-2 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
                        title="Exportar día a PDF"
                      >
                        <Download className="w-5 h-5" />
                      </motion.button>
                      <motion.div animate={{ rotate: expandedDay === day.date ? 180 : 0 }}>
                        <ChevronDown className="w-6 h-6 text-gray-500" />
                      </motion.div>
                    </div>
                  </div>
                  <AnimatePresence>
                    {expandedDay === day.date && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden mt-2"
                      >
                        <div className="p-4 md:p-6 bg-white/90 rounded-xl border border-gray-200/80">
                          {day.entries.length === 0 ? (
                            <p className="text-gray-600 italic">No hay entradas para este día.</p>
                          ) : (
                            day.entries.map(entry => renderDiaryEntryCard(entry, day.date))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </motion.div>

        <AnimatePresence>
          {showEntryForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
              onClick={() => setShowEntryForm(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="bg-white p-6 md:p-8 rounded-xl shadow-2xl max-w-lg w-full border border-gray-200"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-5">
                  <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                    Nueva Entrada - Hoy
                  </h3>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowEntryForm(false)}
                    className="p-1 rounded-full text-gray-500 hover:bg-gray-200"
                    aria-label="Cerrar modal"
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>

                <input
                  value={entryTitle}
                  onChange={(e) => setEntryTitle(e.target.value)}
                  placeholder="Título (opcional)"
                  className="w-full p-3 mb-4 rounded-lg border border-gray-300 bg-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500 placeholder-gray-500"
                />
                <select
                  value={entryEmotion}
                  onChange={(e) => setEntryEmotion(e.target.value)}
                  className="w-full p-3 mb-4 rounded-lg border border-gray-300 bg-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
                >
                  <option value="">¿Cómo fue esta parte de tu día?</option>
                  {emotionOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <textarea
                  value={entryContent}
                  onChange={(e) => setEntryContent(e.target.value)}
                  placeholder="¿Qué pasó hoy? Escribe tus pensamientos, sentimientos, o eventos del día..."
                  className="w-full p-3 rounded-lg border border-gray-300 bg-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500 resize-none placeholder-gray-500 custom-scrollbar"
                  rows={10}
                />
                <div className="mt-6 flex justify-end gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowEntryForm(false)}
                    className="px-5 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSaveEntry}
                    disabled={isSavingEntry || !entryContent.trim() || !entryEmotion}
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {isSavingEntry ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" /> Guardando...
                      </>
                    ) : (
                      "Guardar Entrada"
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.5);
          border-radius: 10px;
          border: 2px solid transparent;
          background-clip: content-box;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: rgba(107, 114, 128, 0.7);
        }
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(156, 163, 175, 0.5) transparent;
        }
      `}</style>
    </div>
  );
};

export default DiaryPage;