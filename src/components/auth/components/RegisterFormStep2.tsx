import React from 'react';
import { motion } from 'framer-motion';
import InputField from './InputField';
import ProfilePicInput from './ProfilePicInput';
import { Mail, Lock, Loader2, Eye, EyeOff, ArrowRight } from 'lucide-react';

interface RegisterFormStep2Props {
  email: string;
  password: string;
  showPassword: boolean;
  profilePic: File | null;
  profilePicPreview: string | null;
  moderationLoading: boolean;
  nombre: string;
  onEmailChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleShowPassword: () => void;
  onProfilePicChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveProfilePic: () => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

const RegisterFormStep2: React.FC<RegisterFormStep2Props> = ({
  email,
  password,
  showPassword,
  profilePic,
  profilePicPreview,
  moderationLoading,
  nombre,
  onEmailChange,
  onPasswordChange,
  onToggleShowPassword,
  onProfilePicChange,
  onRemoveProfilePic,
  onSubmit,
  loading,
}) => (
  <motion.form
    key="reg-step2"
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
      placeholder="Crea tu contraseña"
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
    <p className="text-xs text-gray-500 text-center -mt-3">Mínimo 8 caracteres.</p>
    <ProfilePicInput
      profilePic={profilePic}
      profilePicPreview={profilePicPreview}
      moderationLoading={moderationLoading}
      nombre={nombre}
      onChange={onProfilePicChange}
      onRemove={onRemoveProfilePic}
    />
    <div className="pt-2">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={loading || moderationLoading}
        className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {(loading || moderationLoading) && <Loader2 className="w-5 h-5 animate-spin" />}
        <span>{loading ? 'Procesando...' : moderationLoading ? 'Verificando...' : 'Finalizar Registro'}</span>
        {!loading && !moderationLoading && <ArrowRight className="w-4 h-4 ml-1" />}
      </motion.button>
    </div>
  </motion.form>
);

export default RegisterFormStep2;