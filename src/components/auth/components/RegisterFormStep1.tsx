import React from 'react';
import { motion } from 'framer-motion';
import InputField from './InputField';
import { Mail, Lock, Loader2, Eye, EyeOff } from 'lucide-react';

interface LoginFormProps {
  email: string;
  password: string;
  showPassword: boolean;
  loading: boolean;
  onEmailChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleShowPassword: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({
  email,
  password,
  showPassword,
  loading,
  onEmailChange,
  onPasswordChange,
  onToggleShowPassword,
  onSubmit,
  onForgotPassword,
}) => (
  <motion.form
    key="login"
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
    <InputField
      id="password"
      label="Contraseña"
      type={showPassword ? 'text' : 'password'}
      value={password}
      onChange={onPasswordChange}
      placeholder="Tu contraseña"
      required
      icon={Lock}
    >
      <button
        type="button"
        onClick={onToggleShowPassword}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600 transition-colors"
        aria-label={showPassword ? 'Ocultar' : 'Mostrar'}
      >
        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </InputField>
    <div className="pt-2">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        <span>{loading ? 'Procesando...' : 'Iniciar Sesión'}</span>
      </motion.button>
    </div>
    <div className="text-center mt-4">
      <button onClick={onForgotPassword} className="text-sm text-blue-600 hover:underline">
        ¿Olvidaste tu contraseña?
      </button>
    </div>
  </motion.form>
);

export default LoginForm;