import React, { useState, useEffect, useCallback, memo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Phone, Mail, Lock, Loader2, Heart, UserPlus, LogIn, ArrowRight, Eye, EyeOff, Calendar as CalendarIcon, CheckCircle
} from 'lucide-react'; // Lucide icons still used elsewhere
import axios from 'axios';
import api from '../services/api';
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { acceptInvitation } from '../services/api';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import DatePicker, { registerLocale, setDefaultLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import es from 'date-fns/locale/es';

// --- Configuración ---
registerLocale('es', es);
setDefaultLocale('es');
const allowedCountriesPhone = ['co', 'mx', 'ar', 'pe', 'cl'];
const VITE_API_URL = import.meta.env.VITE_API_URL;
const VITE_GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const VITE_RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
if (!VITE_API_URL || !VITE_GOOGLE_CLIENT_ID || !VITE_RECAPTCHA_SITE_KEY) { console.error("Faltan variables de entorno esenciales."); }

// --- Componente InputField (Azul Frío) ---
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
    // --- Estados, Hooks, Efectos, Handlers, Funciones Auxiliares (Sin cambios lógicos) ---
    const [step, setStep] = useState(1);
    const [isRegistering, setIsRegistering] = useState(false);
    const [isResettingPassword, setIsResettingPassword] = useState(false);
    const [isGoogleNewUser, setIsGoogleNewUser] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [phoneCountryCode, setPhoneCountryCode] = useState('co');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [birthdate, setBirthdate] = useState(null);
    const [gender, setGender] = useState('');
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const navigate = useNavigate();
    const { executeRecaptcha } = useGoogleReCaptcha();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const invitationToken = queryParams.get('token');
    const inviteCode = queryParams.get('invite_code');
    useEffect(() => { if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect(); localStorage.removeItem('authToken'); localStorage.removeItem('refreshToken'); }, []);
    const handleNombreChange = useCallback((e) => setNombre(e.target.value), []);
    const handleEmailChange = useCallback((e) => setEmail(e.target.value), []);
    const handlePasswordChange = useCallback((e) => setPassword(e.target.value), []);
    const handlePhoneChange = useCallback((phone, countryData) => { setTelefono(phone); setPhoneCountryCode(countryData.countryCode || ''); }, []);
    const handleBirthdateChange = useCallback((date) => setBirthdate(date), []);
    const handleGenderChange = useCallback((e) => setGender(e.target.value), []);
    const getRecaptchaToken = async (action) => { if (!executeRecaptcha) { toast.error('reCAPTCHA no listo.'); return null; } try { const token = await executeRecaptcha(action); if (!token) { toast.error('Fallo reCAPTCHA.'); return null; } return token; } catch (error) { console.error("Error reCAPTCHA:", error); toast.error('Error reCAPTCHA.'); return null; } };
    const checkUserStatusAndRedirect = async (token) => { try { await new Promise(resolve => setTimeout(resolve, 300)); const { data } = await api.get('/api/user-info/', { headers: { Authorization: `Bearer ${token}` } }); if (data.is_psychologist) { toast.error('Acceso denegado.', { duration: 4000 }); localStorage.clear(); navigate('/auth'); return; } navigate(data.is_new_user ? '/setup' : '/dashboard'); } catch (error) { console.error("Error check user:", error.response || error); toast.error('Error verificando sesión.'); localStorage.clear(); navigate('/auth'); } };
    const handleAuthAction = async (e) => {
        e.preventDefault();
        const action = isRegistering ? (step === 1 ? 'register_step1' : 'register_final') : isResettingPassword ? 'password_reset' : isGoogleNewUser ? 'google_complete_profile' : 'login';
        // Validaciones ... (sin cambios)
        if (isResettingPassword && !email) { toast.error('Ingresa tu correo.'); return; }
        if (isRegistering && step === 1 && (!nombre || !telefono || !birthdate || !gender)) { toast.error('Completa todos los campos.'); return; }
        if (isRegistering && step === 1 && telefono.length < 8) { toast.error('Teléfono inválido.'); return; }
        if (isRegistering && step === 1) { const today = new Date(); const minBirthDate = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate()); if (!birthdate || birthdate > minBirthDate) { toast.error('Debes tener al menos 16 años.'); return; } if (!phoneCountryCode) { toast.error('Código de país no detectado.'); return; } }
        if (isRegistering && step === 2 && (!email || !password)) { toast.error('Ingresa correo y contraseña.'); return; }
        if (isRegistering && step === 2) { const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; if (!emailRegex.test(email.trim())) { toast.error('Correo inválido.'); return; } if (password.length < 8) { toast.error('Contraseña: mín 8 caracteres.'); return; } }
        if (!isRegistering && !isResettingPassword && !isGoogleNewUser && (!email || !password)) { toast.error('Ingresa correo y contraseña.'); return; }
        if (isGoogleNewUser && (!telefono || !gender)) { toast.error('Teléfono y género requeridos.'); return; }
        if (isGoogleNewUser && telefono.length < 8) { toast.error('Teléfono inválido.'); return; }
        if (isGoogleNewUser && !phoneCountryCode) { toast.error('Código de país no detectado.'); return; }
        // Fin Validaciones ...
        let recaptchaToken = null;
        if (!isGoogleNewUser) { recaptchaToken = await getRecaptchaToken(action); if (!recaptchaToken) return; }
        setLoading(true);
        try {
            // Lógica API ... (sin cambios)
            if (isResettingPassword) { await api.post('/api/emails/password-reset/request/', { email: email.trim().toLowerCase(), recaptcha_response: recaptchaToken }); toast.success('Enlace enviado.'); setEmail(''); setIsResettingPassword(false); }
            else if (isRegistering && step === 1) { setStep(2); }
            else if (isRegistering && step === 2) {
                const formData = new FormData();
                formData.append('nombre', nombre.trim()); formData.append('telefono', telefono); formData.append('email', email.trim().toLowerCase()); formData.append('password', password); formData.append('birthdate', birthdate?.toISOString().split('T')[0] || ''); formData.append('country', phoneCountryCode); formData.append('gender', gender); formData.append('recaptcha_response', recaptchaToken); if (invitationToken) formData.append('token', invitationToken);
                const response = await api.post('/api/register/', formData); localStorage.setItem('authToken', response.data.access); localStorage.setItem('refreshToken', response.data.refresh); let successMessage = '¡Registro completado!'; if (inviteCode) { try { await acceptInvitation(inviteCode); successMessage += ' ¡Amigo notificado!'; } catch (e) { toast.error('Registro OK, error invitación.'); } } toast.success(successMessage, { icon: <CheckCircle className="text-green-500"/>, duration: 4000 }); await checkUserStatusAndRedirect(response.data.access);
            }
            else if (!isRegistering && !isResettingPassword && !isGoogleNewUser) { const response = await api.post('/api/login/', { email: email.trim().toLowerCase(), password, recaptcha_response: recaptchaToken, token: invitationToken }); localStorage.setItem('authToken', response.data.access); localStorage.setItem('refreshToken', response.data.refresh); toast.success('¡Bienvenido/a!', { icon: <LogIn className="text-blue-500"/> }); await checkUserStatusAndRedirect(response.data.access); }
            else if (isGoogleNewUser) { const token = localStorage.getItem('authToken'); if (!token) { toast.error('Sesión expirada.'); navigate('/auth'); return; } await api.post('/api/users/update/', { telefono, gender, country: phoneCountryCode }, { headers: { Authorization: `Bearer ${token}` } }); toast.success('¡Perfil completado!', { icon: <CheckCircle className="text-green-500"/> }); await checkUserStatusAndRedirect(token); }
        } catch (error) { console.error(`Error en ${action}:`, error.response?.data); const errors = error.response?.data; let errorMessage = `Error durante ${isRegistering ? 'registro' : isResettingPassword ? 'recuperación' : 'inicio de sesión'}.`; if (typeof errors === 'object' && errors !== null) { errorMessage = Object.entries(errors).map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' '); } else if (typeof errors === 'string') { errorMessage = errors; } else if (error.response?.status === 401 && !isRegistering && !isResettingPassword) { errorMessage = 'Correo o contraseña incorrectos.' } toast.error(errorMessage, { duration: 5000 }); }
        finally { setLoading(false); }
    };
    const handleGoogleSuccess = async (credentialResponse) => { const recaptchaToken = await getRecaptchaToken('google_login'); if (!recaptchaToken) return; setLoading(true); try { const response = await api.post('/api/google-login/', { token: credentialResponse.credential, recaptcha_response: recaptchaToken, token_invitacion: invitationToken }); localStorage.setItem('authToken', response.data.access); localStorage.setItem('refreshToken', response.data.refresh); if (response.data.is_psychologist) { toast.error('Acceso denegado.', { duration: 4000 }); localStorage.clear(); setLoading(false); navigate('/auth'); return; } let successMessage = 'Login con Google exitoso'; if (inviteCode && response.data.is_new_user) { try { await acceptInvitation(inviteCode); successMessage += '. ¡Amigo notificado!'; } catch (e) { toast.error('Login OK, error invitación.'); } } toast.success(successMessage, { icon: <CheckCircle className="text-green-500"/> }); if (response.data.is_new_user) { setIsGoogleNewUser(true); setLoading(false); } else { await checkUserStatusAndRedirect(response.data.access); setLoading(false); } } catch (error) { console.error("Error Google Login:", error.response); toast.error(error.response?.data?.error || 'Error login Google.'); setLoading(false); } };
    const handleGoogleError = () => { toast.error('Login con Google falló.'); setLoading(false); };
    const handleBack = () => { if (isRegistering && step === 2) setStep(1); else if (isRegistering && step === 1) setIsRegistering(false); else if (isResettingPassword) setIsResettingPassword(false); else if (isGoogleNewUser) { localStorage.clear(); setIsGoogleNewUser(false); toast.info('Finalización cancelada.'); } setPassword(''); if (isResettingPassword) setEmail(''); };

    // --- Renderizado ---
    return (
        // Gradiente AZUL MUY CLARO
        <div className="flex flex-col md:flex-row min-h-screen w-full bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 font-nunito antialiased overflow-hidden md:overflow-auto">

            {/* Panel Izquierdo: Ilustración */}
            <div className="w-full md:w-1/2 flex flex-col items-center justify-start pt-10 md:pt-16 p-8 sm:p-12 lg:p-16 order-1 relative bg-transparent">
                <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: "easeOut" }} className="relative z-0 text-center flex flex-col items-center">
                    <motion.img src="/SVG/login.svg" alt="Ilustración Bienestar SENTI" className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl mb-6 md:mb-8 select-none pointer-events-none" initial={{ y: 0 }} animate={{ y: [-5, 5, -5] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }} />
                    <div className="hidden md:block">
                         <h1 className="text-2xl md:text-3xl font-bold text-gray-700 mb-3 leading-tight"> Tu camino hacia el <span className="text-blue-600">bienestar</span> empieza aquí. </h1>
                         <p className="text-base md:text-lg text-gray-500 font-light max-w-md"> Un espacio seguro y profesional para conectar con tu terapeuta y cuidar tu salud mental. </p>
                    </div>
                </motion.div>
            </div>

            {/* Panel Derecho: Formulario */}
            <div className="w-full md:w-1/2 flex flex-col justify-center p-8 sm:p-12 lg:p-16 order-2 bg-white md:overflow-y-auto form-panel-scrollbar-hide relative -mt-24 md:mt-0 rounded-t-2xl md:rounded-t-none md:shadow-xl z-10">
                 <div className="w-full max-w-md mx-auto">
                    <div className="text-center mb-8 md:mb-10 pt-16 md:pt-0">
                        {/* Reemplazo del icono por el LOGO */}
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
                            // Contenedor simple para el logo, sin fondo ni padding extra
                            className="inline-block mb-4"
                        >
                             {/* Logo SVG */}
                             <img
                                src="/SVG/iconos/logo1.svg" // Ruta desde la carpeta public
                                alt="Logo de SENTI"
                                className="w-16 h-16" // Ajusta el tamaño según necesites (ej: w-12 h-12, w-20 h-20)
                             />
                        </motion.div>
                        {/* FIN Reemplazo */}

                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2"> {isGoogleNewUser ? "Completa tu Perfil" : isRegistering ? (step === 1 ? "Crea tu Cuenta" : "Último Paso") : isResettingPassword ? "Recuperar Contraseña" : "Accede a Senti"} </h2>
                        <p className="text-sm text-gray-500 px-4"> {isGoogleNewUser ? "Solo necesitamos un par de datos más." : isRegistering ? (step === 1 ? "Información básica para empezar." : "Define tu correo y contraseña.") : isResettingPassword ? "Ingresa tu correo registrado." : "Usa tu cuenta para continuar."} </p>
                    </div>

                    {/* Formularios Dinámicos */}
                    <AnimatePresence mode="wait">
                         {/* --- FORMULARIO GOOGLE NEW USER --- */}
                        {isGoogleNewUser ? (
                             <motion.form key="google-new-user" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} onSubmit={handleAuthAction} className="space-y-5">
                                 {/* Inputs Teléfono y Género (Azul) */}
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
                                {/* Checkbox de aceptación de términos y condiciones */}
                                <div className="mt-4">
                                    <label className="flex items-center space-x-2 text-sm text-gray-600">
                                        <input
                                            type="checkbox"
                                            checked={acceptedTerms}
                                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                                            className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out"
                                        />
                                        <span>
                                            Acepto los <a href="https://www.senti.lat/terminos-y-condiciones" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Términos y Condiciones</a> y la <a href="https://www.senti.lat/privacidad" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Política de Privacidad</a>.
                                        </span>
                                    </label>
                                </div>
                                {/* Botón Azul */}
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={loading || !acceptedTerms} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />} <span>{loading ? "Guardando..." : "Completar Perfil"}</span> </motion.button>
                                <div className="text-center mt-4"><button type="button" onClick={handleBack} disabled={loading} className="text-sm text-gray-500 hover:text-blue-600 transition disabled:opacity-50">Cancelar</button></div>
                            </motion.form>
                        ) :
                        /* --- FORMULARIO RESET PASSWORD --- */
                        isResettingPassword ? (
                            <motion.form key="reset-password" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} onSubmit={handleAuthAction} className="space-y-5">
                                <InputField id="email-reset" label="Correo electrónico" type="email" value={email} onChange={handleEmailChange} placeholder="tu@correo.com" required icon={Mail}/>
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={loading} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> {loading && <Loader2 className="w-5 h-5 animate-spin" />} <span>{loading ? "Enviando..." : "Enviar Enlace"}</span> </motion.button>
                                <div className="text-center mt-6"><button type="button" onClick={handleBack} disabled={loading} className="text-sm text-gray-500 hover:text-blue-600 transition disabled:opacity-50">← Volver a Inicio</button></div>
                            </motion.form>
                        ) :
                        /* --- FORMULARIO LOGIN/REGISTER --- */
                        (
                            <motion.form key="auth-form" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} onSubmit={handleAuthAction} className="space-y-5">
                                {/* --- LOGIN VIEW --- */}
                                {!isRegistering && (
                                    <>
                                        <div className="pt-1 pb-3">
                                            <p className="text-sm font-semibold text-gray-600 mb-3 text-center">Inicia sesión rápidamente con Google</p>
                                            <div className="flex justify-center">{VITE_GOOGLE_CLIENT_ID ? (<motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}><GoogleLogin client_id={VITE_GOOGLE_CLIENT_ID} onSuccess={handleGoogleSuccess} onError={handleGoogleError} theme="outline" size="large" shape="pill" width="300px" logo_alignment="left" text="signin_with" useOneTap={false}/></motion.div>) : (<p className="text-xs text-red-500">Google Client ID no config.</p>)}</div>
                                        </div>
                                        <div className="my-4 flex items-center"><div className="flex-grow border-t border-gray-200"></div><span className="flex-shrink mx-4 text-xs text-gray-400 font-medium">O usa tu correo</span><div className="flex-grow border-t border-gray-200"></div></div>
                                        <InputField id="email" label="Correo electrónico" type="email" value={email} onChange={handleEmailChange} placeholder="tu@correo.com" required icon={Mail} autoComplete="email"/>
                                        <InputField id="password" label="Contraseña" type={showPassword ? "text" : "password"} value={password} onChange={handlePasswordChange} placeholder="Tu contraseña" required icon={Lock} autoComplete="current-password">
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors p-1" aria-label={showPassword ? "Ocultar" : "Mostrar"}>{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                                        </InputField>
                                         <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={loading} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> {loading && <Loader2 className="w-5 h-5 animate-spin" />} <span>{loading ? "Entrando..." : "Iniciar Sesión"}</span> {!loading && <ArrowRight className="w-5 h-5 ml-1" />} </motion.button>
                                        <div className="text-center mt-4"><button type="button" onClick={() => { setIsResettingPassword(true); setIsRegistering(false); }} className="text-sm font-medium text-blue-600 hover:text-blue-500 hover:underline">¿Olvidaste tu contraseña?</button></div>
                                    </>
                                )}
                                {/* --- REGISTER VIEW (Step 1) --- */}
                                {isRegistering && step === 1 && (
                                    <motion.div key="reg-step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-5">
                                        <InputField id="nombre" label="Nombre completo" value={nombre} onChange={handleNombreChange} placeholder="Cómo te llamas" required icon={User} />
                                        <div className="relative">
                                             <label htmlFor="telefono-reg" className="block text-sm font-semibold text-gray-600 mb-2">Teléfono<span className="text-red-500 ml-1">*</span></label>
                                             <PhoneInput country={'co'} value={telefono} onChange={handlePhoneChange} onlyCountries={allowedCountriesPhone} countryCodeEditable={false} containerClass="w-full phone-input-container" inputClass="form-input !w-full !py-3 !pr-4 !pl-[58px] !rounded-lg !text-base !border !border-gray-300 focus:!border-blue-500 focus:!ring-blue-500/20 focus:!ring-2 !outline-none !transition !duration-200 !ease-in-out !bg-white !shadow-sm" buttonClass="!bg-white !border !border-gray-300 !border-r-0 !rounded-l-lg hover:!bg-gray-50 !transition !duration-200" dropdownClass="!rounded-md !shadow-lg !border !border-gray-200 !bg-white" searchClass="!p-2 !m-2 !rounded-md !border !border-gray-200 focus:!border-blue-400 !outline-none" placeholder="Tu número de contacto" inputProps={{ id: 'telefono-reg', required: true, name: 'telefono', 'aria-label': "Número de teléfono" }}/>
                                        </div>
                                        <div className="relative">
                                            <label htmlFor="birthdate" className="block text-sm font-semibold text-gray-600 mb-2">Fecha de nacimiento<span className="text-red-500 ml-1">*</span></label>
                                            <div className="relative">
                                                <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
                                                <DatePicker id="birthdate" selected={birthdate} onChange={handleBirthdateChange} locale="es" dateFormat="dd 'de' MMMM 'de' yyyy" className="form-input w-full py-3 pl-11 pr-4 rounded-lg text-base border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition duration-200 ease-in-out bg-white shadow-sm" placeholderText="Selecciona tu fecha" maxDate={new Date(new Date().setFullYear(new Date().getFullYear() - 16))} minDate={new Date(new Date().setFullYear(new Date().getFullYear() - 100))} showYearDropdown showMonthDropdown dropdownMode="select" scrollableYearDropdown yearDropdownItemNumber={80} required aria-label="Fecha de nacimiento" autoComplete="bday" popperPlacement="bottom-start" calendarClassName="datepicker-custom-blue" dayClassName={() => "datepicker-day-blue"} todayButton="Hoy"/>
                                            </div>
                                        </div>
                                         <div className="relative">
                                            <label htmlFor="gender-reg" className="block text-sm font-semibold text-gray-600 mb-2">Género<span className="text-red-500 ml-1">*</span></label>
                                             <div className="relative">
                                                 <select id="gender-reg" value={gender} onChange={handleGenderChange} required className="form-select appearance-none w-full py-3 px-4 rounded-lg text-base border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition duration-200 ease-in-out bg-white shadow-sm" aria-label="Género"> <option value="" disabled>Selecciona tu género</option> <option value="male">Masculino</option> <option value="female">Femenino</option> <option value="other">Otro</option> <option value="prefer_not_to_say">Prefiero no decirlo</option> </select>
                                                 <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400"><svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg></div>
                                             </div>
                                        </div>
                                        {/* Checkbox de aceptación de términos y condiciones */}
                                        <div className="mt-4">
                                            <label className="flex items-center space-x-2 text-sm text-gray-600">
                                                <input
                                                    type="checkbox"
                                                    checked={acceptedTerms}
                                                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                                                    className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out"
                                                />
                                                <span>
                                                    Acepto los <a href="https://www.senti.lat/terminos-y-condiciones" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Términos y Condiciones</a> y la <a href="https://www.senti.lat/privacidad" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Política de Privacidad</a>.
                                                </span>
                                            </label>
                                        </div>
                                         <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={loading || !acceptedTerms} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> <span>{loading ? "Validando..." : "Siguiente"}</span> {!loading && <ArrowRight className="w-5 h-5 ml-1" />} </motion.button>
                                    </motion.div>
                                )}
                                {/* --- REGISTER VIEW (Step 2) --- */}
                                {isRegistering && step === 2 && (
                                    <motion.div key="reg-step2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-5">
                                        <InputField id="email-reg" label="Correo electrónico" type="email" value={email} onChange={handleEmailChange} placeholder="tu@correo.com" required icon={Mail} autoComplete="email"/>
                                        <InputField id="password-reg" label="Crea tu Contraseña" type={showPassword ? "text" : "password"} value={password} onChange={handlePasswordChange} placeholder="Mínimo 8 caracteres" required icon={Lock} autoComplete="new-password">
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors p-1" aria-label={showPassword ? "Ocultar" : "Mostrar"}>{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                                        </InputField>
                                        <p className="text-xs text-gray-500 text-center -mt-3">Asegúrate de que sea segura.</p>
                                        {/* Checkbox de aceptación de términos y condiciones */}
                                        <div className="mt-4">
                                            <label className="flex items-center space-x-2 text-sm text-gray-600">
                                                <input
                                                    type="checkbox"
                                                    checked={acceptedTerms}
                                                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                                                    className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out"
                                                />
                                                <span>
                                                    Acepto los <a href="https://www.senti.lat/terminos-y-condiciones" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Términos y Condiciones</a> y la <a href="https://www.senti.lat/privacidad" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Política de Privacidad</a>.
                                                </span>
                                            </label>
                                        </div>
                                         <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.99 }} type="submit" disabled={loading || !acceptedTerms} className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"> {loading && <Loader2 className="w-5 h-5 animate-spin" />} <span>{loading ? "Registrando..." : "Finalizar Registro"}</span> {!loading && <CheckCircle className="w-5 h-5 ml-1" />} </motion.button>
                                    </motion.div>
                                )}
                                {isRegistering && (<div className="text-center mt-6"><button type="button" onClick={handleBack} disabled={loading} className="text-sm text-gray-500 hover:text-blue-600 transition disabled:opacity-50">← Volver {step === 1 ? 'a Inicio' : 'atrás'}</button></div>)}
                            </motion.form>
                        )}
                    </AnimatePresence>

                     {/* Enlaces inferiores (Azul) */}
                    {!isResettingPassword && !isGoogleNewUser && (
                         <div className="mt-8 text-center border-t border-gray-100 pt-6">
                            <p className="text-sm text-gray-600"> {isRegistering ? '¿Ya tienes una cuenta?' : '¿Eres nuevo/a aquí?'} <button onClick={() => { setIsRegistering(!isRegistering); setStep(1); setIsResettingPassword(false); }} disabled={loading} className="font-semibold text-blue-600 hover:text-blue-500 hover:underline ml-1 transition disabled:opacity-50">{isRegistering ? 'Inicia sesión' : 'Regístrate'}</button> </p>
                            <p className="text-sm text-gray-600 mt-3"> ¿Eres psicólogo/a?{' '} <a href="/psychologist/auth" className="font-semibold text-blue-600 hover:text-blue-500 hover:underline transition">Portal de Profesionales</a> </p>
                        </div>
                    )}
                 </div>
            </div>

             {/* Estilos Globales (Azul DatePicker) */}
            <style jsx global>{`
                body { font-family: 'Nunito Sans', sans-serif; }
                .phone-input-container .react-tel-input .country-list { z-index: 100; }
                .datepicker-custom-blue { font-family: inherit !important; border-radius: 0.6rem !important; border: 1px solid #cbd5e1 !important; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important; background-color: #fff !important; }
                .react-datepicker__header { background-color: #f8fafc !important; border-bottom: 1px solid #e2e8f0 !important; border-top-left-radius: 0.6rem !important; border-top-right-radius: 0.6rem !important; padding: 0.7rem 0.5rem 0.3rem !important; }
                .react-datepicker__current-month, .react-datepicker-year-header { color: #334155 !important; font-weight: 600 !important; font-size: 0.95rem !important; padding-bottom: 0.5rem; }
                .react-datepicker__day-name, .datepicker-day-blue { color: #64748b !important; width: 2.2rem !important; line-height: 2.2rem !important; margin: 0.18rem !important; font-size: 0.8rem !important; border-radius: 9999px !important; transition: background-color 0.2s ease-in-out, color 0.2s ease-in-out; }
                .react-datepicker__day--selected, .react-datepicker__day--keyboard-selected { background-color: #2563eb !important; /* blue-600 */ color: white !important; font-weight: bold; }
                .datepicker-day-blue:hover { background-color: #dbeafe !important; /* blue-100 */ color: #1e40af !important; /* blue-800 */ }
                .react-datepicker__day--disabled { color: #cbd5e1 !important; cursor: not-allowed; }
                .react-datepicker__day--today { font-weight: bold !important; border: 1px solid #93c5fd; /* blue-300 */ }
                .react-datepicker__navigation { top: 0.8rem !important; }
                .react-datepicker__navigation--previous { border-right-color: #94a3b8 !important; left: 1rem !important; }
                .react-datepicker__navigation--next { border-left-color: #94a3b8 !important; right: 1rem !important; }
                .react-datepicker__navigation:hover *::before { border-color: #2563eb !important; /* blue-600 */ }
                .react-datepicker__year-dropdown, .react-datepicker__month-dropdown { max-height: 15rem; overflow-y: auto; background-color: white; border-radius: 0.375rem; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border: 1px solid #e5e7eb; }
                .react-datepicker__year-option:hover, .react-datepicker__month-option:hover { background-color: #dbeafe !important; /* blue-100 */ }
                .react-datepicker__year-option--selected_year, .react-datepicker__month-option--selected_month { background-color: #bfdbfe !important; /* blue-200 */ font-weight: bold; color: #1e3a8a; /* blue-900 */ }
                .react-datepicker__today-button { background: #f8fafc; border-top: 1px solid #e5e7eb; padding: 0.5rem; text-align: center; font-weight: bold; color: #2563eb; /* blue-600 */ cursor: pointer; border-bottom-left-radius: 0.6rem; border-bottom-right-radius: 0.6rem; }
                .react-datepicker__today-button:hover { background: #dbeafe; /* blue-100 */ }
                .form-panel-scrollbar-hide { scrollbar-width: none; -ms-overflow-style: none; }
                .form-panel-scrollbar-hide::-webkit-scrollbar { display: none; }
            `}</style>
        </div>
    );
};

export default Auth;