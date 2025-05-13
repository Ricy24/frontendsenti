import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import { Heart, UserPlus, LogIn, Lock, User } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import LoginForm from './components/LoginForm';
import RegisterFormStep1 from './components/RegisterFormStep1';
import RegisterFormStep2 from './components/RegisterFormStep2';
import ResetPasswordForm from './components/ResetPasswordForm';
import GoogleNewUserForm from './components/GoogleNewUserForm';
import './styles/auth.css';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import es from 'date-fns/locale/es';

registerLocale('es', es);
setDefaultLocale('es');

const Auth: React.FC = () => {
  const {
    state,
    setState,
    handleAuth,
    handleResetPasswordRequest,
    handleFileChange,
    handleGoogleSuccess,
    handleGoogleNewUserSubmit,
    handleGoogleError,
    handleBack,
    invitationToken,
    inviteCode,
  } = useAuth();

  const handleNombreChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setState((prev) => ({ ...prev, nombre: e.target.value }));
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setState((prev) => ({ ...prev, email: e.target.value }));
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setState((prev) => ({ ...prev, password: e.target.value }));
  const handlePhoneChange = (phone: string, countryData: any) =>
    setState((prev) => ({ ...prev, telefono: phone, phoneCountryCode: countryData.countryCode || '' }));
  const handleBirthdateChange = (date: Date | null) =>
    setState((prev) => ({ ...prev, birthdate: date }));
  const handleGenderChange = (e: React.ChangeEvent<HTMLSelectElement>) =>
    setState((prev) => ({ ...prev, gender: e.target.value }));
  const handleToggleShowPassword = () =>
    setState((prev) => ({ ...prev, showPassword: !prev.showPassword }));
  const handleRemoveProfilePic = () =>
    setState((prev) => ({ ...prev, profilePic: null, profilePicPreview: null }));
  const handleToggleRegister = () =>
    setState((prev) => ({
      ...prev,
      isRegistering: !prev.isRegistering,
      step: 1,
      isResettingPassword: false,
    }));
  const handleForgotPassword = () =>
    setState((prev) => ({ ...prev, isResettingPassword: true }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-100 to-indigo-100 flex items-center justify-center p-4 antialiased font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-4xl bg-white rounded-xl shadow-xl overflow-hidden md:flex"
      >
        {/* Panel Izquierdo */}
        <div className="hidden md:flex md:w-[40%] bg-gradient-to-b from-blue-500 to-sky-600 p-8 lg:p-10 text-white flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full -translate-x-1/3 -translate-y-1/3 filter blur-xl opacity-60"></div>
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-1/4 translate-y-1/4 filter blur-2xl opacity-50"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-10">
              <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-lg shadow">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-semibold tracking-tight">SentiBien</span>
            </div>
            <div className="space-y-4">
              <h1 className="text-3xl font-bold leading-tight">
                Un espacio seguro para tu <span className="text-sky-200">bienestar</span>.
              </h1>
              <p className="text-base text-sky-100 font-light opacity-90">
                Conéctate, aprende y crece con SentiBien.
              </p>
            </div>
          </div>
          <div className="relative z-10 mt-auto text-xs text-sky-100 opacity-70">
            <span>© {new Date().getFullYear()} SentiBien</span>
          </div>
        </div>

        {/* Panel Derecho - Formulario */}
        <div className="w-full md:w-[60%] p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          <div className="w-full max-w-sm mx-auto">
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
                className="inline-block p-3 bg-gradient-to-br from-sky-100 to-blue-200 rounded-full mb-4 shadow-inner"
              >
                {state.isRegistering ? (
                  <UserPlus className="w-7 h-7 text-blue-600" />
                ) : state.isResettingPassword ? (
                  <Lock className="w-7 h-7 text-blue-600" />
                ) : state.isGoogleNewUser ? (
                  <User className="w-7 h-7 text-blue-600" />
                ) : (
                  <LogIn className="w-7 h-7 text-blue-600" />
                )}
              </motion.div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">
                {state.isGoogleNewUser
                  ? 'Completa tu perfil'
                  : state.isRegistering
                  ? state.step === 1
                    ? 'Crea tu cuenta'
                    : 'Define tu acceso'
                  : state.isResettingPassword
                  ? 'Recupera tu contraseña'
                  : '¡Hola de nuevo!'}
              </h2>
              <p className="text-sm text-gray-500">
                {state.isGoogleNewUser
                  ? 'Necesitamos algunos datos adicionales.'
                  : state.isRegistering
                  ? state.step === 1
                    ? 'Solo unos datos para empezar.'
                    : 'Ya casi terminas.'
                  : state.isResettingPassword
                  ? 'Ingresa tu correo para continuar.'
                  : 'Ingresa para continuar.'}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {state.isGoogleNewUser ? (
                <GoogleNewUserForm
                  telefono={state.telefono}
                  gender={state.gender}
                  loading={state.loading}
                  onPhoneChange={handlePhoneChange}
                  onGenderChange={handleGenderChange}
                  onSubmit={handleGoogleNewUserSubmit}
                />
              ) : state.isResettingPassword ? (
                <ResetPasswordForm
                  email={state.email}
                  loading={state.loading}
                  onEmailChange={handleEmailChange}
                  onSubmit={handleResetPasswordRequest}
                  onBack={() => setState((prev) => ({ ...prev, isResettingPassword: false, email: '' }))}
                />
              ) : state.isRegistering && state.step === 1 ? (
                <RegisterFormStep1
                  nombre={state.nombre}
                  telefono={state.telefono}
                  birthdate={state.birthdate}
                  gender={state.gender}
                  onNombreChange={handleNombreChange}
                  onPhoneChange={handlePhoneChange}
                  onBirthdateChange={handleBirthdateChange}
                  onGenderChange={handleGenderChange}
                  onSubmit={handleAuth}
                  loading={state.loading}
                />
              ) : (
                <LoginForm
                  email={state.email}
                  password={state.password}
                  showPassword={state.showPassword}
                  loading={state.loading || state.moderationLoading}
                  onEmailChange={handleEmailChange}
                  onPasswordChange={handlePasswordChange}
                  onToggleShowPassword={handleToggleShowPassword}
                  onSubmit={handleAuth}
                  onForgotPassword={handleForgotPassword}
                />
              )}
            </AnimatePresence>

            {state.isRegistering && (
              <div className="text-center mt-6">
                <button
                  onClick={handleBack}
                  disabled={state.loading || state.moderationLoading}
                  className="text-sm text-gray-500 hover:text-blue-600 transition disabled:opacity-50"
                >
                  ← Volver {state.step === 1 ? 'a Inicio Sesión' : 'atrás'}
                </button>
              </div>
            )}

            {!state.isRegistering && !state.isResettingPassword && !state.isGoogleNewUser && (
              <div className="mt-6 space-y-4">
                <div className="relative">
                  <hr className="border-gray-200" />
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs text-gray-400 font-medium">
                    O con
                  </span>
                </div>
                <div className="flex justify-center">
                  <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleError}
                      theme="outline"
                      size="medium"
                      shape="circle"
                    />
                  </motion.div>
                </div>
              </div>
            )}

            {!state.isResettingPassword && !state.isGoogleNewUser && (
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">
                  {state.isRegistering ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}
                  <button
                    onClick={handleToggleRegister}
                    disabled={state.loading || state.moderationLoading}
                    className="font-semibold text-blue-600 hover:underline ml-1 transition disabled:opacity-50"
                  >
                    {state.isRegistering ? 'Inicia sesión' : 'Regístrate'}
                  </button>
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  ¿Eres psicóloga?{' '}
                  <a
                    href="/psychologist/auth"
                    className="font-semibold text-blue-600 hover:underline transition"
                  >
                    Inicia sesión aquí
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;