// src/components/diary/DiaryChat.tsx (asumiendo que este es el path, ajusta si es necesario)
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Importa el icono Bot
import { Loader2, MessageSquare, SendHorizontal, PlusCircle, Bot } from 'lucide-react';
import { talkAboutEntry } from '@/services/api';
import toast from 'react-hot-toast';
import { DiaryEntry, DayEntries, ChatMessage } from '../types'; // Ajusta path si es necesario

interface DiaryChatProps {
  entry: DiaryEntry;
  setDayEntries: React.Dispatch<React.SetStateAction<DayEntries[]>>;
}

const DiaryChat: React.FC<DiaryChatProps> = ({ entry, setDayEntries }) => {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(entry.conversations || []);
  const [userMessage, setUserMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleTalkAboutDay = async () => {
    if (chatLoading || entry.is_empty) return;
    if (chatMessages.length === 0) {
      setChatLoading(true);
      try {
        const response = await talkAboutEntry(entry.id);
        const firstMessage = { role: 'assistant', content: response.message } as ChatMessage;
        setChatMessages([firstMessage]);
        updateEntryConversations([firstMessage]);
      } catch (error: any) {
        toast.error(error.response?.data?.error || 'No se pudo iniciar la conversación');
      } finally {
        setChatLoading(false);
        setTimeout(() => {
          inputRef.current?.focus();
        }, 300);
      }
    }
  };

  const handleSendMessage = async () => {
    if (!userMessage.trim() || chatLoading) return;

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
      updateEntryConversations(finalMessages);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'No se pudo enviar el mensaje');
      setChatMessages(currentMessages.slice(0, -1));
    } finally {
      setChatLoading(false);
    }
  };

  const updateEntryConversations = (conversations: ChatMessage[]) => {
    setDayEntries((prev) =>
      prev.map((day) => ({
        ...day,
        entries: day.entries.map((e) =>
          e.id === entry.id ? { ...e, conversations } : e
        ),
      }))
    );
  };

  return (
    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
      {/* Assistant header - visible only on PC */}
      <div className="hidden md:flex justify-between items-center mb-4">
        <h4 className="text-md font-medium text-sky-700">Asistente de reflexión</h4>
        {chatMessages.length === 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleTalkAboutDay}
            disabled={chatLoading}
            className="flex items-center gap-2 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-md text-sm hover:bg-sky-100 transition-colors disabled:opacity-60"
            title="Iniciar conversación con el asistente"
          >
            {chatLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <PlusCircle className="w-4 h-4" />
            )}
            Iniciar conversación
          </motion.button>
        )}
      </div>

      {/* Chat messages container */}
      <AnimatePresence>
        {(chatMessages.length > 0 || chatLoading) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4"
          >
            <div
              ref={chatScrollRef}
              // Ajustado fondo y borde para dark mode
              className="space-y-3 max-h-72 overflow-y-auto pr-2 mb-4 bg-gray-50/70 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-100 dark:border-gray-700 shadow-inner"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#CBD5E1 transparent' }} // Podría ajustarse para dark mode si se quiere
            >
              {chatMessages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    // Ajustado colores para dark mode y layout para el indicador
                    className={`p-3 rounded-lg max-w-xs md:max-w-md text-sm ${
                      msg.role === 'user'
                        ? 'bg-sky-100 text-gray-800 rounded-br-none dark:bg-sky-800 dark:text-gray-100' // User message colors
                        : 'bg-white text-gray-700 rounded-bl-none border border-gray-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 shadow-sm flex flex-col' // Assistant message colors + flex-col
                    }`}
                  >
                    {/* Contenido del mensaje */}
                    <span className="whitespace-pre-wrap">{msg.content}</span>

                    {/* --- Inicio: Indicador IA --- */}
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-2 pt-1.5 border-t border-gray-100 dark:border-gray-600/50 opacity-80">
                        <Bot className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Generado por SENTI</span>
                      </div>
                    )}
                    {/* --- Fin: Indicador IA --- */}

                  </div>
                </motion.div>
              ))}

              {/* Loading animation */}
              {chatLoading && chatMessages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  {/* Ajustado colores para dark mode */}
                  <div className="p-3 rounded-lg bg-white border border-gray-200 dark:bg-gray-700 dark:border-gray-600 rounded-bl-none inline-flex items-center space-x-2 shadow-sm">
                    <span className="w-2 h-2 bg-sky-400 rounded-full animate-pulse"></span>
                    <span className="w-2 h-2 bg-sky-400 rounded-full animate-pulse delay-150"></span>
                    <span className="w-2 h-2 bg-sky-400 rounded-full animate-pulse delay-300"></span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input area */}
            <div className="flex gap-2 items-center">
              <input
                ref={inputRef}
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !chatLoading && handleSendMessage()}
                placeholder="Escribe tu mensaje..."
                disabled={chatLoading}
                // Ajustado colores para dark mode
                className="flex-grow p-2.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-1 focus:ring-sky-400 focus:border-sky-400 disabled:opacity-50 shadow-sm"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendMessage}
                disabled={chatLoading || !userMessage.trim()}
                // Ajustado colores para dark mode
                className="p-2.5 bg-sky-600 hover:bg-sky-700 dark:bg-sky-700 dark:hover:bg-sky-600 text-white rounded-lg disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
                aria-label="Enviar mensaje"
              >
                {chatLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <SendHorizontal className="w-5 h-5" />
                )}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state - show only the button to start conversation on responsive */}
      {chatMessages.length === 0 && !chatLoading && (
        <div className="text-center py-8 px-4 bg-gradient-to-br from-sky-50 to-sky-100 rounded-lg border border-sky-200 shadow-md mt-2 flex flex-col items-center md:hidden">
          <button
            onClick={handleTalkAboutDay}
            className="inline-flex items-center gap-2 px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-full text-sm font-medium shadow-md transition-all"
          >
            <PlusCircle className="w-5 h-5" />
            Iniciar conversación
          </button>
        </div>
      )}
    </div>
  );
};

export default DiaryChat;