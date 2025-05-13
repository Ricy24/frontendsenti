// frontend/src/pages/settings/components/NotificationsSection.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { updateNotificationPreferences } from '@/services/api';
import toast from 'react-hot-toast';

interface UserProfile {
  id: number;
  username: string;
  email?: string;
  nombre?: string;
  telefono?: string;
  profile_picture_url?: string;
  email_notifications?: boolean;
  push_notifications?: boolean;
}

interface NotificationsSectionProps {
  userData: UserProfile | null;
  setUserData: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const NotificationsSection: React.FC<NotificationsSectionProps> = ({ userData, setUserData, loading, setLoading }) => {
  const [notificationPrefs, setNotificationPrefs] = React.useState({
    emailNotifications: userData?.email_notifications ?? true,
    pushNotifications: userData?.push_notifications ?? false,
  });

  const handleNotificationPrefsChange = async () => {
    setLoading(true);
    try {
      await updateNotificationPreferences(notificationPrefs);
      setUserData((prev) =>
        prev
          ? {
              ...prev,
              email_notifications: notificationPrefs.emailNotifications,
              push_notifications: notificationPrefs.pushNotifications,
            }
          : null
      );
      toast.success('Preferencias de notificaciones actualizadas.');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al actualizar preferencias.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex items-center justify-between p-4 bg-gray-50/80 rounded-lg border border-gray-100 cursor-pointer hover:bg-gray-100/50 transition-colors">
        <span className="flex-1 mr-4">
          <span className="font-medium text-sm text-gray-800 block">Notificaciones por Correo</span>
          <span className="text-xs text-gray-500">Recibe resúmenes, noticias y ofertas importantes.</span>
        </span>
        <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
          <input
            type="checkbox"
            name="emailNotifications"
            id="emailNotifications"
            checked={notificationPrefs.emailNotifications}
            onChange={(e) => setNotificationPrefs((prev) => ({ ...prev, emailNotifications: e.target.checked }))}
            className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer border-gray-300 checked:border-blue-500 checked:right-0 checked:bg-blue-500 focus:outline-none"
          />
          <label htmlFor="emailNotifications" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer"></label>
        </div>
      </label>

      <label className="flex items-center justify-between p-4 bg-gray-50/80 rounded-lg border border-gray-100 cursor-pointer hover:bg-gray-100/50 transition-colors">
        <span className="flex-1 mr-4">
          <span className="font-medium text-sm text-gray-800 block">Notificaciones Push</span>
          <span className="text-xs text-gray-500">Alertas directas en tu dispositivo (si está soportado).</span>
        </span>
        <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
          <input
            type="checkbox"
            name="pushNotifications"
            id="pushNotifications"
            checked={notificationPrefs.pushNotifications}
            onChange={(e) => setNotificationPrefs((prev) => ({ ...prev, pushNotifications: e.target.checked }))}
            className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer border-gray-300 checked:border-blue-500 checked:right-0 checked:bg-blue-500 focus:outline-none"
          />
          <label htmlFor="pushNotifications" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer"></label>
        </div>
      </label>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleNotificationPrefsChange}
        className="mt-2 w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors text-sm font-medium"
        disabled={loading}
      >
        {loading ? 'Guardando...' : 'Guardar Preferencias'}
      </motion.button>
    </div>
  );
};

export default NotificationsSection;