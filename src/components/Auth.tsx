import React, { useState, useEffect, useCallback, memo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Phone, Mail, Lock, Loader2, UserPlus, LogIn, ArrowRight, Eye, EyeOff, Calendar as CalendarIcon, CheckCircle
} from 'lucide-react';
import axios from 'axios'; // Solo si lo usas directamente aquí fuera de 'api'
import api from '../services/api'; // Asegúrate que esta ruta sea correcta
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { acceptInvitation } from '../services/api'; // Asegúrate que esta ruta sea correcta
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import DatePicker, { registerLocale, setDefaultLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import es from 'date-fns/locale/es';

import { useAuthentication } from '../context/AuthenticationContext'; // ¡IMPORTANTE!

// --- Configuración ---
registerLocale('es', es);
setDefaultLocale('es');
const allowedCountriesPhone = ['co', 'mx', 'ar', 'pe', 'cl'];
const VITE_API_URL = import.meta.env.VITE_API_URL;
const VITE_GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const VITE_RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
if (!VITE_API_URL || !VITE_GOOGLE_CLIENT_ID || !VITE_RECAPTCHA_SITE_KEY) { console.error("Faltan variables de entorno esenciales."); }

// --- Componente InputField (Azul Frío) --- (Sin cambios, lo mantengo por completitud del archivo)
const InputField = memo(
    React.forwardRef(
        ({ id, label, type = "text", value, onChange, placeholder, required, icon: Icon, error, children, className = '', inputClassName = '', ...props }, ref) => (
            <div className={`relative ${className}`}>
                <label htmlFor={id} className="block text-sm font-semibold text-gray-600 mb-2">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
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
                        className={`form-input w-full py-3 rounded-lg text-base border ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/20'} focus:ring-2 outline-none transition duration-200 ease-in-out bg-white shadow-sm ${Icon ? 'pl-11 pr-4' : 'px-4'} ${inputClassName}`}
                        aria-label={label} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props}
                    />
                    {children}
                </div>
                {error && <p id={`${id}-error`} className="text-xs text-red-600 mt-1.5">{error}</p>}
            </div>
        )
    )
);
InputField.displayName = 'InputField';

// --- Componente Auth Principal (Logo y Azul Frío) ---
const Auth = () => {
    const { user, isAuthenticated, loading: authLoading, logout, fetchAndSetUser } = useAuthentication();
    const navigate = useNavigate();
    const location = useLocation();

    const [step, setStep] = useState(1);
    const [isRegistering, setIsRegistering] = useState(false);
    const [isResettingPassword, setIsResettingPassword] = useState(false);
    const [isGoogleNewUser, setIsGoogleNewUser] = useState(false); // Usuario de Google necesita completar perfil
    const [formLoading, setFormLoading] = useState(false); // Loading para acciones específicas del formulario
    const [showPassword, setShowPassword] = useState(false);
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [phoneCountryCode, setPhoneCountryCode] = useState('co');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [birthdate, setBirthdate] = useState<Date | null>(null);
    const [gender, setGender] = useState('');
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    const { executeRecaptcha } = useGoogleReCaptcha();
    const queryParams = new URLSearchParams(location.search);
    const invitationToken = queryParams.get('token');
    const inviteCode = queryParams.get('invite_code');

    useEffect(() => {
        if (window.google?.accounts?.id) {
            window.google.accounts.id.disableAutoSelect();
        }
        // No limpiar tokens aquí
    }, []);

    useEffect(() => {
        // Redirigir si el usuario ya está autenticado Y no está en el flujo de completar perfil de Google
        // Y la carga inicial del contexto de autenticación ha terminado.
        if (!authLoading && isAuthenticated && user && !isGoogleNewUser) {
            console.log("Auth.tsx: Usuario autenticado y no es GoogleNewUser, redirigiendo...");
            if (user.is_psychologist) {
                toast.error('Acceso denegado a psicólogos en esta sección.', { duration: 4000 });
                logout('/psychologist/auth'); // Logout y redirige a la página de psicólogos
                return;
            }
            navigate(user.is_new_user ? '/setup' : '/dashboard');
        }
    }, [isAuthenticated, authLoading, user, isGoogleNewUser, navigate, logout]);

    const handleNombreChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => setNombre(e.target.value), []);
    const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value), []);
    const handlePasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value), []);
    const handlePhoneChange = useCallback((phone: string, countryData: any) => { setTelefono(phone); setPhoneCountryCode(countryData.countryCode || ''); }, []);
    const handleBirthdateChange = useCallback((date: Date | null) => setBirthdate(date), []);
    const handleGenderChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => setGender(e.target.value), []);

    const getRecaptchaToken = async (action: string) => {
        if (!executeRecaptcha) { toast.error('reCAPTCHA no está listo.'); return null; }
        try {
            const token = await executeRecaptcha(action);
            if (!token) { toast.error('Fallo al obtener token reCAPTCHA.'); return null; }
            return token;
        } catch (error) {
            console.error("Error reCAPTCHA:", error);
            toast.error('Error durante la verificación reCAPTCHA.');
            return null;
        }
    };

    const checkUserStatusAndRedirect = async (token: string) => {
        // Esta función es llamada DESPUÉS de un login/registro exitoso.
        // El token ya está en localStorage.
        // fetchAndSetUser actualizará el 'user' en el contexto y isAuthenticated.
        // La redirección será manejada por el useEffect que observa isAuthenticated y user.
        setFormLoading(true); // Podrías usar un loading específico para esta fase
        const fetchedUser = await fetchAndSetUser(token); // Esto actualiza el contexto global
        setFormLoading(false);

        if (fetchedUser) {
            if (fetchedUser.is_psychologist) {
                toast.error('Acceso denegado a psicólogos en esta sección.', { duration: 4000 });
                await logout('/psychologist/auth'); // Asegúrate que el logout limpie y redirija
                return;
            }
            // La redirección la manejará el useEffect [isAuthenticated, authLoading, user, ...]
            // Solo si es un usuario nuevo de Google, mantenemos el estado isGoogleNewUser
            if (isGoogleNewUser && fetchedUser.is_new_user) {
                 // No hacemos nada aquí, el flujo de isGoogleNewUser continúa
            } else if (isGoogleNewUser && !fetchedUser.is_new_user) {
                // Si era Google New User pero el backend dice que ya no es nuevo (completó perfil)
                setIsGoogleNewUser(false); // Salimos del flujo de Google
                // El useEffect se encargará de la redirección
            }
            // Para logins normales o registros, el useEffect ya se encarga.
        } else {
            // Falló la carga del usuario post-login
            toast.error('Hubo un problema al verificar tu sesión. Intenta de nuevo.');
            await logout(); // Logout completo
        }
    };

    const handleAuthAction = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const currentAction = isRegistering ? (step === 1 ? 'register_step1' : 'register_final')
                           : isResettingPassword ? 'password_reset'
                           : isGoogleNewUser ? 'google_complete_profile'
                           : 'login';

        // --- Validaciones ---
        if (isResettingPassword && !email) { toast.error('Ingresa tu correo.'); return; }
        if (isRegistering && step === 1 && (!nombre || !telefono || !birthdate || !gender)) { toast.error('Completa todos los campos básicos.'); return; }
        if (isRegistering && step === 1 && telefono.length < 8) { toast.error('Teléfono inválido.'); return; }
        if (isRegistering && step === 1) {
            const today = new Date();
            const minBirthDate = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
            if (!birthdate || birthdate > minBirthDate) { toast.error('Debes tener al menos 16 años.'); return; }
            if (!phoneCountryCode) { toast.error('Código de país no detectado para el teléfono.'); return; }
        }
        if (isRegistering && step === 2 && (!email || !password)) { toast.error('Ingresa correo y contraseña.'); return; }
        if (isRegistering && step === 2) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) { toast.error('Correo inválido.'); return; }
            if (password.length < 8) { toast.error('La contraseña debe tener mínimo 8 caracteres.'); return; }
        }
        if (!isRegistering && !isResettingPassword && !isGoogleNewUser && (!email || !password)) { toast.error('Ingresa correo y contraseña.'); return; }
        if (isGoogleNewUser && (!telefono || !gender)) { toast.error('El teléfono y género son requeridos para completar tu perfil.'); return; }
        if (isGoogleNewUser && telefono.length < 8) { toast.error('Teléfono inválido.'); return; }
        if (isGoogleNewUser && !phoneCountryCode) { toast.error('Código de país no detectado para el teléfono.'); return; }
        if ((isRegistering || isGoogleNewUser) && !acceptedTerms) { toast.error('Debes aceptar los Términos y Condiciones y la Política de Privacidad.'); return; }
        // --- Fin Validaciones ---

        let recaptchaToken = null;
        if (!isGoogleNewUser) { // reCAPTCHA no es necesario para completar perfil de Google si ya pasó login
            recaptchaToken = await getRecaptchaToken(currentAction);
            if (!recaptchaToken) return; // getRecaptchaToken ya muestra toast si falla
        }
        setFormLoading(true);

        try {
            if (isResettingPassword) {
                await api.post('/api/emails/password-reset/request/', {
                    email: email.trim().toLowerCase(),
                    recaptcha_response: recaptchaToken
                });
                toast.success('Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.');
                setEmail('');
                setIsResettingPassword(false);
            } else if (isRegistering && step === 1) {
                setStep(2); // Avanza al siguiente paso del registro
            } else if (isRegistering && step === 2) {
                const formData = new FormData();
                formData.append('nombre', nombre.trim());
                formData.append('telefono', telefono);
                formData.append('email', email.trim().toLowerCase());
                formData.append('password', password);
                formData.append('birthdate', birthdate?.toISOString().split('T')[0] || '');
                formData.append('country', phoneCountryCode);
                formData.append('gender', gender);
                if (recaptchaToken) formData.append('recaptcha_response', recaptchaToken);
                if (invitationToken) formData.append('token', invitationToken);

                const response = await api.post('/api/register/', formData);
                localStorage.setItem('authToken', response.data.access);
                localStorage.setItem('refreshToken', response.data.refresh);
                let successMessage = '¡Registro completado!';
                if (inviteCode) {
                    try { await acceptInvitation(inviteCode); successMessage += ' ¡Tu amigo ha sido notificado!'; }
                    catch (e) { toast.error('Registro exitoso, pero hubo un error al procesar la invitación.'); }
                }
                toast.success(successMessage, { icon: <CheckCircle className="text-green-500" />, duration: 4000 });
                await checkUserStatusAndRedirect(response.data.access);
            } else if (!isRegistering && !isResettingPassword && !isGoogleNewUser) { // LOGIN normal
                const response = await api.post('/api/login/', {
                    email: email.trim().toLowerCase(),
                    password,
                    recaptcha_response: recaptchaToken,
                    token: invitationToken // Para invitaciones en login
                });
                localStorage.setItem('authToken', response.data.access);
                localStorage.setItem('refreshToken', response.data.refresh);
                toast.success('¡Bienvenido/a de nuevo!', { icon: <LogIn className="text-blue-500" /> });
                await checkUserStatusAndRedirect(response.data.access);
            } else if (isGoogleNewUser) { // Completar perfil de Google
                const token = localStorage.getItem('authToken');
                if (!token) {
                    toast.error('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
                    await logout();
                    setIsGoogleNewUser(false);
                    return;
                }
                await api.post('/api/users/update/', { // Endpoint para actualizar perfil
                    telefono,
                    gender,
                    country: phoneCountryCode,
                    // Considera enviar 'nombre' y 'birthdate' si Google no los proveyó
                    // y quieres permitir que el usuario los ingrese/confirme aquí.
                }, { headers: { Authorization: `Bearer ${token}` } });
                toast.success('¡Perfil completado exitosamente!', { icon: <CheckCircle className="text-green-500" /> });
                setIsGoogleNewUser(false); // Importante para salir del modo "completar perfil"
                await checkUserStatusAndRedirect(token); // Esto refrescará el estado del usuario y permitirá la redirección
            }
        } catch (error: any) {
            console.error(`Error en ${currentAction}:`, error.response?.data || error.message);
            const errors = error.response?.data;
            let errorMessage = `Error durante ${isRegistering ? 'el registro' : isResettingPassword ? 'la recuperación de contraseña' : isGoogleNewUser ? 'la finalización del perfil' : 'el inicio de sesión'}. Intenta de nuevo.`;
            if (typeof errors === 'object' && errors !== null) {
                errorMessage = Object.entries(errors)
                    .map(([key, val]) => `${key.charAt(0).toUpperCase() + key.slice(1)}: ${Array.isArray(val) ? val.join(', ') : val}`)
                    .join(' ');
            } else if (typeof errors === 'string') {
                errorMessage = errors;
            } else if (error.response?.status === 401 && !isRegistering && !isResettingPassword && !isGoogleNewUser) {
                errorMessage = 'Correo o contraseña incorrectos.';
            }
            toast.error(errorMessage, { duration: 5000 });
        } finally {
            setFormLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse: any) => {
        const recaptchaToken = await getRecaptchaToken('google_login');
        if (!recaptchaToken) return;
        setFormLoading(true);
        try {
            const response = await api.post('/api/google-login/', {
                token: credentialResponse.credential,
                recaptcha_response: recaptchaToken,
                token_invitacion: invitationToken
            });
            localStorage.setItem('authToken', response.data.access);
            localStorage.setItem('refreshToken', response.data.refresh);

            if (response.data.is_psychologist) {
                toast.error('Acceso denegado a psicólogos en esta sección.', { duration: 4000 });
                await logout('/psychologist/auth');
                setFormLoading(false);
                return;
            }

            let successMessage = 'Login con Google exitoso';
            // Procesar invitación si es un nuevo usuario y hay código de invitación
            if (inviteCode && response.data.is_new_user) {
                try { await acceptInvitation(inviteCode); successMessage += '. ¡Tu amigo ha sido notificado!'; }
                catch (e) { toast.error('Login exitoso, pero hubo un error al procesar la invitación.'); }
            }
            toast.success(successMessage, { icon: <CheckCircle className="text-green-500" /> });

            if (response.data.is_new_user) {
                // El backend indica que es un nuevo usuario y necesita completar el perfil
                setIsGoogleNewUser(true); // Activa el formulario para completar datos
                // El token ya está en localStorage, fetchAndSetUser puede ser llamado por checkUserStatusAndRedirect
                // o al montar el formulario de GoogleNewUser si es necesario para pre-rellenar datos.
                // Por ahora, solo activamos el flag. El usuario aún no está "completamente" logueado
                // hasta que complete estos datos.
                // No llamamos a checkUserStatusAndRedirect aquí porque queremos que llene el formulario.
                // Los datos del usuario (nombre, email) de Google podrían pre-llenarse si los obtienes de idinfo.
                const idToken = credentialResponse.credential;
                // Podrías decodificar el idToken aquí (usando jwt-decode o similar, ¡cuidado con la validación!)
                // para obtener el email y nombre y pre-llenar si el backend no los devuelve de /api/user-info/ en este punto.
                // Ejemplo (requiere librería como jwt-decode):
                // import { jwtDecode } from "jwt-decode";
                // const decoded: { email: string, name: string, given_name?: string, family_name?: string } = jwtDecode(idToken);
                // setEmail(decoded.email);
                // setNombre(decoded.name || `${decoded.given_name} ${decoded.family_name}`);
                setAcceptedTerms(false); // Resetear términos para este flujo
            } else {
                // Usuario de Google existente, proceder a la app
                await checkUserStatusAndRedirect(response.data.access);
            }
        } catch (error: any) {
            console.error("Error Google Login:", error.response?.data || error.message);
            toast.error(error.response?.data?.error || 'Error al iniciar sesión con Google.');
        } finally {
            setFormLoading(false);
        }
    };

    const handleGoogleError = () => {
        toast.error('El inicio de sesión con Google falló. Intenta de nuevo.');
        setFormLoading(false);
    };

    const handleBack = async () => { // Marcado como async si logout es async
        if (isRegistering && step === 2) {
            setStep(1);
            setAcceptedTerms(false); // Podrías querer resetearlo si vuelves al paso 1
        } else if (isRegistering && step === 1) {
            setIsRegistering(false);
            setAcceptedTerms(false);
        } else if (isResettingPassword) {
            setIsResettingPassword(false);
        } else if (isGoogleNewUser) {
            // Si un usuario de Google cancela la finalización del perfil, SÍ DEBERÍAS DESLOGUEARLO.
            toast.info('Finalización de perfil cancelada. Se ha cerrado la sesión.');
            await logout(); // Llama a la función logout del contexto
            setIsGoogleNewUser(false); // Desactiva el modo
            // No es necesario navigate('/auth') ya que logout lo gestiona o ya estamos en /auth
        }
        setPassword(''); // Limpia la contraseña en cualquier caso de "back"
        if (isResettingPassword) setEmail(''); // Limpia email solo si estaba en reset
    };

    // Si la autenticación inicial (del contexto) está cargando Y NO estamos en el flujo de GoogleNewUser
    if (authLoading && !isGoogleNewUser && !isAuthenticated) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50">
                <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
                <p className="mt-4 text-xl text-gray-700 font-semibold">Verificando tu sesión...</p>
            </div>
        );
    }
    // El useEffect de redirección se encargará si ya está autenticado.
    // Si no está autenticado y authLoading es false, se muestra el formulario.

    return (
        <div className="flex flex-col md:flex-row min-h-screen w-full bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 font-nunito antialiased overflow-hidden md:overflow-auto">
            {/* Panel Izquierdo: Ilustración (sin cambios) */}
            <div className="w-full md:w-1/2 flex flex-col items-center justify-start pt-10 md:pt-16 p-8 sm:p-12 lg:p-16 order-1 relative bg-transparent">
                <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: "easeOut" }} className="relative z-0 text-center flex flex-col items-center">
                    <motion.img src="/SVG/login.svg" alt="Ilustración Bienestar SENTI" className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl mb-6 md:mb-8 select-none pointer-events-none" initial={{ y: 0 }} animate={{ y: [-5, 5, -5] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }} />
                    <div className="hidden md:block">
                         <h1 className="text-2xl md:text-3xl font-bold text-gray-700 mb-3 leading-tight"> Tu camino hacia el <span className="text-blue-600">bienestar</span> empieza aquí. </h1>
                         <p className="text-base md:text-lg text-gray-500 font-light max-w-md"> Un espacio seguro y profesional para conectar con tu terapeuta y cuidar tu salud mental. </p>
                    </div>
                </motion.div>
            </div>

            {/* Panel Derecho: Formulario (sin cambios estructurales mayores, solo lógicos internos) */}
            <div className="w-full md:w-1/2 flex flex-col justify-center p-8 sm:p-12 lg:p-16 order-2 bg-white md:overflow-y-auto form-panel-scrollbar-hide relative -mt-24 md:mt-0 rounded-t-2xl md:rounded-t-none md:shadow-xl z-10">
                 <div className="w-full max-w-md mx-auto">
                    <div className="text-center mb-8 md:mb-10 pt-16 md:pt-0">
                        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }} className="inline-block mb-4">
                             <img src="/SVG/iconos/logo1.svg" alt="Logo de SENTI" className="w-16 h-16" />
                        </motion.div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
                            {isGoogleNewUser ? "Completa tu Perfil"
                                : isRegistering ? (step === 1 ? "Crea tu Cuenta" : "Último Paso")
                                : isResettingPassword ? "Recuperar Contraseña"
                                : "Accede a Senti"}
                        </h2>
                        <p className="text-sm text-gray-500 px-4">
                            {isGoogleNewUser ? "Solo necesitamos un par de datos más para continuar."
                                : isRegistering ? (step === 1 ? "Información básica para empezar tu camino." : "Define tu correo y contraseña de acceso.")
                                : isResettingPassword ? "Ingresa tu correo electrónico registrado."
                                : "Usa tu cuenta para continuar explorando Senti."}
                        </p>
                    </div>

                    <AnimatePresence mode="wait">
                        {isGoogleNewUser ? (
                             <motion.form key="google-new-user" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} onSubmit={handleAuthAction} className="space-y-5">
                                 <div className="relative">
                                    <label htmlFor="telefono-google" className="block text-sm font-semibold text-gray-600 mb-2">Teléfono<span className="text-red-500 ml-1">*</span></label>
                                    <PhoneInput country={'co'} value={telefono} onChange={handlePhoneChange} onlyCountries={allowedCountriesPhone} countryCodeEditable={false} containerClass="w-full phone-input-container" inputClass="form-input !w-full !py-3 !pr-4 !pl-[58px] !rounded-lg !text-base !border !border-gray-300 focus:!border-blue-500 focus:!ring-blue-500/20 focus:!ring-2 !outline-none !transition !duration-200 !ease-in-out !bg-white !shadow-sm" buttonClass="!bg-white !border !border-gray-300 !border-r-0 !rounded-l-lg hover:!bg-gray-50 !transition !duration-200" dropdownClass="!rounded-md !shadow-lg !border !border-gray-200 !bg-white" searchClass="!p-2 !m-2 !rounded-md !border !border-gray-200 focus:!border-blue-400 !outline-none" placeholder="Tu número de contacto" inputProps={{ id: 'telefono-google', required: true, name: 'telefono', 'aria-label': "Número de teléfono" }} />
                                </div>
                                <div className="relative">
                                    <label htmlFor="gender-google" className="block text-sm font-semibold text-gray-600 mb-2">Género<span className="text-red-500 ml-1">*</span></label>
                                    <div className="relative">
                                        <select id="gender-google" value={gender} onChange={handleGenderChange} required className="form-select appearance-none w-full py-3 px-4 rounded-lg text-base border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition duration-200 ease-in-out bg-white shadow-sm" aria-label="Género"> <option value="" disabled>Selecciona tu género</option> <option value="male">Masculino</option> <option value="female">Femenino</option> <option value="other">Otro</option> <option value="prefer_not_to_say">Prefiero no decirlo</option> </select>
                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400"><svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg></div>
                                    </div>
                                </div>
                                 {/* Considera añadir Nombre y Fecha de Nacimiento aquí si Google no los provee y son obligatorios */}
                                <div className="mt-4">
                                    <label className="flex items-center space-x-2 text-sm text-gray-600">
                                        <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out" />
                                        <span>Acepto los <a href="https://www.senti.lat/terminos-y-condiciones" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Términos y Condiciones</a> y la <a href="https://www.senti.lat/privacidad" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Política de Privacidad</a>.</span>
                                    </label>
                                </div>
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={formLoading || !acceptedTerms} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />} <span>{formLoading ? "Guardando..." : "Completar Perfil"}</span> </motion.button>
                                <div className="text-center mt-4"><button type="button" onClick={handleBack} disabled={formLoading} className="text-sm text-gray-500 hover:text-blue-600 transition disabled:opacity-50">Cancelar y cerrar sesión</button></div>
                            </motion.form>
                        ) : isResettingPassword ? (
                            <motion.form key="reset-password" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} onSubmit={handleAuthAction} className="space-y-5">
                                <InputField id="email-reset" label="Correo electrónico" type="email" value={email} onChange={handleEmailChange} placeholder="tu@correo.com" required icon={Mail}/>
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={formLoading} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> {formLoading && <Loader2 className="w-5 h-5 animate-spin" />} <span>{formLoading ? "Enviando..." : "Enviar Enlace de Recuperación"}</span> </motion.button>
                                <div className="text-center mt-6"><button type="button" onClick={handleBack} disabled={formLoading} className="text-sm text-gray-500 hover:text-blue-600 transition disabled:opacity-50">← Volver a Inicio de Sesión</button></div>
                            </motion.form>
                        ) : (
                            <motion.form key="auth-form" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} onSubmit={handleAuthAction} className="space-y-5">
                                {!isRegistering && ( // --- VISTA LOGIN ---
                                    <>
                                        <div className="pt-1 pb-3">
                                            <p className="text-sm font-semibold text-gray-600 mb-3 text-center">Inicia sesión rápidamente con Google</p>
                                            <div className="flex justify-center">{VITE_GOOGLE_CLIENT_ID ? (<motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}><GoogleLogin client_id={VITE_GOOGLE_CLIENT_ID} onSuccess={handleGoogleSuccess} onError={handleGoogleError} theme="outline" size="large" shape="pill" width="300px" logo_alignment="left" text="signin_with" useOneTap={false}/></motion.div>) : (<p className="text-xs text-red-500">ID de Cliente de Google no configurado.</p>)}</div>
                                        </div>
                                        <div className="my-4 flex items-center"><div className="flex-grow border-t border-gray-200"></div><span className="flex-shrink mx-4 text-xs text-gray-400 font-medium">O usa tu correo electrónico</span><div className="flex-grow border-t border-gray-200"></div></div>
                                        <InputField id="email" label="Correo electrónico" type="email" value={email} onChange={handleEmailChange} placeholder="tu@correo.com" required icon={Mail} autoComplete="email"/>
                                        <InputField id="password" label="Contraseña" type={showPassword ? "text" : "password"} value={password} onChange={handlePasswordChange} placeholder="Tu contraseña" required icon={Lock} autoComplete="current-password">
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors p-1" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                                        </InputField>
                                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={formLoading} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> {formLoading && <Loader2 className="w-5 h-5 animate-spin" />} <span>{formLoading ? "Entrando..." : "Iniciar Sesión"}</span> {!formLoading && <ArrowRight className="w-5 h-5 ml-1" />} </motion.button>
                                        <div className="text-center mt-4"><button type="button" onClick={() => { setIsResettingPassword(true); setIsRegistering(false); setStep(1); setEmail(''); setPassword(''); }} className="text-sm font-medium text-blue-600 hover:text-blue-500 hover:underline">¿Olvidaste tu contraseña?</button></div>
                                    </>
                                )}
                                {isRegistering && step === 1 && ( // --- VISTA REGISTRO PASO 1 ---
                                    <motion.div key="reg-step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-5">
                                        <InputField id="nombre" label="Nombre completo" value={nombre} onChange={handleNombreChange} placeholder="Cómo te llamas" required icon={User} autoComplete="name" />
                                        <div className="relative">
                                             <label htmlFor="telefono-reg" className="block text-sm font-semibold text-gray-600 mb-2">Teléfono<span className="text-red-500 ml-1">*</span></label>
                                             <PhoneInput country={'co'} value={telefono} onChange={handlePhoneChange} onlyCountries={allowedCountriesPhone} countryCodeEditable={false} containerClass="w-full phone-input-container" inputClass="form-input !w-full !py-3 !pr-4 !pl-[58px] !rounded-lg !text-base !border !border-gray-300 focus:!border-blue-500 focus:!ring-blue-500/20 focus:!ring-2 !outline-none !transition !duration-200 !ease-in-out !bg-white !shadow-sm" buttonClass="!bg-white !border !border-gray-300 !border-r-0 !rounded-l-lg hover:!bg-gray-50 !transition !duration-200" dropdownClass="!rounded-md !shadow-lg !border !border-gray-200 !bg-white" searchClass="!p-2 !m-2 !rounded-md !border !border-gray-200 focus:!border-blue-400 !outline-none" placeholder="Tu número de contacto" inputProps={{ id: 'telefono-reg', required: true, name: 'telefono', 'aria-label': "Número de teléfono", autoComplete:"tel" }}/>
                                        </div>
                                        <div className="relative">
                                            <label htmlFor="birthdate" className="block text-sm font-semibold text-gray-600 mb-2">Fecha de nacimiento<span className="text-red-500 ml-1">*</span></label>
                                            <div className="relative">
                                                <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
                                                <DatePicker id="birthdate" selected={birthdate} onChange={handleBirthdateChange} locale="es" dateFormat="dd 'de' MMMM 'de' yyyy" className="form-input w-full py-3 pl-11 pr-4 rounded-lg text-base border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition duration-200 ease-in-out bg-white shadow-sm" placeholderText="Selecciona tu fecha" maxDate={new Date(new Date().setFullYear(new Date().getFullYear() - 16))} minDate={new Date(new Date().setFullYear(new Date().getFullYear() - 100))} showYearDropdown showMonthDropdown dropdownMode="select" scrollableYearDropdown yearDropdownItemNumber={80} required aria-label="Fecha de nacimiento" autoComplete="bday" popperPlacement="bottom-start" calendarClassName="datepicker-custom-blue" dayClassName={(day) => "datepicker-day-blue"} todayButton="Hoy"/>
                                            </div>
                                        </div>
                                         <div className="relative">
                                            <label htmlFor="gender-reg" className="block text-sm font-semibold text-gray-600 mb-2">Género<span className="text-red-500 ml-1">*</span></label>
                                             <div className="relative">
                                                 <select id="gender-reg" value={gender} onChange={handleGenderChange} required className="form-select appearance-none w-full py-3 px-4 rounded-lg text-base border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition duration-200 ease-in-out bg-white shadow-sm" aria-label="Género" autoComplete="sex"> <option value="" disabled>Selecciona tu género</option> <option value="male">Masculino</option> <option value="female">Femenino</option> <option value="other">Otro</option> <option value="prefer_not_to_say">Prefiero no decirlo</option> </select>
                                                 <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400"><svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg></div>
                                             </div>
                                        </div>
                                        <div className="mt-4">
                                            <label className="flex items-center space-x-2 text-sm text-gray-600">
                                                <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out" />
                                                <span>Acepto los <a href="https://www.senti.lat/terminos-y-condiciones" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Términos y Condiciones</a> y la <a href="https://www.senti.lat/privacidad" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Política de Privacidad</a>.</span>
                                            </label>
                                        </div>
                                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={formLoading || !acceptedTerms} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> <span>{formLoading ? "Validando..." : "Siguiente"}</span> {!formLoading && <ArrowRight className="w-5 h-5 ml-1" />} </motion.button>
                                    </motion.div>
                                )}
                                {isRegistering && step === 2 && ( // --- VISTA REGISTRO PASO 2 ---
                                    <motion.div key="reg-step2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-5">
                                        <InputField id="email-reg" label="Correo electrónico" type="email" value={email} onChange={handleEmailChange} placeholder="tu@correo.com" required icon={Mail} autoComplete="email"/>
                                        <InputField id="password-reg" label="Crea tu Contraseña" type={showPassword ? "text" : "password"} value={password} onChange={handlePasswordChange} placeholder="Mínimo 8 caracteres" required icon={Lock} autoComplete="new-password">
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors p-1" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                                        </InputField>
                                        <p className="text-xs text-gray-500 text-center -mt-3">Asegúrate de que sea segura y fácil de recordar.</p>
                                         {/* El checkbox de términos se pide en el paso 1, ¿es necesario de nuevo aquí? Si sí, descomenta.
                                         Si no, el estado 'acceptedTerms' debe persistir desde el paso 1.
                                        <div className="mt-4">
                                            <label className="flex items-center space-x-2 text-sm text-gray-600">
                                                <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out" />
                                                <span>Reconfirmo la aceptación de los <a href="https://www.senti.lat/terminos-y-condiciones" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Términos</a> y <a href="https://www.senti.lat/privacidad" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Política de Privacidad</a>.</span>
                                            </label>
                                        </div>
                                        */}
                                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={formLoading || !acceptedTerms} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> {formLoading && <Loader2 className="w-5 h-5 animate-spin" />} <span>{formLoading ? "Registrando..." : "Finalizar Registro"}</span> {!formLoading && <CheckCircle className="w-5 h-5 ml-1" />} </motion.button>
                                    </motion.div>
                                )}
                                {isRegistering && (<div className="text-center mt-6"><button type="button" onClick={handleBack} disabled={formLoading} className="text-sm text-gray-500 hover:text-blue-600 transition disabled:opacity-50">← Volver {step === 1 ? 'a Inicio de Sesión' : 'al paso anterior'}</button></div>)}
                            </motion.form>
                        )}
                    </AnimatePresence>

                    {!isResettingPassword && !isGoogleNewUser && (
                         <div className="mt-8 text-center border-t border-gray-100 pt-6">
                            <p className="text-sm text-gray-600">
                                {isRegistering ? '¿Ya tienes una cuenta con nosotros?' : '¿Eres nuevo/a por aquí?'}
                                <button
                                    onClick={() => {
                                        setIsRegistering(!isRegistering);
                                        setStep(1); // Siempre volver al paso 1 del registro o al login
                                        setIsResettingPassword(false); // Salir de reset password
                                        // Limpiar campos al cambiar entre login/registro
                                        setEmail(''); setPassword(''); setNombre(''); setTelefono('');
                                        setBirthdate(null); setGender(''); setAcceptedTerms(false);
                                    }}
                                    disabled={formLoading}
                                    className="font-semibold text-blue-600 hover:text-blue-500 hover:underline ml-1 transition disabled:opacity-50"
                                >
                                    {isRegistering ? 'Inicia sesión aquí' : 'Regístrate ahora'}
                                </button>
                            </p>
                            <p className="text-sm text-gray-600 mt-3">
                                ¿Eres psicólogo/a?{' '}
                                <a href="/psychologist/auth" className="font-semibold text-blue-600 hover:text-blue-500 hover:underline transition">
                                    Accede al Portal de Profesionales
                                </a>
                            </p>
                        </div>
                    )}
                 </div>
            </div>

            <style jsx global>{`
                body { font-family: 'Nunito Sans', sans-serif; }
                .phone-input-container .react-tel-input .country-list { z-index: 100 !important; /* Aumentar z-index si es necesario */ }
                .react-datepicker-popper { z-index: 100 !important; /* Aumentar z-index para el calendario */ }
                .datepicker-custom-blue { font-family: inherit !important; border-radius: 0.6rem !important; border: 1px solid #cbd5e1 !important; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important; background-color: #fff !important; }
                .react-datepicker__header { background-color: #f8fafc !important; border-bottom: 1px solid #e2e8f0 !important; border-top-left-radius: 0.6rem !important; border-top-right-radius: 0.6rem !important; padding: 0.7rem 0.5rem 0.3rem !important; }
                .react-datepicker__current-month, .react-datepicker-year-header { color: #334155 !important; font-weight: 600 !important; font-size: 0.95rem !important; padding-bottom: 0.5rem; }
                .react-datepicker__day-name, .datepicker-day-blue { color: #64748b !important; width: 2.2rem !important; line-height: 2.2rem !important; margin: 0.18rem !important; font-size: 0.8rem !important; border-radius: 9999px !important; transition: background-color 0.2s ease-in-out, color 0.2s ease-in-out; }
                .react-datepicker__day--selected, .react-datepicker__day--keyboard-selected { background-color: #2563eb !important; color: white !important; font-weight: bold; }
                .datepicker-day-blue:hover:not(.react-datepicker__day--disabled) { background-color: #dbeafe !important; color: #1e40af !important; }
                .react-datepicker__day--disabled { color: #cbd5e1 !important; cursor: not-allowed !important; background-color: transparent !important; }
                .react-datepicker__day--today { font-weight: bold !important; border: 1px solid #93c5fd; }
                .react-datepicker__navigation { top: 0.8rem !important; }
                .react-datepicker__navigation--previous { border-right-color: #94a3b8 !important; left: 1rem !important; }
                .react-datepicker__navigation--next { border-left-color: #94a3b8 !important; right: 1rem !important; }
                .react-datepicker__navigation:hover *::before { border-color: #2563eb !important; }
                .react-datepicker__year-dropdown, .react-datepicker__month-dropdown { max-height: 15rem; overflow-y: auto; background-color: white; border-radius: 0.375rem; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border: 1px solid #e5e7eb; }
                .react-datepicker__year-option:hover, .react-datepicker__month-option:hover { background-color: #dbeafe !important; }
                .react-datepicker__year-option--selected_year, .react-datepicker__month-option--selected_month { background-color: #bfdbfe !important; font-weight: bold; color: #1e3a8a; }
                .react-datepicker__today-button { background: #f8fafc; border-top: 1px solid #e5e7eb; padding: 0.5rem; text-align: center; font-weight: bold; color: #2563eb; cursor: pointer; border-bottom-left-radius: 0.6rem; border-bottom-right-radius: 0.6rem; }
                .react-datepicker__today-button:hover { background: #dbeafe; }
                .form-panel-scrollbar-hide { scrollbar-width: none; -ms-overflow-style: none; }
                .form-panel-scrollbar-hide::-webkit-scrollbar { display: none; }
            `}</style>
        </div>
    );
};

export default Auth;