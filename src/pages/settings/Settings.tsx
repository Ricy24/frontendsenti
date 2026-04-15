import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  fetchUserProfile,
  fetchUserRewards,
  fetchInvitedUsers,
  getPaymentHistory,
  UserProfile,
  Purchase,
  RewardRecord,
  InvitedUserRecord,
  PaymentRecord,
  deleteAccount,
} from './api';
import { useUser } from '@/context/UserContext';
import { UserData } from '@/types/index';
import toast from 'react-hot-toast';
import ProfileSection from './components/ProfileSection';
import SecuritySection from './components/SecuritySection';
import NotificationsSection from './components/NotificationsSection';
import CommunityRewardsSection from './components/CommunityRewardsSection';
import PaymentHistorySection from './components/PaymentHistorySection';
import { User, Lock, Bell, ChevronDown, LogOut, Trash, X } from 'lucide-react';

interface NotificationPrefs {
  emailNotifications: boolean;
  pushNotifications: boolean;
}

const settingSections = [
  { id: 'profile', title: 'Perfil y Cuenta', icon: User, description: 'Gestiona tu información personal', color: 'from-gray-50 to-stone-50', textColor: 'text-gray-700' },
  { id: 'security', title: 'Seguridad', icon: Lock, description: 'Contraseña y acceso', color: 'from-gray-50 to-slate-50', textColor: 'text-gray-700' },
  { id: 'notifications', title: 'Notificaciones', icon: Bell, description: 'Configura tus alertas', color: 'from-stone-50 to-gray-50', textColor: 'text-gray-700' },
];

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { userData, setUserData, refreshUserData } = useUser();
  const [rewards, setRewards] = useState<RewardRecord[]>([]);
  const [invitedUsers, setInvitedUsers] = useState<InvitedUserRecord[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);
  const [inviteLink, setInviteLink] = useState<string>('');
  const [openSection, setOpenSection] = useState<string | null>('profile');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Función para generar las iniciales del nombre
  const getInitials = (name: string | undefined | null): string => {
    if (!name || name.trim() === '') return 'U'; // Placeholder si no hay nombre
    const words = name.trim().split(' ').filter((word) => word);
    if (words.length === 1) return words[0][0].toUpperCase();
    return (words[0][0] + (words[1] ? words[1][0] : '')).toUpperCase();
  };

  // Obtener el nombre del usuario o un placeholder
  const displayName = userData?.nombre || 'Usuario';

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/auth');
      return;
    }

    try {
      const promises = [
        fetchUserProfile(),
        fetchUserRewards(),
        fetchInvitedUsers(),
        getPaymentHistory(),
      ];
      const [profileData, rewardsData, invitedUsersData, paymentHistoryData] = await Promise.all(promises);

      setUserData(profileData);
      setRewards(rewardsData?.data || []);
      setInvitedUsers(invitedUsersData?.data || []);
      setPaymentHistory(paymentHistoryData || []);
    } catch (error: any) {
      console.error('Error al cargar datos:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Error al cargar datos';
      toast.error(errorMessage);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        setUserData(null);
        navigate('/auth');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, setUserData]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const toggleAccordionSection = (sectionId: string) => {
    setOpenSection((prev) => (prev === sectionId ? null : sectionId));
  };

  const handleLogout = () => {
    setLoading(true);
    try {
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      setUserData(null);
      toast.success('Sesión cerrada exitosamente.');
      navigate('/auth');
    } catch (error) {
      toast.error('Error al cerrar sesión.');
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setLoading(true);
    try {
      await deleteAccount();
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      setUserData(null);
      toast.success('Cuenta eliminada con éxito.');
      navigate('/auth');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar la cuenta.');
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-stone-50 to-slate-50 py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm mb-8 md:mb-12 overflow-hidden border border-gray-100">
          <div className="px-6 py-6 sm:px-8 sm:py-8 flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-blue-600 flex items-center justify-center text-white text-lg sm:text-xl font-medium">
              {getInitials(userData?.nombre)}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-800">{displayName}</h1>
              <p className="text-base text-gray-500">Configuración de tu cuenta</p>
            </div>
          </div>
        </div>

        <CommunityRewardsSection
          invitedUsers={invitedUsers}
          rewards={rewards}
          loading={loading}
          setInviteLink={(link: string) => setInviteLink(link)}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 md:mb-12">
          {settingSections.map((section) => (
            <div key={section.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <motion.button
                onClick={() => toggleAccordionSection(section.id)}
                className={`w-full text-left p-5 sm:p-6 bg-gradient-to-r ${section.color} hover:bg-opacity-80 transition-all duration-200`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="p-2 sm:p-3 bg-white/70 backdrop-blur-sm rounded-lg shadow-sm">
                      <section.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${section.textColor}`} />
                    </div>
                    <div>
                      <h3 className={`font-semibold text-base sm:text-lg ${section.textColor}`}>{section.title}</h3>
                      <p className="text-sm text-gray-500 hidden sm:block">{section.description}</p>
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: openSection === section.id ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  </motion.div>
                </div>
              </motion.button>

              <AnimatePresence initial={false}>
                {openSection === section.id && (
                  <motion.section
                    key="content"
                    initial="collapsed"
                    animate="open"
                    exit="collapsed"
                    variants={{
                      open: { opacity: 1, height: 'auto' },
                      collapsed: { opacity: 0, height: 0 },
                    }}
                    transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 sm:p-6 border-t border-gray-100">
                      {section.id === 'profile' && (
                        <ProfileSection
                          userData={userData as any}
                          refreshUserData={refreshUserData}
                          loading={loading}
                          setLoading={setLoading}
                        />
                      )}
                      {section.id === 'security' && (
                        <SecuritySection
                          loading={loading}
                          setLoading={setLoading}
                        />
                      )}
                      {section.id === 'notifications' && (
                        <NotificationsSection
                          userData={userData as any}
                          setUserData={setUserData as any}
                          loading={loading}
                          setLoading={setLoading}
                        />
                      )}
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        <PaymentHistorySection
          paymentHistory={paymentHistory}
          userData={userData as any}
          loading={loading}
        />

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-red-700">Acciones de Cuenta</h3>
            <p className="text-sm text-gray-500">Gestiona el estado y acceso a tu cuenta.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: '#f3f4f6' }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              className="px-4 py-3 bg-gray-50 text-gray-700 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
              disabled={loading}
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión en este Dispositivo
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: '#fee2e2' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-3 bg-red-50 text-red-600 rounded-xl border border-red-200 hover:border-red-300 hover:bg-red-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
              disabled={loading}
            >
              <Trash className="w-4 h-4" />
              Eliminar Mi Cuenta Permanentemente
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              key="delete-confirm-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full border border-gray-200"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-red-700">Confirmar Eliminación de Cuenta</h3>
                  <button onClick={() => setShowDeleteConfirm(false)} className="p-1 text-gray-400 hover:text-gray-600">
                    <X size={20} />
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-6">
                  Estás a punto de eliminar tu cuenta de forma <strong className="font-medium text-red-600">permanente</strong>.
                  Toda tu información, progresos, historial y datos asociados serán borrados y{' '}
                  <strong className="font-medium">no podrán recuperarse</strong>.
                  ¿Estás completamente seguro de que deseas continuar?
                </p>
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                    disabled={loading}
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDeleteAccount}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium disabled:opacity-60"
                    disabled={loading}
                  >
                    {loading ? 'Eliminando...' : 'Sí, Eliminar mi Cuenta'}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Settings;