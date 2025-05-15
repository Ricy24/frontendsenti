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
    <div className="flex flex-col h-[calc(100vh-8rem)] border-t border-gray-200 dark:border-gray-700 -mx-4 sm:mx-0">
      {/* Header */}
      <div className="flex-shrink-0 flex justify-between items-center px-4 py-2 md:p-3 bg-white dark:bg-gray-800">
        <h4 className="text-sm md:text-md font-medium text-sky-700 dark:text-sky-400 flex items-center gap-2">
          <Bot className="w-4 h-4" />
          Asistente de reflexión
        </h4>
        {chatMessages.length === 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleTalkAboutDay}
            disabled={chatLoading}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-md text-sm hover:bg-sky-100 transition-colors disabled:opacity-60"
            title="Iniciar conversación con el asistente"
          >
            {chatLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
            Iniciar conversación
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {(chatMessages.length > 0 || chatLoading) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col min-h-0"
          >
            {/* Messages container */}
            <div
              ref={chatScrollRef}
              className="flex-1 overflow-y-auto px-3 py-2 space-y-2 bg-gradient-to-b from-gray-50/80 to-white/80 dark:from-gray-800/50 dark:to-gray-800/30"
            >
              {chatMessages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} w-full`}
                >
                  <div
                    className={`p-3 rounded-lg text-sm md:text-base break-words w-fit ${
                      msg.role === 'user'
                        ? 'bg-sky-100 text-gray-800 rounded-br-none dark:bg-sky-800/90 dark:text-gray-100 ml-4 md:ml-8'
                        : 'bg-white text-gray-700 rounded-bl-none border border-gray-200/80 dark:bg-gray-700/90 dark:border-gray-600/50 dark:text-gray-200 shadow-sm flex flex-col mr-4 md:mr-8'
                    } max-w-[85%] md:max-w-[75%]`}
                  >
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-1.5 text-[10px] md:text-xs text-gray-500 dark:text-gray-400 mt-2 pt-1.5 border-t border-gray-100 dark:border-gray-600/30">
                        <Bot className="w-3 h-3 md:w-3.5 md:h-3.5" />
                        <span>SENTI</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {chatLoading && chatMessages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="p-2.5 rounded-lg bg-white/80 dark:bg-gray-700/80 border border-gray-200/50 dark:border-gray-600/50 rounded-bl-none inline-flex items-center space-x-1.5">
                    <span className="w-2 h-2 bg-sky-400 dark:bg-sky-500 rounded-full animate-pulse"></span>
                    <span className="w-2 h-2 bg-sky-400 dark:bg-sky-500 rounded-full animate-pulse delay-150"></span>
                    <span className="w-2 h-2 bg-sky-400 dark:bg-sky-500 rounded-full animate-pulse delay-300"></span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input area - fixed at bottom */}
            <div className="flex-shrink-0 sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
              <div className="p-3">
                <div className="flex gap-3 items-center w-full max-w-4xl mx-auto relative">
                  <div className="flex-1 min-w-0 relative">
                    <input
                      ref={inputRef}
                      value={userMessage}
                      onChange={(e) => setUserMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && !chatLoading && handleSendMessage()}
                      placeholder="Escribe tu mensaje..."
                      disabled={chatLoading}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-sky-400/50 focus:border-sky-400 disabled:opacity-50 shadow-sm text-base placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSendMessage}
                    disabled={chatLoading || !userMessage.trim()}
                    className="flex-none w-12 h-12 text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                    aria-label="Enviar mensaje"
                  >
                    {chatLoading ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <SendHorizontal className="w-6 h-6" />
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {chatMessages.length === 0 && !chatLoading && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-lg text-center py-6 px-4 bg-gradient-to-br from-sky-50/80 to-white dark:from-sky-900/20 dark:to-gray-800/30 rounded-xl border border-sky-200/50 dark:border-sky-700/50 shadow-sm flex flex-col items-center">
            <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 mb-4">¿Quieres reflexionar sobre tu día?</p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleTalkAboutDay}
              className="inline-flex items-center gap-2 px-5 py-3 bg-sky-600 hover:bg-sky-700 dark:bg-sky-700 dark:hover:bg-sky-600 text-white rounded-xl text-base font-medium shadow-sm transition-all"
            >
              <MessageSquare className="w-5 h-5" />
              Iniciar conversación
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiaryChat;