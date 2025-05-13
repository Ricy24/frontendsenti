// src/psicologia/PsychologistRegister.tsx
import React, { useState, useCallback, useEffect, ChangeEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, User, Loader2, Eye, EyeOff, Heart, UserPlus,
  BookOpen, Calendar, Phone, Globe, Award, Briefcase, Languages, Image as ImageIcon, CheckSquare
} from 'lucide-react';
import { registerPsychologist } from '../services/api'; // Asegúrate que la ruta es correcta
import toast from 'react-hot-toast';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { AxiosError } from 'axios';

// --- Variables de entorno ---
const VITE_API_URL = import.meta.env.VITE_API_URL;
const VITE_RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

if (!VITE_API_URL || !VITE_RECAPTCHA_SITE_KEY) {
  console.error('Error crítico: Faltan variables de entorno esenciales (VITE_API_URL, VITE_RECAPTCHA_SITE_KEY).');
}

// --- Tipos para Opciones ---
interface Option {
  id: number;
  name: string;
}

// --- Componente InputField ---
const InputFieldInner = (
  { id, label, type = 'text', value, onChange, placeholder, required, icon: Icon, error, children, className = '', ...props },
  ref
) => (
  <div className={`relative ${className}`}>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />}
      <input
        ref={ref}
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`form-input w-full py-2.5 rounded-lg text-base border ${
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200'
        } focus:ring-2 outline-none transition duration-200 bg-white shadow-sm ${Icon ? 'pl-10 pr-4' : 'px-4'}`}
        aria-label={label}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {children}
    </div>
    {error && <p id={`${id}-error`} className="text-xs text-red-600 mt-1">{error}</p>}
  </div>
);
const ForwardedInputField = React.forwardRef(InputFieldInner);
const InputField = React.memo(ForwardedInputField);
// InputField.displayName = 'InputField';

// --- Componente TextareaField ---
const TextareaField = React.memo(
  ({ id, label, value, onChange, placeholder, required, error, rows = 3, className = '', ...props }) => (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`form-textarea block w-full py-2.5 px-4 rounded-lg text-base border ${
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200'
        } focus:ring-2 outline-none transition duration-200 bg-white shadow-sm`}
        aria-label={label}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && <p id={`${id}-error`} className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
);
TextareaField.displayName = 'TextareaField';

// --- Componente CheckboxGroup ---
const CheckboxGroup = React.memo(
    ({ label, options, selectedValues, onChange, error, required }) => (
        <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                {label}
                {required && <span className="text-red-500">*</span>}
            </label>
            <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md p-3 bg-white">
                {options.length > 0 ? options.map((option) => (
                    <div key={option.id} className="flex items-center">
                        <input
                            id={`${label}-${option.id}`}
                            name={label}
                            type="checkbox"
                            value={option.id.toString()} // Asegurar que el valor sea string
                            checked={selectedValues.includes(option.id.toString())}
                            onChange={onChange}
                            className="h-4 w-4 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
                        />
                        <label htmlFor={`${label}-${option.id}`} className="ml-2 block text-sm text-gray-700">
                            {option.name}
                        </label>
                    </div>
                )) : <p className="text-xs text-gray-500">Cargando opciones...</p>}
            </div>
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
        </div>
    )
);
CheckboxGroup.displayName = 'CheckboxGroup';


// --- Componente Principal PsychologistRegister ---
const PsychologistRegister = () => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Estados para Usuario
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null);
  const [gender, setGender] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [country, setCountry] = useState('');
  const [telefono, setTelefono] = useState('');

  // Estados para PsychologistProfile
  const [bio, setBio] = useState('');
  const [yearsExperience, setYearsExperience] = useState<number | string>(''); // Permitir string para input number vacío
  const [therapeuticApproach, setTherapeuticApproach] = useState('');
  const [offersFreeSession, setOffersFreeSession] = useState(false);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);

  // Estados para opciones (cargar desde API)
  const [specialtyOptions, setSpecialtyOptions] = useState<Option[]>([]);
  const [languageOptions, setLanguageOptions] = useState<Option[]>([]);

  // Estados para errores de validación del backend
  const [errors, setErrors] = useState<any>({});


  const navigate = useNavigate();
  const { executeRecaptcha } = useGoogleReCaptcha();

  // --- Cargar Opciones (Simulado) ---
  useEffect(() => {
    const fetchOptions = async () => {
        try {
             setSpecialtyOptions([
               { id: 1, name: 'Ansiedad' }, { id: 2, name: 'Depresión' }, { id: 3, name: 'Terapia de pareja' },
               { id: 4, name: 'Trauma' }, { id: 5, name: 'Autoestima' },
             ]);
             setLanguageOptions([
               { id: 1, name: 'Español' }, { id: 2, name: 'Inglés' }, { id: 3, name: 'Portugués' },
             ]);
        } catch (error) {
             console.error("Error cargando opciones:", error);
             toast.error("No se pudieron cargar las opciones de perfil.");
        }
    };
    fetchOptions();
  }, []);

  // --- Handlers ---
  const handleNombreChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setNombre(e.target.value), []);
  const handleEmailChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value), []);
  const handlePasswordChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value), []);
  const handleConfirmPasswordChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value), []);
  const handleGenderChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => setGender(e.target.value), []);
  const handleBirthdateChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setBirthdate(e.target.value), []);
  const handleCountryChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setCountry(e.target.value.toUpperCase()), []); // A mayúsculas
  const handleTelefonoChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setTelefono(e.target.value), []);
  const handleBioChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => setBio(e.target.value), []);
  const handleYearsExperienceChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setYearsExperience(e.target.value === '' ? '' : parseInt(e.target.value, 10)), []); // Manejar vacío
  const handleApproachChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setTherapeuticApproach(e.target.value), []);
  const handleOffersFreeSessionChange = useCallback((e: ChangeEvent<HTMLInputElement>) => setOffersFreeSession(e.target.checked), []);

  const handleProfilePicChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // Validar tamaño aquí también
          setErrors(prev => ({...prev, profile_pic: 'La imagen es demasiado grande (máx 5MB).'}));
          setProfilePicFile(null);
          setProfilePicPreview(null);
          e.target.value = ''; // Limpiar input
          return;
      }
      setProfilePicFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setErrors((prev) => ({ ...prev, profile_pic: undefined }));
    } else {
      setProfilePicFile(null);
      setProfilePicPreview(null);
    }
  }, []);

 const handleCheckboxChange = (setter: React.Dispatch<React.SetStateAction<string[]>>) =>
    useCallback((e: ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        setter((prev) =>
            checked ? [...prev, value] : prev.filter((item) => item !== value)
        );
        // Limpiar error del campo al interactuar
        const fieldName = e.target.name; // Asumiendo name='specialties' o 'languages'
        setErrors(prev => ({...prev, [fieldName]: undefined}));
    }, [setter]);

  const handleSpecialtyChange = handleCheckboxChange(setSelectedSpecialties);
  const handleLanguageChange = handleCheckboxChange(setSelectedLanguages);

  // --- Handler Registro ---
  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    let formIsValid = true;
    const currentErrors = {};

    if (!nombre) currentErrors['nombre'] = 'Nombre es requerido';
    if (!email) currentErrors['email'] = 'Email es requerido';
    else if (!/\S+@\S+\.\S+/.test(email)) currentErrors['email'] = 'Email inválido'; // Validación básica
    if (!password) currentErrors['password'] = 'Contraseña es requerida';
    else if (password.length < 8) currentErrors['password'] = 'La contraseña debe tener al menos 8 caracteres';
    if (password !== confirmPassword) currentErrors['confirmPassword'] = 'Las contraseñas no coinciden';
    if (!profilePicFile) currentErrors['profile_pic'] = 'La foto de perfil es obligatoria';
    // Validación opcional años experiencia
    if (yearsExperience !== '' && (isNaN(Number(yearsExperience)) || Number(yearsExperience) < 0 || Number(yearsExperience) > 70)) {
        currentErrors['years_experience'] = 'Años de experiencia inválidos (0-70)';
    }


    if (Object.keys(currentErrors).length > 0) {
        setErrors(currentErrors);
        toast.error('Por favor, corrige los errores en el formulario.');
        return; // No continuar si hay errores frontend
    }

    // reCAPTCHA
    if (!executeRecaptcha) {
      toast.error('Verificación reCAPTCHA no está lista. Intenta de nuevo.');
      return;
    }
    let recaptchaToken;
    try {
      recaptchaToken = await executeRecaptcha('psychologist_register');
    } catch (error) {
      console.error('PsychologistRegister: Error generando reCAPTCHA:', error);
      toast.error('Error en la verificación de seguridad (reCAPTCHA).');
      setLoading(false); // Detener loading
      return;
    }
     if (!recaptchaToken) {
        toast.error('Fallo en la verificación de seguridad (reCAPTCHA).');
        setLoading(false); // Detener loading
        return;
     }

    setLoading(true);

    // Construir FormData
    const formData = new FormData();
    formData.append('nombre', nombre.trim());
    formData.append('email', email.trim().toLowerCase());
    formData.append('password', password);
    if (profilePicFile) formData.append('profile_pic', profilePicFile);
    formData.append('bio', bio.trim());
    // Asegurar que years_experience sea un número o 0 si está vacío
    formData.append('years_experience', (yearsExperience === '' ? 0 : yearsExperience).toString());
    formData.append('therapeutic_approach', therapeuticApproach.trim());
    formData.append('offers_free_30min_session', offersFreeSession.toString());
    formData.append('recaptcha_response', recaptchaToken);
    selectedSpecialties.forEach(id => formData.append('specialties', id));
    selectedLanguages.forEach(id => formData.append('languages', id));
    if (gender) formData.append('gender', gender);
    if (birthdate) formData.append('birthdate', birthdate);
    if (country) formData.append('country', country);
    if (telefono) formData.append('telefono', telefono.trim());

    try {
      const response = await registerPsychologist(formData);
      console.log('PsychologistRegister: Registration API success:', response);
      if (response.access && response.refresh) {
          localStorage.setItem('authToken', response.access);
          localStorage.setItem('refreshToken', response.refresh);
          toast.success('¡Registro exitoso! Bienvenida.');
          navigate('/psychologist');
      } else {
          toast.success(response.message || 'Registro completado.');
          navigate('/psychologist/auth');
      }
    } catch (error) {
        console.error('PsychologistRegister: Error en API register:', error);
        if (error instanceof AxiosError && error.response?.data) {
            const backendErrors = error.response.data;
             const newErrors = {};
             for (const field in backendErrors) {
                 // Ajustar nombres de campos si es necesario (ej: profile_pic -> profilePicFile)
                 const frontendField = field === 'profile_pic' ? 'profile_pic' : field;
                 newErrors[frontendField] = Array.isArray(backendErrors[field]) ? backendErrors[field].join(' ') : backendErrors[field];
             }
             setErrors(newErrors);
             const generalError = backendErrors.non_field_errors || backendErrors.detail || backendErrors.error;
             toast.error(generalError || 'Error en el registro. Revisa los campos marcados.');
        } else {
            toast.error('Ocurrió un error inesperado durante el registro.');
        }
    } finally {
      setLoading(false);
    }
  };


  // --- JSX ---
  return (
    // Contenedor principal
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-100 to-rose-100 flex items-center justify-center p-4 antialiased font-sans">
      {/* Contenedor del Card con animación */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-5xl bg-white rounded-xl shadow-xl overflow-hidden"
      >
        {/* Contenido interno del card */}
        <div className="w-full p-6 sm:p-10 lg:p-12">
            {/* Encabezado */}
            <div className="text-center mb-10">
               <motion.div
                 initial={{ scale: 0 }}
                 animate={{ scale: 1 }}
                 transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
                 className="inline-block p-3 bg-gradient-to-br from-pink-100 to-rose-200 rounded-full mb-4 shadow-inner"
               >
                 <UserPlus className="w-8 h-8 text-rose-600" />
               </motion.div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Crear Cuenta Profesional</h2>
              <p className="text-base text-gray-500">Completa tu perfil para unirte a SentiBien Pro.</p>
            </div>

            {/* Formulario */}
            <AnimatePresence mode="wait">
              <motion.form
                key="psychologist-register-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                onSubmit={handleRegister}
                className="space-y-6"
                encType="multipart/form-data"
                noValidate // Desactivar validación HTML nativa para usar la nuestra
              >
                {/* --- Sección Datos Personales --- */}
                <h3 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4">Datos Personales</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                    {/* Nombre */}
                    <InputField id="nombre" label="Nombre completo" type="text" value={nombre} onChange={handleNombreChange} placeholder="Tu nombre y apellido" required icon={User} autoComplete="name" error={errors.nombre} />
                    {/* Email */}
                    <InputField id="email" label="Correo electrónico profesional" type="email" value={email} onChange={handleEmailChange} placeholder="tu@correo.com" required icon={Mail} autoComplete="email" error={errors.email} />
                    {/* Password */}
                    <InputField id="password" label="Crear contraseña" type={showPassword ? 'text' : 'password'} value={password} onChange={handlePasswordChange} placeholder="Mínimo 8 caracteres" required icon={Lock} autoComplete="new-password" error={errors.password}>
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-pink-600 focus:outline-none" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </InputField>
                    {/* Confirm Password */}
                    <InputField id="confirmPassword" label="Confirmar contraseña" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={handleConfirmPasswordChange} placeholder="Repite tu contraseña" required icon={Lock} autoComplete="new-password" error={errors.confirmPassword}>
                       <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-pink-600 focus:outline-none" aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                       </button>
                    </InputField>
                    {/* Foto de Perfil */}
                    <div className="md:col-span-2">
                       <label htmlFor="profile_pic" className="block text-sm font-medium text-gray-700 mb-1.5">
                           Foto de Perfil <span className="text-red-500">*</span>
                       </label>
                       <div className="flex items-center gap-4">
                            {profilePicPreview && <img src={profilePicPreview} alt="Vista previa" className="w-16 h-16 rounded-full object-cover border"/>}
                           <input
                               id="profile_pic"
                               name="profile_pic" // Añadir name para mapeo de errores
                               type="file"
                               accept="image/png, image/jpeg, image/webp"
                               onChange={handleProfilePicChange}
                               required
                               className={`block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100 border rounded-lg p-1.5 ${errors.profile_pic ? 'border-red-400' : 'border-gray-300'}`}
                            />
                       </div>
                        {errors.profile_pic && <p className="text-xs text-red-600 mt-1">{errors.profile_pic}</p>}
                    </div>
                    {/* Teléfono */}
                     <InputField id="telefono" label="Teléfono (Opcional)" type="tel" value={telefono} onChange={handleTelefonoChange} placeholder="+123456789" icon={Phone} autoComplete="tel" error={errors.telefono} />
                    {/* Fecha Nacimiento */}
                    <InputField id="birthdate" label="Fecha de Nacimiento (Opcional)" type="date" value={birthdate} onChange={handleBirthdateChange} icon={Calendar} error={errors.birthdate} max={new Date().toISOString().split("T")[0]} /> {/* Max hoy */}
                    {/* Género */}
                    <div>
                         <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1.5">Género (Opcional)</label>
                         <select id="gender" name="gender" value={gender} onChange={handleGenderChange} className={`form-select w-full py-2.5 pl-3 pr-10 rounded-lg text-base border ${errors.gender ? 'border-red-400' : 'border-gray-300'} focus:border-rose-500 focus:ring-rose-200 focus:ring-1 outline-none transition bg-white shadow-sm appearance-none`}>
                            <option value="">Seleccionar...</option>
                            <option value="male">Masculino</option>
                            <option value="female">Femenino</option>
                            <option value="other">Otro</option>
                            <option value="prefer_not_to_say">Prefiero no decirlo</option>
                        </select>
                        {errors.gender && <p className="text-xs text-red-600 mt-1">{errors.gender}</p>}
                    </div>
                    {/* País */}
                    <InputField id="country" label="País (Código 2 letras, Opcional)" type="text" value={country} onChange={handleCountryChange} placeholder="Ej: ES, MX, US" maxLength={2} icon={Globe} error={errors.country} />
                </div>

                {/* --- Sección Perfil Profesional --- */}
                <h3 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4 mt-8">Perfil Profesional</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                     {/* Bio */}
                     <TextareaField id="bio" name="bio" label="Biografía Corta (Opcional)" value={bio} onChange={handleBioChange} placeholder="Describe brevemente tu enfoque y experiencia..." rows={4} maxLength={500} error={errors.bio} className="md:col-span-2"/>
                     {/* Años Experiencia */}
                     <InputField id="yearsExperience" name="years_experience" label="Años de Experiencia (Opcional)" type="number" value={yearsExperience} onChange={handleYearsExperienceChange} placeholder="0" min="0" max="70" icon={Briefcase} error={errors.years_experience}/>
                     {/* Enfoque */}
                     <InputField id="therapeuticApproach" name="therapeutic_approach" label="Enfoque Terapéutico Principal (Opcional)" type="text" value={therapeuticApproach} onChange={handleApproachChange} placeholder="Ej: Cognitivo-conductual, Humanista" icon={Award} error={errors.therapeutic_approach}/>
                    {/* Especialidades */}
                    <CheckboxGroup
                        label="Especialidades (Opcional)"
                        options={specialtyOptions}
                        selectedValues={selectedSpecialties}
                        onChange={handleSpecialtyChange}
                        error={errors.specialties}
                        required={false} // Hacer explícito que no es requerido
                     />
                    {/* Idiomas */}
                     <CheckboxGroup
                         label="Idiomas (Opcional)"
                         options={languageOptions}
                         selectedValues={selectedLanguages}
                         onChange={handleLanguageChange}
                         error={errors.languages}
                         required={false} // Hacer explícito que no es requerido
                      />
                    {/* Sesión Gratuita */}
                    <div className="md:col-span-2 flex items-start mt-2">
                        <div className="flex items-center h-5">
                            <input
                                id="offersFreeSession"
                                name="offers_free_30min_session" // Coincidir con el serializer
                                type="checkbox"
                                checked={offersFreeSession}
                                onChange={handleOffersFreeSessionChange}
                                className="focus:ring-rose-500 h-4 w-4 text-rose-600 border-gray-300 rounded"
                            />
                        </div>
                        <div className="ml-3 text-sm">
                            <label htmlFor="offersFreeSession" className="font-medium text-gray-700">Ofrecer sesión inicial gratuita de 30 min (Opcional)</label>
                            <p className="text-xs text-gray-500">Marca si deseas ofrecer esta opción a nuevos pacientes.</p>
                        </div>
                         {errors.offers_free_30min_session && <p className="text-xs text-red-600 mt-1">{errors.offers_free_30min_session}</p>}
                    </div>
                 </div>

                {/* Botón de Registro */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={true} // Botón habilitado temporalmente
                  className="w-full mt-8 py-3 px-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-400"
                >
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  <span>{loading ? 'Registrando...' : 'Crear Cuenta Profesional'}</span>
                </motion.button>
              </motion.form>
            </AnimatePresence>

            {/* Enlace a Login */}
            <div className="mt-8 text-center">
               <p className="text-sm text-gray-600">
                 ¿Ya tienes una cuenta profesional?{' '}
                 <Link to="/psychologist/auth" className="font-semibold text-rose-600 hover:underline transition">
                   Inicia sesión aquí
                 </Link>
               </p>
            </div>
        {/* Cierre del contenido interno (div className="w-full p-6...") */}
        </div>
      {/* Cierre del motion.div contenedor (div className="w-full max-w-5xl...") */}
      </motion.div>
    {/* Cierre del div principal (div className="min-h-screen...") */}
    </div>
  );
};

export default PsychologistRegister;