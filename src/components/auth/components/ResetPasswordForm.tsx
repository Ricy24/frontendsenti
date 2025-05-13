import React from 'react';
import { motion } from 'framer-motion';
import InputField from './InputField';
import { Mail, Loader2 } from 'lucide-react';

interface ResetPasswordFormProps {
  email: string;
  loading: boolean;
  onEmailChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onBack: () => void;
}

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  email,
  loading,
  onEmailChange,
  onSubmit,
  onBack,
}) => (
  <motion.form
    key="reset-password"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
    onSubmit={onSubmit}
    className="space-y-5"
  >
    <InputField
      id="email"
      label="Correo electrónico"
      type="email"
      value={email}
      onChange={onEmailChange}
      placeholder="tu@correo.com"
      required
      icon={Mail}
    />
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      type="submit"
      disabled={loading}
      className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
      <span>{loading ? 'Enviando...' : 'Enviar enlace'}</span>
    </motion.button>
    <div className="text-center mt-6">
      <button
        onClick={onBack}
        disabled={loading}
        className="text-sm text-gray-500 hover:text-blue-600 transition disabled:opacity-50"
      >
        ← Volver al inicio de sesión
      </button>
    </div>
  </motion.form>
);

export default ResetPasswordForm;