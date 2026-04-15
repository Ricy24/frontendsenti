import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, MessageCircle, Users, Brain, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchTherapies } from '../services/api';
import { Therapy } from '../types';
import { useScrollDirection } from '../hooks/useScrollDirection';

interface SidebarNavProps {
  isOpen: boolean;
  onToggle: () => void;
}

const SidebarNav: React.FC<SidebarNavProps> = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const [therapies, setTherapies] = useState<Therapy[]>([]);
  const [chatMenuOpen, setChatMenuOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isVisible = useScrollDirection();

  // Cargar terapias
  useEffect(() => {
    const fetchTherapiesData = async () => {
      try {
        console.log('Iniciando carga de terapias');
        const fetchedTherapies = await fetchTherapies();
        console.log('Terapias cargadas:', fetchedTherapies);
        setTherapies(fetchedTherapies);
        if (fetchedTherapies.length === 0) {
          setError('No tienes terapias asociadas');
        } else {
          setError(null);
        }
      } catch (error: any) {
        console.error('Error completo al cargar terapias:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
        });
        setError(error.response?.data?.error || 'No se pudieron cargar las terapias');
      }
    };
    fetchTherapiesData();
  }, []);

  // Filtrar terapias con chat habilitado, priorizando pareja
  const chatTherapies = therapies.filter((t) => t.chat_habilitado);
  const parejaTherapy = chatTherapies.find((t) => t.tipo === 'pareja');
  const otherChatTherapies = chatTherapies.filter((t) => t.tipo !== 'pareja');

  const menuItems = [
    { path: '/dashboard', icon: Home, tooltip: 'Dashboard' },
    { path: '/dashboard/calendar', icon: Calendar, tooltip: 'Calendario' },
    { path: '/dashboard/therapy', icon: Brain, tooltip: 'Terapia' },
    { path: '/dashboard/marketplace', icon: Users, tooltip: 'marketplace' },
  ];

  const isActivePath = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const isChatActive = () => {
    return location.pathname.startsWith('/dashboard/chat');
  };

  return (
    <>
      {/* Sidebar para desktop */}
      <div className="fixed hidden md:block h-full bg-white/95 backdrop-blur-sm w-16 border-r border-gray-100/50">
        <div className="h-16 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-10 h-10 flex items-center justify-center"
          >
            <img
              src="/SVG/iconos/logo1.svg"
              alt="Logo"
              className="w-full h-full object-contain"
            />
          </motion.div>
        </div>

        <nav className="py-4 flex flex-col items-center gap-4">
          {menuItems.map((item) => (
            <Link key={item.path} to={item.path} className="group relative">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  p-3 rounded-xl transition-all duration-300 relative
                  ${
                    isActivePath(item.path)
                      ? 'bg-gradient-to-r from-blue-500 to-sky-500 text-white shadow-lg'
                      : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
                  }
                `}
              >
                <item.icon className="w-5 h-5" />
                <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 pointer-events-none">
                  <div className="bg-gray-800 text-white text-xs py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {item.tooltip}
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
          {/* Ícono de chat con submenú */}
          <div className="group relative">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setChatMenuOpen(!chatMenuOpen)}
              className={`
                p-3 rounded-xl transition-all duration-300 relative cursor-pointer
                ${
                  isChatActive()
                    ? 'bg-gradient-to-r from-blue-500 to-sky-500 text-white shadow-lg'
                    : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
                }
              `}
            >
              <MessageCircle className="w-5 h-5" />
              <ChevronDown
                className={`w-3 h-3 absolute bottom-1 right-1 transition-transform ${
                  chatMenuOpen ? 'rotate-180' : ''
                }`}
              />
              <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="bg-gray-800 text-white text-xs py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  Chat
                </div>
              </div>
            </motion.div>
            <AnimatePresence>
              {chatMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="absolute left-16 top-0 bg-white shadow-lg rounded-lg border border-gray-100/50 w-48 py-2 z-10"
                >
                  {error ? (
                    <div className="px-4 py-2 text-sm text-red-500">{error}</div>
                  ) : chatTherapies.length > 0 ? (
                    <>
                      {parejaTherapy && (
                        <Link
                          key={parejaTherapy.id}
                          to={`/dashboard/chat/${parejaTherapy.id}`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-500 transition-colors font-semibold"
                          onClick={() => {
                            setChatMenuOpen(false);
                            if (window.innerWidth < 1024) onToggle();
                          }}
                        >
                          Chat de Pareja
                        </Link>
                      )}
                      {otherChatTherapies.map((therapy) => (
                        <Link
                          key={therapy.id}
                          to={`/dashboard/chat/${therapy.id}`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-500 transition-colors"
                          onClick={() => {
                            setChatMenuOpen(false);
                            if (window.innerWidth < 1024) onToggle();
                          }}
                        >
                          {therapy.tipo === 'familiar'
                            ? `Chat Familiar: ${therapy.nombre_familia || 'Familia'}`
                            : `Chat ${therapy.tipo}`}
                        </Link>
                      ))}
                    </>
                  ) : (
                    <div className="px-4 py-2 text-sm text-gray-500">
                      No hay chats disponibles
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>
      </div>
      {/* Barra de navegación móvil */}      <motion.div
        style={{
          paddingBottom: `max(1rem, env(safe-area-inset-bottom))`,
        }}
        className="block md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100/50 shadow-lg z-50"
        initial={{ y: 0 }}
        animate={{ y: isVisible ? 0 : '100%' }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        <nav className="flex justify-around items-center h-16 px-4 max-w-lg mx-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="group relative"
              onClick={() => window.innerWidth < 1024 && onToggle()}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  p-3 rounded-xl transition-all duration-300
                  ${
                    isActivePath(item.path)
                      ? 'bg-gradient-to-r from-blue-500 to-sky-500 text-white shadow-md'
                      : 'text-gray-400 hover:text-blue-500'
                  }
                `}
              >
                <item.icon className="w-5 h-5" />
                <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {item.tooltip}
                </span>
              </motion.div>
            </Link>
          ))}
          <div className="group relative">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setChatMenuOpen(!chatMenuOpen)}
              className={`
                p-3 rounded-xl transition-all duration-300
                ${
                  isChatActive()
                    ? 'bg-gradient-to-r from-blue-500 to-sky-500 text-white shadow-md'
                    : 'text-gray-400 hover:text-blue-500'
                }
              `}
            >
              <MessageCircle className="w-5 h-5" />
              <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Chat
              </span>
            </motion.div>
            <AnimatePresence>
              {chatMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white shadow-lg rounded-lg border border-gray-100/50 w-48 py-2 z-10"
                >
                  {error ? (
                    <div className="px-4 py-2 text-sm text-red-500">{error}</div>
                  ) : chatTherapies.length > 0 ? (
                    <>
                      {parejaTherapy && (
                        <Link
                          key={parejaTherapy.id}
                          to={`/dashboard/chat/${parejaTherapy.id}`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-500 transition-colors font-semibold"
                          onClick={() => {
                            setChatMenuOpen(false);
                            onToggle();
                          }}
                        >
                          Chat de Pareja
                        </Link>
                      )}
                      {otherChatTherapies.map((therapy) => (
                        <Link
                          key={therapy.id}
                          to={`/dashboard/chat/${therapy.id}`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-500 transition-colors"
                          onClick={() => {
                            setChatMenuOpen(false);
                            onToggle();
                          }}
                        >
                          {therapy.tipo === 'familiar'
                            ? `Chat Familiar: ${therapy.nombre_familia || 'Familia'}`
                            : `Chat ${therapy.tipo}`}
                        </Link>
                      ))}
                    </>
                  ) : (
                    <div className="px-4 py-2 text-sm text-gray-500">
                      No hay chats disponibles
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>
      </motion.div>
    </>
  );
};

export default SidebarNav;