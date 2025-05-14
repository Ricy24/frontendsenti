import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import SidebarNav from '../components/SidebarNav';
import { useState, useEffect, useRef } from 'react';
import { Settings, Bell, User, BookOpen, LogOut, UserCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getNotifications, markNotificationAsRead } from '../services/api';
import { useUser } from '../context/UserContext';

interface Notification {
  id: number;
  type: string;
  message: string;
  created_at: string;
  is_read: boolean;
  related_object_id?: string;
}

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationMenuOpen, setIsNotificationMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const notificationButtonRef = useRef<HTMLButtonElement>(null);
  const notificationMenuRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { userData, refreshUserData } = useUser();

  // Verificar si estamos en la ruta de perfil
  const isProfileActive = location.pathname.startsWith('/dashboard/public-profile');

  useEffect(() => {
    const loadUserData = async () => {
      if (!userData) {
        try {
          await refreshUserData();
        } catch (error) {
          console.error('Error al cargar datos del usuario en DashboardLayout:', error);
          navigate('/auth');
        }
      }
      setIsLoading(false);
    };
    loadUserData();
  }, [userData, refreshUserData, navigate]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const data = await getNotifications();
        setNotifications(data);
      } catch (error) {
        console.error("Error al cargar notificaciones:", error);
      }
    };
    fetchNotifications();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/notifications/?token=${token}`);

    ws.onopen = () => console.log('WebSocket de notificaciones conectado');
    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      console.log('Notificación recibida vía WebSocket:', data);
      setNotifications((prev) => [
        {
          id: Date.now(),
          type: data.type,
          message: data.message,
          created_at: data.created_at,
          is_read: false,
          related_object_id: data.related_object_id,
        },
        ...prev,
      ]);
    };
    ws.onerror = (e) => console.error('Error en WebSocket:', e);
    ws.onclose = () => console.log('WebSocket de notificaciones desconectado');

    return () => ws.close();
  }, []);

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(n => !n.is_read);
    if (unreadNotifications.length === 0) return;

    try {
      await Promise.all(unreadNotifications.map(n => markNotificationAsRead(n.id)));
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error("Error al marcar todas las notificaciones como leídas:", error);
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markNotificationAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === notificationId ? { ...notif, is_read: true } : notif
        )
      );
    } catch (error) {
      console.error("Error al marcar como leída:", error);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationMenuRef.current &&
        !notificationMenuRef.current.contains(event.target as Node) &&
        notificationButtonRef.current &&
        !notificationButtonRef.current.contains(event.target as Node)
      ) {
        setIsNotificationMenuOpen(false);
      }
    };

    if (isNotificationMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotificationMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node) &&
        profileButtonRef.current &&
        !profileButtonRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    if (isProfileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProfileMenuOpen]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Cargando...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="hidden md:block fixed top-0 left-0 h-screen z-50">
        <SidebarNav isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(false)} />
      </aside>

      <div className="flex-1 flex flex-col h-screen md:ml-16">
        {/* Header */}
        <header className="fixed top-0 right-0 z-40 flex items-center justify-end h-16 w-full md:w-[calc(100%-4rem)] bg-white/80 backdrop-blur-sm border-b border-gray-100/50 safe-top">
          <div className="flex items-center gap-2 px-4">
            {/* Diario */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 rounded-xl transition-all ${
                location.pathname === '/dashboard/diary'
                  ? 'text-blue-500 bg-blue-50'
                  : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
              }`}
              onClick={() => navigate('/dashboard/diary')}
            >
              <BookOpen className="w-5 h-5" />
            </motion.button>

            {/* Notificaciones */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 text-gray-400 hover:text-blue-500 rounded-xl hover:bg-blue-50 transition-all"
                ref={notificationButtonRef}
                onClick={() => {
                  const opening = !isNotificationMenuOpen;
                  setIsNotificationMenuOpen(opening);
                  if (opening) {
                    handleMarkAllAsRead();
                  }
                }}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </motion.button>
              
              <AnimatePresence>
                {isNotificationMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-12 right-0 w-72 bg-white rounded-xl shadow-lg py-2 border border-gray-100"
                    ref={notificationMenuRef}
                  >
                    {notifications.length === 0 ? (
                      <p className="px-4 py-3 text-gray-500 text-sm text-center">No hay notificaciones</p>
                    ) : (
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`px-4 py-3 hover:bg-gray-50 transition-colors ${
                              !notif.is_read ? 'font-semibold' : 'text-gray-600'
                            }`}
                          >
                            <p className={`text-sm ${!notif.is_read ? 'text-gray-900' : 'text-gray-700'}`}>{notif.message}</p>
                            <p className="text-xs text-gray-400 mt-1">{new Date(notif.created_at).toLocaleString()}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Configuración */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 rounded-xl transition-all ${
                location.pathname === '/dashboard/settings'
                  ? 'text-blue-500 bg-blue-50'
                  : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
              }`}
              onClick={() => navigate('/dashboard/settings')}
            >
              <Settings className="w-5 h-5" />
            </motion.button>

            {/* Perfil */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`p-2 rounded-xl transition-all ${
                  isProfileMenuOpen || isProfileActive
                    ? 'text-blue-500 bg-blue-50'
                    : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
                }`}
                ref={profileButtonRef}
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              >
                <User className="w-5 h-5" />
              </motion.button>

              <AnimatePresence>
                {isProfileMenuOpen && (
                  <motion.div
                    ref={profileMenuRef}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-12 right-0 w-60 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-800 truncate">{userData?.nombre || 'Usuario'}</p>
                      <p className="text-xs text-gray-500 truncate">{userData?.email || ''}</p>
                    </div>
                    <div className="py-1">
                      <button
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-500 transition-colors"
                        onClick={() => {
                          navigate(`/dashboard/public-profile/${userData?.uid || 'default'}`);
                          setIsProfileMenuOpen(false);
                        }}
                      >
                        <UserCircle className="w-4 h-4 flex-shrink-0" />
                        <span>Mi Perfil</span>
                      </button>
                    </div>
                    <div className="py-1 border-t border-gray-100">
                      <button
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        onClick={() => {
                          localStorage.removeItem('authToken');
                          navigate('/auth');
                          setIsProfileMenuOpen(false);
                        }}
                      >
                        <LogOut className="w-4 h-4 flex-shrink-0" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>        {/* Contenido principal con padding inferior ajustado para la barra de navegación móvil */}
        <main className="flex-1 pt-16 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-6 px-4 md:px-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto mb-24 md:mb-0">
            <Outlet />
          </div>
        </main>

        {/* Renderizar SidebarNav aquí también para móvil */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50">
          <SidebarNav isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(false)} />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;