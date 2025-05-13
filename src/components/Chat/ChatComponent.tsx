import React, { useState, useEffect, useRef } from 'react';
import { Send, Trash2, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { sendChatMessage, getChatMessages, deleteChatMessage } from '../../services/api';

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

interface TherapyMember {
  id: number;
  nombre: string;
  es_lider: boolean;
  is_psychologist: boolean;
}

interface ChatComponentProps {
  eventId: string;
  therapyMembers: TherapyMember[];
  isGroupTherapy: boolean;
  currentUserId: number;
  onError?: (error: string) => void;
  className?: string;
  maxHeight?: string;
}

const ChatComponent: React.FC<ChatComponentProps> = ({
  eventId,
  therapyMembers,
  isGroupTherapy,
  currentUserId,
  onError,
  className = '',
  maxHeight = '400px'
}) => {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [selectedMember, setSelectedMember] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch chat messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        const result = await getChatMessages(eventId);
        setChatMessages(result.messages || []);
      } catch (err: any) {
        if (onError) onError(err.response?.data?.error || 'Error al cargar mensajes');
        console.error('Error fetching chat messages:', err);
      } finally {
        setLoading(false);
      }
    };

    if (eventId) {
      fetchMessages();
      // Set up polling for new messages
      const intervalId = setInterval(fetchMessages, 10000);
      return () => clearInterval(intervalId);
    }
  }, [eventId, onError]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendMessage = async () => {
    if (!eventId || !newMessage.trim()) return;
    
    try {
      const recipientId = selectedMember === null ? undefined : selectedMember;
      const response = await sendChatMessage(eventId, newMessage, recipientId);
      setChatMessages((prev) => [...prev, response.chat_message]);
      setNewMessage('');
    } catch (err: any) {
      if (onError) onError(err.response?.data?.error || 'Error al enviar el mensaje');
      console.error('Error sending message:', err);
    }
  };

  const handleDeleteMessage = async (messageId: number) => {
    if (!eventId) return;
    
    const originalMessages = [...chatMessages];
    setChatMessages((prev) => prev.filter((msg) => msg.id !== messageId));
    
    try {
      await deleteChatMessage(eventId, messageId);
    } catch (err: any) {
      setChatMessages(originalMessages);
      if (onError) onError(err.response?.data?.error || 'Error al eliminar el mensaje');
      console.error('Error deleting message:', err);
    }
  };

  const filterMessages = (msg: ChatMessage) => {
    if (isGroupTherapy) {
      if (selectedMember === null) {
        return msg.is_group_message;
      } else {
        return (!msg.is_group_message && 
          ((msg.sender === currentUserId && msg.recipient === selectedMember) ||
           (msg.recipient === currentUserId && msg.sender === selectedMember)));
      }
    } else {
      // In individual therapy, show all messages
      return true;
    }
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {/* Member selection for group therapy */}
      {isGroupTherapy && therapyMembers.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-3 pb-3 border-b border-gray-200">
          <div 
            onClick={() => setSelectedMember(null)}
            className={`px-3 py-1 rounded-full cursor-pointer text-sm ${selectedMember === null ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-700'} hover:bg-teal-600 hover:text-white flex items-center gap-1`}
          >
            <Users className="w-4 h-4" />
            <span>Todos</span>
          </div>
          {therapyMembers
            .filter(member => member.id !== currentUserId)
            .map((member) => (
              <div
                key={member.id}
                onClick={() => setSelectedMember(member.id)}
                className={`px-3 py-1 rounded-full cursor-pointer text-sm ${selectedMember === member.id ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-700'} hover:bg-teal-600 hover:text-white`}
              >
                {member.nombre}
              </div>
            ))}
        </div>
      )}
      
      {/* Messages display */}
      <div className={`overflow-y-auto mb-4 space-y-3 pr-2 custom-scrollbar`} style={{ maxHeight }}>
        {loading && chatMessages.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Cargando mensajes...</p>
        ) : chatMessages.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No hay mensajes aún. ¡Sé el primero en enviar uno!</p>
        ) : (
          chatMessages
            .filter(filterMessages)
            .map((message) => (
              <div 
                key={message.id} 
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
              </div>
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
            selectedMember ? `Escribe un mensaje a ${therapyMembers.find(m => m.id === selectedMember)?.nombre || 'participante'}...` :
            isGroupTherapy ? 'Escribe un mensaje al grupo...' :
            'Escribe un mensaje...'
          }
          className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-teal-300 focus:border-teal-500 outline-none"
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
  );
};

export default ChatComponent;
