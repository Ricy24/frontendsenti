import React, { useState, useEffect, useRef } from 'react';
import { useTherapy } from '../context/TherapyContext';
import { MessageCircle, Send, Trash2, Users, ArrowLeft, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

interface TherapyMember {
  id: number;
  nombre: string;
  es_lider: boolean;
  is_psychologist: boolean;
  email: string;
}

interface ChatMessage {
  id: number;
  sender: number;
  sender_name: string;
  recipient?: number;
  recipient_name?: string | null;
  content: string;
  timestamp: string;
  is_group_message: boolean;
  is_deleted: boolean;
}

interface Therapy {
  id: number;
  tipo: 'individual' | 'pareja' | 'familiar';
  nombre_familia?: string | null;
  miembros: TherapyMember[];
}

const TherapyChat: React.FC = () => {
  const { therapies, loading: therapiesLoading, error: therapiesError } = useTherapy();
  const [selectedTherapy, setSelectedTherapy] = useState<Therapy | null>(null);
  const [therapyDetails, setTherapyDetails] = useState<Therapy | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [selectedMember, setSelectedMember] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUserId = parseInt(localStorage.getItem('userId') || '0');

  // Cargar detalles de la terapia seleccionada
  useEffect(() => {
    if (selectedTherapy) {
      const fetchTherapyDetails = async () => {
        try {
          setLoading(true);
          const response = await api.get(`/api/terapia/${selectedTherapy.id}/detalles/`);
          setTherapyDetails(response.data);
          // Inicialmente, configurar para mensajes grupales
          setSelectedMember(null);
        } catch (err: any) {
          setError(err.response?.data?.error || 'Error al cargar detalles de la terapia');
          console.error('Error fetching therapy details:', err);
        } finally {
          setLoading(false);
        }
      };

      fetchTherapyDetails();
    }
  }, [selectedTherapy]);

  // Cargar mensajes de chat
  useEffect(() => {
    if (selectedTherapy) {
      const fetchMessages = async () => {
        try {
          setLoading(true);
          const response = await api.get(`/api/terapia/${selectedTherapy.id}/mensajes/`);
          setChatMessages(response.data.messages || []);
        } catch (err: any) {
          setError(err.response?.data?.error || 'Error al cargar mensajes');
          console.error('Error fetching chat messages:', err);
        } finally {
          setLoading(false);
        }
      };

      fetchMessages();
      // Configurar intervalo para actualizar mensajes
      const intervalId = setInterval(fetchMessages, 10000);
      return () => clearInterval(intervalId);
    }
  }, [selectedTherapy]);

  // Desplazarse al último mensaje cuando llegan nuevos mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendMessage = async () => {
    if (!selectedTherapy || !newMessage.trim()) return;
    
    try {
      const recipientId = selectedMember === null ? undefined : selectedMember;
      const response = await api.post(`/api/terapia/${selectedTherapy.id}/enviar-mensaje/`, {
        content: newMessage,
        recipient: recipientId,
        is_group_message: recipientId === null
      });
      
      setChatMessages((prev) => [...prev, response.data.chat_message]);
      setNewMessage('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al enviar el mensaje');
      console.error('Error sending message:', err);
    }
  };

  const handleDeleteMessage = async (messageId: number) => {
    if (!selectedTherapy) return;
    
    const originalMessages = [...chatMessages];
    setChatMessages((prev) => prev.filter((msg) => msg.id !== messageId));
    
    try {
      await api.delete(`/api/terapia/${selectedTherapy.id}/mensaje/${messageId}/`);
    } catch (err: any) {
      setChatMessages(originalMessages);
      setError(err.response?.data?.error || 'Error al eliminar el mensaje');
      console.error('Error deleting message:', err);
    }
  };

  const filterMessages = (msg: ChatMessage) => {
    if (selectedMember === null) {
      return msg.is_group_message;
    } else {
      return (!msg.is_group_message && 
        ((msg.sender === currentUserId && msg.recipient === selectedMember) ||
         (msg.recipient === currentUserId && msg.sender === selectedMember)));
    }
  };

  const isGroupTherapy = selectedTherapy?.tipo !== 'individual';

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
          <MessageCircle className="mr-2" />
          Chat de Terapia
        </h1>

        {therapiesError && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
            <p>{therapiesError}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
            <p>{error}</p>
            <button 
              onClick={() => setError(null)} 
              className="text-sm text-red-700 hover:text-red-900 underline mt-1"
            >
              Cerrar
            </button>
          </div>
        )}

        {therapiesLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-10 h-10 animate-spin text-teal-500" />
          </div>
        ) : !therapies || therapies.length === 0 ? (
          <div className="bg-white p-6 rounded-xl shadow-md">
            <p className="text-gray-600 text-center">No estás vinculado a ninguna terapia activa.</p>
          </div>
        ) : !selectedTherapy ? (
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Selecciona una terapia para chatear</h2>
            <div className="space-y-3">
              {therapies.map((therapy) => (
                <button
                  key={therapy.id}
                  onClick={() => setSelectedTherapy({
                    id: therapy.id,
                    tipo: therapy.therapy_type === 'individual' ? 'individual' : 
                          therapy.therapy_type === 'pareja' ? 'pareja' : 'familiar',
                    nombre_familia: therapy.nombre_familia,
                    miembros: []
                  })}
                  className="w-full p-4 bg-teal-50 hover:bg-teal-100 rounded-lg text-left transition-colors flex justify-between items-center"
                >
                  <div>
                    <span className="font-medium text-teal-800">
                      {therapy.nombre_familia || `Terapia ${therapy.therapy_type}`}
                    </span>
                    <p className="text-sm text-gray-600 capitalize">
                      Tipo: {therapy.therapy_type}
                    </p>
                  </div>
                  <MessageCircle className="text-teal-600" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            {/* Header */}
            <div className="bg-teal-500 text-white p-4 flex justify-between items-center">
              <div className="flex items-center">
                <button 
                  onClick={() => setSelectedTherapy(null)} 
                  className="mr-3 hover:bg-teal-600 p-1 rounded"
                >
                  <ArrowLeft size={20} />
                </button>
                <h2 className="text-xl font-semibold">
                  {selectedTherapy.nombre_familia || `Terapia ${selectedTherapy.tipo}`}
                  {selectedMember !== null && therapyDetails?.miembros.find(m => m.id === selectedMember) && 
                    ` - ${therapyDetails.miembros.find(m => m.id === selectedMember)?.nombre}`
                  }
                </h2>
              </div>
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            </div>

            <div className="p-4 flex flex-col h-[calc(100vh-200px)]">
              {/* Member selection for group therapy */}
              {isGroupTherapy && therapyDetails?.miembros && therapyDetails.miembros.length > 1 && (
                <div className="flex flex-wrap gap-2 mb-4 pb-3 border-b border-gray-200">
                  <div 
                    onClick={() => setSelectedMember(null)}
                    className={`px-3 py-1 rounded-full cursor-pointer text-sm ${selectedMember === null ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-700'} hover:bg-teal-600 hover:text-white flex items-center gap-1`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Todos</span>
                  </div>
                  {therapyDetails.miembros
                    .filter(member => member.id !== currentUserId)
                    .map((member) => (
                      <div
                        key={member.id}
                        onClick={() => setSelectedMember(member.id)}
                        className={`px-3 py-1 rounded-full cursor-pointer text-sm ${selectedMember === member.id ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-700'} hover:bg-teal-600 hover:text-white`}
                      >
                        {member.nombre || member.email.split('@')[0]}
                      </div>
                    ))}
                </div>
              )}
              
              {/* Messages display */}
              <div className="flex-1 overflow-y-auto mb-4 space-y-3 pr-2 custom-scrollbar">
                {loading && chatMessages.length === 0 ? (
                  <div className="flex justify-center items-center h-full">
                    <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
                  </div>
                ) : chatMessages.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No hay mensajes aún. ¡Sé el primero en enviar uno!</p>
                ) : (
                  chatMessages
                    .filter(filterMessages)
                    .map((message) => (
                      <motion.div 
                        key={message.id} 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-3 rounded-lg max-w-[85%] ${message.sender === currentUserId ? 'ml-auto bg-teal-100' : 'bg-gray-100'} shadow-sm`}
                      >
                        {message.is_deleted ? (
                          <p className="text-gray-500 italic">Mensaje eliminado</p>
                        ) : (
                          <>
                            <div className="flex justify-between items-start">
                              <span className="font-semibold text-sm text-gray-700">
                                {message.sender === currentUserId ? 'Tú' : message.sender_name}
                              </span>
                              <span className="text-xs text-gray-500">
                                {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                            </div>
                            <p className="mt-1">{message.content}</p>
                            {message.sender === currentUserId && !message.is_deleted && (
                              <button 
                                onClick={() => handleDeleteMessage(message.id)}
                                className="text-gray-500 hover:text-red-500 mt-1 text-xs flex items-center"
                              >
                                <Trash2 className="w-3 h-3 mr-1" />
                                Eliminar
                              </button>
                            )}
                          </>
                        )}
                      </motion.div>
                    ))
                )}
                <div ref={messagesEndRef} />
              </div>
              
              {/* Message input */}
              <div className="flex gap-2 mt-auto">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={
                    selectedMember ? `Escribe un mensaje a ${therapyDetails?.miembros.find(m => m.id === selectedMember)?.nombre || 'participante'}...` :
                    isGroupTherapy ? 'Escribe un mensaje al grupo...' :
                    'Escribe un mensaje...'
                  }
                  className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-teal-300 focus:border-teal-500 outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 disabled:bg-gray-400 flex items-center gap-2 transition-colors"
                >
                  <Send className="w-5 h-5" />
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TherapyChat;
