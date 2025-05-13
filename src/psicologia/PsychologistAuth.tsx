// src/psicologia/PsychologistAuth.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // Importar Link
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Loader2, Eye, EyeOff, Heart, LogIn } from 'lucide-react';
import api from '../services/api'; // Asegúrate que la ruta sea correcta
import toast from 'react-hot-toast';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

// Variables de entorno (Asegúrate que VITE_API_URL y VITE_RECAPTCHA_SITE_KEY estén definidas)
const VITE_API_URL = import.meta.env.VITE_API_URL;
const VITE_RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

// Solo necesitamos estas dos variables ahora
if (!VITE_API_URL || !VITE_RECAPTCHA_SITE_KEY) {
  console.error('Error crítico: Faltan variables de entorno esenciales (VITE_API_URL, VITE_RECAPTCHA_SITE_KEY).');
}

// Definición de tipos para las props del componente InputField
interface InputFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  error?: string;
  children?: React.ReactNode;
  className?: string;
  inputClassName?: string;
}

// Ajuste del componente InputField con tipos explícitos
const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  (
    {
      id,
      label,
      type = 'text',
      value,
      onChange,
      placeholder,
      required,
      icon: Icon,
      error,
      children,
      className = '',
      inputClassName = '',
      ...props
    },
    ref
  ) => (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="block text-sm font-semibold text-gray-600 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />}
        <input
          ref={ref}
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`form-input w-full py-3 rounded-lg text-base border ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/20'
          } focus:ring-2 outline-none transition duration-200 ease-in-out bg-white shadow-sm ${
            Icon ? 'pl-11 pr-4' : 'px-4'
          } ${inputClassName}`}
          aria-label={label}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        {children}
      </div>
      {error && <p id={`${id}-error`} className="text-xs text-red-600 mt-1.5">{error}</p>}
    </div>
  )
);
InputField.displayName = 'InputField';

// --- Componente Principal PsychologistAuth ---
const PsychologistAuth = () => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigate = useNavigate();
  const { executeRecaptcha } = useGoogleReCaptcha();

  // Limpieza de tokens al montar
  useEffect(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    console.log('PsychologistAuth: Tokens limpiados al montar.');
  }, []);

  // Handlers
  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value), []);
  const handlePasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value), []);

  // Función para verificar el rol después del login exitoso
  const checkUserStatusAndRedirect = async (token: string) => {
    setLoading(true); // Mostrar loading durante la verificación
    try {
      console.log('PsychologistAuth: Verificando rol del usuario...');
      const { data } = await api.get('/api/user-info/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('PsychologistAuth: Datos del usuario:', data);

      if (!data.is_psychologist) {
        console.warn('PsychologistAuth: Acceso denegado - Usuario NO es psicólogo.');
        toast.error('Acceso denegado: Solo psicólogas pueden iniciar sesión aquí.');
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        setLoading(false); // Ocultar loading
        return; // Permanecer en la página
      }

      // Usuario es psicólogo
      toast.success('Inicio de sesión de psicóloga exitoso');
      navigate('/psychologist');
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('PsychologistAuth: Error verificando usuario post-login:', error.message);
      }
      toast.error('Error al verificar los datos del usuario. Inténtalo de nuevo.');
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      setLoading(false); // Ocultar loading en caso de error
    }
  };

  // Handler para el login con email/password
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!executeRecaptcha) {
      toast.error('Verificación reCAPTCHA no está lista. Intenta de nuevo.');
      return;
    }
    let recaptchaToken;
    try {
      recaptchaToken = await executeRecaptcha('psychologist_login');
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('PsychologistAuth: Error generando reCAPTCHA:', error.message);
      }
      toast.error('Error en la verificación de seguridad (reCAPTCHA).');
      return;
    }
    if (!recaptchaToken) {
      toast.error('Fallo en la verificación de seguridad (reCAPTCHA).');
      return;
    }
    if (!email || !password) {
      toast.error('Por favor, ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post(
        '/api/login/', // Usa el endpoint de login genérico
        {
          email: email.trim().toLowerCase(),
          password,
          recaptcha_response: recaptchaToken,
        },
        { headers: { 'Content-Type': 'application/json' } }
      );
      console.log('PsychologistAuth: Login API success:', response.data);

      // Guardar tokens temporalmente ANTES de verificar el rol
      localStorage.setItem('authToken', response.data.access);
      localStorage.setItem('refreshToken', response.data.refresh);

      // Llamar a la función que verifica el rol y redirige (o limpia tokens)
      await checkUserStatusAndRedirect(response.data.access);
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('PsychologistAuth: Error en API login:', error.message);
      }
      const errorMessage = error.response?.data?.detail || error.response?.data?.error || 'Credenciales incorrectas o error en el servidor.';
      toast.error(errorMessage);
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      setLoading(false); // Asegurarse de quitar el loading si el login falla
    }
  };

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
              <span className="text-xl font-semibold tracking-tight">SentiBien Pro</span>
            </div>
            <div className="space-y-4">
              <h1 className="text-3xl font-bold leading-tight">
                Bienvenida, <span className="text-sky-200">psicóloga</span>.
              </h1>
              <p className="text-base text-sky-100 font-light opacity-90">Accede a tu panel profesional.</p>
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
                <LogIn className="w-7 h-7 text-blue-600" />
              </motion.div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">Portal Psicólogas</h2>
              <p className="text-sm text-gray-500">Ingresa tus credenciales para acceder.</p>
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key="psychologist-login-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleLogin}
                className="space-y-5"
              >
                {/* InputField para Email */}
                <InputField
                  id="email"
                  label="Correo electrónico profesional"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder="tu@correo.com"
                  required
                  icon={Mail}
                  autoComplete="email"
                />
                {/* InputField para Contraseña */}
                <InputField
                  id="password"
                  label="Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="Tu contraseña"
                  required
                  icon={Lock}
                  autoComplete="current-password"
                >
                  {/* Botón para mostrar/ocultar contraseña */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600 transition-colors"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </InputField>

                {/* Botón de Submit */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  <span>{loading ? 'Verificando...' : 'Iniciar Sesión'}</span>
                </motion.button>
              </motion.form>
            </AnimatePresence>

            {/* Enlaces a Registro y Acceso de Usuario Normal */}
            <div className="mt-8 text-center space-y-2">
              <p className="text-sm text-gray-600">
                ¿Eres nueva psicóloga?{' '}
                <Link to="/psychologist/register" className="font-semibold text-blue-600 hover:underline transition">
                  Regístrate aquí
                </Link>
              </p>
              <p className="text-sm text-gray-600">
                ¿No eres psicóloga?{' '}
                <Link to="/auth" className="font-semibold text-blue-600 hover:underline transition">
                  Accede aquí
                </Link>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PsychologistAuth;