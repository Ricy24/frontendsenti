// frontend/src/pages/settings/components/SecuritySection.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { updatePassword } from '@/services/api';
import toast from 'react-hot-toast';

interface SecuritySectionProps {
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const SecuritySection: React.FC<SecuritySectionProps> = ({ loading, setLoading }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      toast.error('La nueva contraseña no puede estar vacía.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setLoading(true);
    try {
      await updatePassword(password);
      toast.success('Contraseña actualizada con éxito.');
      setPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al actualizar la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePasswordChange} className="space-y-4">
      <div>
        <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-1">
          Nueva Contraseña
        </label>
        <input
          id="new-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 rounded-lg border border-gray-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          disabled={loading}
          autoComplete="new-password"
          required
        />
      </div>
      <div>
        <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-1">
          Confirmar Nueva Contraseña
        </label>
        <input
          id="confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={`w-full p-3 rounded-lg border ${
            password && confirmPassword && password !== confirmPassword ? 'border-red-400' : 'border-gray-200'
          } focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all`}
          disabled={loading}
          autoComplete="new-password"
          required
        />
        {password && confirmPassword && password !== confirmPassword && (
          <p className="text-xs text-red-600 mt-1">Las contraseñas no coinciden.</p>
        )}
      </div>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        className="mt-2 w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors text-sm font-medium"
        disabled={loading || !password || password !== confirmPassword}
      >
        {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
      </motion.button>
    </form>
  );
};

export default SecuritySection;