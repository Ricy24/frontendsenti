import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Trash2, ArrowLeft, MessageCircle, Paperclip, EmojiHappy, Clock, Check, CheckCheck, User, Users, Menu, X, Search, Image, File, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { fetchMessages, sendMessage, deleteMessage, Message, fetchTherapyDetails } from '../services/api';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useUser } from '../context/UserContext';
import { Therapy } from '../types';
import { ParticipantCard } from '../components/ParticipantCard';

const ChatPage: React.FC = () => {
  const { therapyId } = useParams<{ therapyId: string }>();
  const navigate = useNavigate();
  const { userData } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(true);
  const [chatError, setChatError] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const [activeTherapy, setActiveTherapy] = useState<Therapy | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showEmojis, setShowEmojis] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filteredMessages, setFilteredMessages] = useState<Message[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [activeParticipant, setActiveParticipant] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageContainerRef = useRef<HTMLDivElement>(null);

  const emojis = ['😊', '😂', '❤️', '👍', '🙏', '😍', '🤔', '😢', '😎', '🎉', '🔥', '👏', '💪', '🤗', '🙌'];

  const scrollToBottom = useCallback(() => {
    if (isSearching) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isSearching]);

  const handleSearch = useCallback(() => {
    if (!searchTerm.trim()) {
      setFilteredMessages(messages);
      setIsSearching(false);
      return;
    }
    
    setIsSearching(true);
    const filtered = messages.filter(msg => 
      msg.contenido.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (msg.nombre_usuario && msg.nombre_usuario.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredMessages(filtered);
  }, [searchTerm, messages]);

  useEffect(() => {
    handleSearch();
  }, [searchTerm, messages, handleSearch]);

  useEffect(() => {
    const fetchInitialData = async () => {
      setChatLoading(true);
      setChatError(null);

      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('Sesión expirada. Por favor, inicia sesión.');
        }

        if (!therapyId) {
          throw new Error('ID de terapia no proporcionado');
        }

        const userResponse = await api.get('/api/users/');
        setUserEmail(userResponse.data.email);

        const therapy = await fetchTherapyDetails(Number(therapyId));
        if (!therapy) {
          throw new Error('No se encontró la terapia o no tienes acceso');
        }

        if (!therapy.chat_habilitado) {
          throw new Error('El chat no está habilitado para esta terapia');
        }

        setActiveTherapy(therapy);

        const fetchedMessages = await fetchMessages(Number(therapyId));
        setMessages(fetchedMessages);
        setFilteredMessages(fetchedMessages);
      } catch (error: any) {
        console.error('Error cargando datos del chat:', error);
        setChatError(error.message || 'Error al cargar el chat');
      } finally {
        setChatLoading(false);
      }
    };

    fetchInitialData();
  }, [therapyId, navigate]);

  useEffect(() => {
    if (!isSearching) {
      scrollToBottom();
    }
  }, [messages, isSearching, scrollToBottom]);

  // Polling for new messages every 15 seconds
  useEffect(() => {
    if (!therapyId) return;

    const intervalId = setInterval(async () => {
      try {
        const fetchedMessages = await fetchMessages(Number(therapyId));
        if (fetchedMessages.length > messages.length) {
          setMessages(fetchedMessages);
        }
      } catch (error) {
        console.error('Error polling messages:', error);
      }
    }, 15000);

    return () => clearInterval(intervalId);
  }, [therapyId, messages.length]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !therapyId) return;

    try {
      setShowEmojis(false);
      const sentMessage = await sendMessage(Number(therapyId), newMessage.trim());
      setMessages((prev) => [...prev, sentMessage]);
      setNewMessage('');
      scrollToBottom();
    } catch (error: any) {
      toast.error(error.message || 'Error al enviar el mensaje');
    }
  };

  const handleDeleteMessage = async (messageId: number) => {
    if (!therapyId) return;

    try {
      await deleteMessage(Number(therapyId), messageId);
      setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
      toast.success('Mensaje eliminado', {
        icon: '🗑️',
        style: {
          borderRadius: '10px',
          background: '#333',
          color: '#fff',
        },
      });
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar el mensaje');
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojis(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const focusSearchInput = () => {
    const searchInputElement = document.getElementById('search-input');
    if (searchInputElement) {
      searchInputElement.focus();
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setIsSearching(false);
  };

  const filterByParticipant = (participantId: number | null) => {
    setActiveParticipant(participantId);
    if (participantId === null) {
      setFilteredMessages(messages);
    } else {
      const filtered = messages.filter(msg => {
        const memberId = activeTherapy?.miembros.find(m => m.email === msg.usuario)?.id;
        return memberId === participantId;
      });
      setFilteredMessages(filtered);
    }
  };

  const formatMessageDate = (timestamp: string) => {
    const messageDate = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (messageDate.toDateString() === today.toDateString()) {
      return `Hoy, ${messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return `Ayer, ${messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return messageDate.toLocaleDateString('es-ES', { 
        day: '2-digit', 
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const groupMessagesByDate = (msgs: Message[]) => {
    const groups: {date: string, messages: Message[]}[] = [];
    
    msgs.forEach(message => {
      const messageDate = new Date(message.timestamp).toLocaleDateString();
      const existingGroup = groups.find(group => group.date === messageDate);
      
      if (existingGroup) {
        existingGroup.messages.push(message);
      } else {
        groups.push({
          date: messageDate,
          messages: [message]
        });
      }
    });
    
    return groups;
  };

  if (chatLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-50">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-purple-700 font-medium">Cargando conversación...</p>
        </div>
      </div>
    );
  }

  if (chatError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 py-12 px-4 sm:px-6"
      >
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xl">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
              <X className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Error al cargar el chat</h2>
            <p className="text-red-500 mt-2">{chatError}</p>
          </div>
          
          <Link
            to="/dashboard/therapy"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-full hover:from-purple-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl mx-auto block w-fit"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver a Terapias
          </Link>
        </div>
      </motion.div>
    );
  }

  if (!activeTherapy) {
    return null;
  }

  const messageGroups = groupMessagesByDate(filteredMessages);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 py-4 sm:py-6 px-2 sm:px-4"
    >
      <div className="max-w-6xl mx-auto h-[calc(100vh-3rem)] flex flex-col bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleSidebar}
              className="p-2 rounded-full hover:bg-gray-100 lg:hidden transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            
            <div>
              <h2 className="text-lg font-bold text-gray-800 flex items-center">
                {activeTherapy.tipo === 'pareja' ? (
                  <>
                    <Users className="w-5 h-5 mr-2 text-purple-500" />
                    Terapia de Pareja
                  </>
                ) : activeTherapy.tipo === 'familiar' ? (
                  <>
                    <Users className="w-5 h-5 mr-2 text-indigo-500" />
                    Familia: {activeTherapy.nombre_familia || 'Familia'}
                  </>
                ) : (
                  <>
                    <User className="w-5 h-5 mr-2 text-blue-500" />
                    Terapia Individual
                  </>
                )}
              </h2>
              
              <div className="flex items-center text-xs text-gray-500">
                {activeTherapy.miembros && (
                  <span>{activeTherapy.miembros.length} participantes</span>
                )}
                {activeTherapy.miembros && activeTherapy.miembros.some(m => m.online) && (
                  <span className="ml-2 flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                    Online
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative">
              <button 
                onClick={focusSearchInput}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <Search className="w-5 h-5 text-gray-600" />
              </button>
              
              <AnimatePresence>
                {isSearching && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: '300px' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="absolute right-0 top-0 bg-white shadow-lg rounded-full overflow-hidden z-20"
                  >
                    <div className="flex items-center p-1">
                      <input
                        id="search-input"
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Buscar en la conversación..."
                        className="flex-1 py-2 px-4 focus:outline-none text-sm"
                        autoFocus
                      />
                      <button 
                        onClick={clearSearch}
                        className="p-2 rounded-full hover:bg-gray-100"
                      >
                        <X className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <Link
              to="/dashboard/therapy"
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              title="Volver a Terapias"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
          </div>
        </div>
        
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="hidden lg:block w-72 border-r border-gray-100 bg-white p-4 overflow-auto"
              >
                <div className="mb-6">
                  <h3 className="text-md font-semibold text-gray-700 mb-4">Participantes</h3>
                  <div className="space-y-3">
                    <div 
                      className={`p-3 rounded-xl cursor-pointer transition-colors ${
                        activeParticipant === null ? 'bg-purple-50 border border-purple-200' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => filterByParticipant(null)}
                    >
                      <div className="flex items-center">
                        <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                          <Users className="w-4 h-4 text-white" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-800">Todos los mensajes</p>
                          <p className="text-xs text-gray-500">{messages.length} mensajes</p>
                        </div>
                      </div>
                    </div>
                    
                    {activeTherapy.miembros.map((miembro) => (
                      <div 
                        key={miembro.id}
                        className={`p-3 rounded-xl cursor-pointer transition-colors ${
                          activeParticipant === miembro.id ? 'bg-purple-50 border border-purple-200' : 'hover:bg-gray-50'
                        }`}
                        onClick={() => filterByParticipant(miembro.id)}
                      >
                        <ParticipantCard
                          nombre={miembro.nombre}
                          moods={[]}
                          participantUserId={miembro.id}
                          userId={userData?.uid}
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-md font-semibold text-gray-700 mb-4">Información de la terapia</h3>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Tipo:</span>{' '}
                      {activeTherapy.tipo === 'pareja' ? 'Terapia de Pareja' : 
                       activeTherapy.tipo === 'familiar' ? 'Terapia Familiar' : 'Terapia Individual'}
                    </p>
                    
                    {activeTherapy.fecha_inicio && (
                      <p className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Inicio:</span>{' '}
                        {new Date(activeTherapy.fecha_inicio).toLocaleDateString('es-ES')}
                      </p>
                    )}
                    
                    {activeTherapy.terapeuta && (
                      <p className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Terapeuta:</span>{' '}
                        {activeTherapy.terapeuta.nombre}
                      </p>
                    )}
                    
                    {activeTherapy.proxima_sesion && (
                      <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-100">
                        <p className="text-sm font-medium text-purple-800 mb-1">Próxima sesión</p>
                        <p className="text-xs text-purple-700">
                          {new Date(activeTherapy.proxima_sesion).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Messages Container */}
            <div 
              ref={messageContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-6"
            >
              {filteredMessages.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-gray-500"
                >
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <MessageCircle className="w-8 h-8 text-gray-400" />
                  </div>
                  
                  {isSearching ? (
                    <div className="text-center">
                      <p className="text-lg font-medium text-gray-600">No se encontraron resultados</p>
                      <p className="text-sm text-gray-500 mt-1">Intenta con otros términos de búsqueda</p>
                      <button
                        onClick={clearSearch}
                        className="mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 text-sm font-medium transition-colors"
                      >
                        Limpiar búsqueda
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="text-lg font-medium text-gray-600">No hay mensajes aún</p>
                      <p className="text-sm text-gray-500 mt-1">¡Empieza la conversación!</p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div>
                  {messageGroups.map((group, groupIndex) => (
                    <div key={group.date} className="mb-8">
                      <div className="flex items-center justify-center mb-6">
                        <div className="h-px bg-gray-200 flex-1"></div>
                        <span className="px-3 text-xs font-medium text-gray-500">
                          {new Date(group.date).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long'
                          })}
                        </span>
                        <div className="h-px bg-gray-200 flex-1"></div>
                      </div>
                      
                      <div className="space-y-4">
                        {group.messages.map((message, index) => {
                          const isCurrentUser = message.usuario === userEmail;
                          const showAvatar = index === 0 || group.messages[index - 1]?.usuario !== message.usuario;
                          
                          return (
                            <motion.div
                              key={message.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: Math.min(index * 0.03, 0.5) }}
                              className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                            >
                              <div className={`flex ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'} max-w-[80%] items-end gap-2`}>
                                {showAvatar && (
                                  <div className={`flex-shrink-0 w-8 h-8 rounded-full overflow-hidden flex items-center justify-center ${
                                    isCurrentUser ? 'bg-gradient-to-r from-purple-500 to-indigo-600' : 'bg-gray-200'
                                  }`}>
                                    <User className={`w-4 h-4 ${isCurrentUser ? 'text-white' : 'text-gray-600'}`} />
                                  </div>
                                )}
                                
                                <div className={`group relative ${!showAvatar && !isCurrentUser ? 'ml-10' : ''}`}>
                                  {showAvatar && (
                                    <p className={`text-xs mb-1 ${isCurrentUser ? 'text-right mr-1' : 'ml-1'} font-medium text-gray-600`}>
                                      {message.nombre_usuario || message.usuario.split('@')[0]}
                                    </p>
                                  )}
                                  
                                  <div className={`relative p-3 rounded-2xl ${
                                    isCurrentUser
                                      ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    <p className="whitespace-pre-wrap break-words">{message.contenido}</p>
                                    
                                    <div className={`flex items-center justify-between mt-1 text-xs ${
                                      isCurrentUser ? 'text-purple-200' : 'text-gray-500'
                                    }`}>
                                      <span>{formatMessageDate(message.timestamp)}</span>
                                      
                                      {isCurrentUser && (
                                        <span className="flex items-center">
                                          <CheckCheck className="w-3 h-3 ml-1" />
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  
                                  {(message.usuario === userEmail || activeTherapy.es_lider) && (
                                    <div className={`absolute ${isCurrentUser ? '-left-6' : '-right-6'} top-0 opacity-0 group-hover:opacity-100 transition-opacity`}>
                                      <button
                                        onClick={() => handleDeleteMessage(message.id)}
                                        className="p-1 rounded-full bg-white shadow-md hover:bg-gray-100"
                                        title="Eliminar mensaje"
                                      >
                                        <Trash2 className="w-3 h-3 text-gray-500" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
            
            {/* Message Input */}
            <div className="p-4 border-t border-gray-100">
              {isTyping && (
                <div className="text-xs text-gray-500 mb-2 flex items-center">
                  <div className="flex space-x-1 mr-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  Alguien está escribiendo...
                </div>
              )}
              
              <form
                onSubmit={handleSendMessage}
                className="relative bg-gray-50 rounded-2xl shadow-sm border border-gray-200"
              >
                <AnimatePresence>
                  {showEmojis && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-full left-0 mb-2 p-3 bg-white rounded-xl shadow-lg border border-gray-200 flex flex-wrap gap-2 max-w-sm"
                    >
                      {emojis.map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleEmojiClick(emoji)}
                          className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100 rounded transition-colors"
                        >
                          {emoji}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setShowEmojis(prev => !prev)}
                    className="p-3 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <Smile className="w-5 h-5" />
                  </button>
                  
                  <input
                    ref={inputRef}
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Escribe un mensaje..."
                    className="flex-1 p-3 bg-transparent focus:outline-none text-gray-700"
                  />
                  
                  <motion.button
                    type="submit"
                    disabled={!newMessage.trim()}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-3 mr-1 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl hover:from-purple-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow"
                  >
                    <Send className="w-5 h-5" />
                  </motion.button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatPage;