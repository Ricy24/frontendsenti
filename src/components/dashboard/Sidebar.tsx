import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, BarChart2, Settings, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

interface SidebarProps {
  userName: string;
  userEmail: string;
}

const Sidebar: React.FC<SidebarProps> = ({ userName, userEmail }) => {
  const navigate = useNavigate();
  const { logout } = useApp();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-glass-sm">
      <div className="flex items-center space-x-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-primary-dark flex items-center justify-center text-white text-xl font-bold">
          {userName[0]?.toUpperCase()}
        </div>
        <div>
          <h2 className="font-bold text-xl">{userName}</h2>
          <p className="text-gray-500">{userEmail}</p>
        </div>
      </div>

      <nav className="space-y-2">
        <SidebarItem icon={Calendar} label="Calendario" count="4" />
        <SidebarItem icon={BarChart2} label="Progreso" badge="↑ 12%" badgeColor="text-green-500" />
        <SidebarItem icon={Settings} label="Configuración" />
      </nav>

      <motion.button
        onClick={handleLogout}
        whileHover={{ scale: 1.02 }}
        className="w-full flex items-center gap-2 px-4 py-3 mt-6 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
      >
        <LogOut className="w-5 h-5" />
        <span>Cerrar Sesión</span>
      </motion.button>
    </div>
  );
};

interface SidebarItemProps {
  icon: React.FC<any>;
  label: string;
  count?: string;
  badge?: string;
  badgeColor?: string;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, count, badge, badgeColor }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
  >
    <div className="flex items-center gap-3">
      <Icon className="w-5 h-5 text-primary" />
      <span>{label}</span>
    </div>
    {(count || badge) && (
      <span className={`text-sm font-medium ${badgeColor || 'text-primary'}`}>
        {count || badge}
      </span>
    )}
  </motion.div>
);

export default Sidebar;
