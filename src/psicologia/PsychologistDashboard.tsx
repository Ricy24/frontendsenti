import React, { useState, useEffect, useCallback, ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
    MessageCircle, Video, X, ChevronUp, ChevronDown, Edit, Save, User, Mail, Phone, Globe,
    Calendar as CalendarIcon, Briefcase, Award, Languages, CheckSquare, Image as ImageIcon, Loader2, Info, Users, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { AxiosError } from 'axios';
import EditPsychologistProfileModal from './EditPsychologistProfileModal';

// === Servicios API (sin cambios) ===
import api, {
    getUserInfo,
    getPsychologistProfile,
    updatePsychologistProfile,
    getSpecialties,
    getLanguages,
    getPsychologistPatients,
    fetchCalendarEvents,
    // getTherapyDetails, // Placeholder
} from '../services/api';

// === Componentes Internos (Asume que existen) ===
import ChatComponent from '../components/Chat/ChatComponent';

// === NUEVAS IMPORTACIONES ===
import SessionCompletedChallenges from './SessionCompleted'; // Ajusta la ruta si es necesario
import Modal from './moda'; // <-- NECESITAS UN COMPONENTE MODAL AQUÍ

// --- Tipos ---
interface TherapyMember {
    id: number;
    nombre: string;
    es_lider: boolean;
    is_psychologist?: boolean; // Add this line to match the expected type
}

interface PsychologistCalendarEvent {
    id: string;
    title: string;
    start_time: string;
    end_time: string;
    type: string;
    description: string;
    role: 'psychologist' | 'patient' | 'personal_user';
    patient?: { id: number; nombre: string; email: string; };
    psychologist?: { id: number; nombre: string; email: string; profile_pic: string | null; };
    terapia_id?: number;
    terapia_info?: string;
    get_type_display?: string;
    jitsi_meet_link?: string | null;
    purchase_used_id?: number | null;
}
interface Patient {
    id: string;
    name: string;
    next_appointments: { event_id: string; title: string; date: string; }[];
}
interface PsychologistUserData {
    id: number;
    nombre: string;
    email: string;
    profile_pic: string | null;
    telefono?: string;
    country?: string;
    gender?: string;
}
interface PsychologistProfileData {
    id: number;
    bio: string;
    years_experience: number;
    therapeutic_approach: string;
    offers_free_30min_session: boolean;
    specialties: { id: number; name: string }[];
    languages: { id: number; name: string }[];
}
interface Option { id: number; name: string; }


// --- Componentes Reutilizables (Sin cambios) ---
const InputField = React.memo(({ id, label, error, icon: Icon, ...props }: any) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <div className="relative rounded-md shadow-sm">
            {Icon && <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center"><Icon className="h-5 w-5 text-gray-400" aria-hidden="true" /></div>}
            <input id={id} {...props} className={`block w-full rounded-md border-gray-300 ${Icon ? 'pl-10' : 'pl-3'} pr-3 py-2 focus:border-teal-500 focus:ring-teal-500 sm:text-sm ${error ? 'border-red-500' : ''}`} />
        </div>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
));
const TextareaField = React.memo(({ id, label, error, ...props }: any) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <textarea id={id} {...props} className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm ${error ? 'border-red-500' : ''}`} />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
));
const CheckboxGroup = React.memo(({ label, name, options, selectedValues, onChange, error, required }: any) => (
    <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-gray-700">{label} {required && <span className="text-red-500">*</span>}</legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {options.map((option: Option) => (
                <div key={`${name}-${option.id}`} className="flex items-center">
                    <input id={`${name}-${option.id}`} name={name} type="checkbox" value={option.id} checked={(selectedValues || []).includes(option.id.toString())} onChange={onChange} className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500" />
                    <label htmlFor={`${name}-${option.id}`} className="ml-2 block text-sm text-gray-700">{option.name}</label>
                </div>
            ))}
        </div>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </fieldset>
));
// --- Fin Componentes Reutilizables ---


const PsychologistDashboard = () => {
    // --- Estados (Se añade selectedEventIdForChallenges) ---
    const [user, setUser] = useState<PsychologistUserData | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [psychologistProfile, setPsychologistProfile] = useState<PsychologistProfileData | null>(null);
    const [patientsList, setPatientsList] = useState<Patient[]>([]);
    const [appointments, setAppointments] = useState<PsychologistCalendarEvent[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [editFormData, setEditFormData] = useState<Partial<PsychologistUserData & PsychologistProfileData>>({});
    const [editProfilePicFile, setEditProfilePicFile] = useState<File | null>(null);
    const [editProfilePicPreview, setEditProfilePicPreview] = useState<string | null>(null);
    const [specialtyOptions, setSpecialtyOptions] = useState<Option[]>([]);
    const [languageOptions, setLanguageOptions] = useState<Option[]>([]);
    const [editSelectedSpecialties, setEditSelectedSpecialties] = useState<string[]>([]);
    const [editSelectedLanguages, setEditSelectedLanguages] = useState<string[]>([]);
    const [errors, setErrors] = useState<{ [key: string]: string | undefined }>({});
    const [activeChat, setActiveChat] = useState<string | null>(null);
    const [chatMembers, setChatMembers] = useState<TherapyMember[]>([]);
    const [isGroupTherapy, setIsGroupTherapy] = useState<boolean>(false);
    const [chatOpen, setChatOpen] = useState<boolean>(false);
    const currentUserId = parseInt(localStorage.getItem('userId') || '0');

    // === NUEVO ESTADO PARA EL MODAL DE RETOS ===
    const [selectedEventIdForChallenges, setSelectedEventIdForChallenges] = useState<string | null>(null);

    const baseApiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

    // --- Funciones (Sin cambios significativos, excepto la dependencia de getFullImageUrl) ---
    const getFullImageUrl = useCallback((path: string | null | undefined): string | null => {
        if (!path) return null;
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        if (path.startsWith('/')) {
            const cleanBase = baseApiUrl.endsWith('/') ? baseApiUrl.slice(0, -1) : baseApiUrl;
            return `${cleanBase}${path}`;
        }
        return null;
    }, [baseApiUrl]);

    // --- Datos Iniciales (Sin cambios) ---
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            setErrors({});
            try {
                const [userInfoRes, profileRes, specialtiesRes, languagesRes, calendarData, patientsRes] = await Promise.all([
                    getUserInfo(),
                    getPsychologistProfile(),
                    getSpecialties(),
                    getLanguages(),
                    fetchCalendarEvents(),
                    getPsychologistPatients()
                ]);

                setUser(userInfoRes);
                setPsychologistProfile(profileRes);
                setEditProfilePicPreview(getFullImageUrl(userInfoRes.profile_pic));
                setSpecialtyOptions(specialtiesRes);
                setLanguageOptions(languagesRes);

                if (calendarData && Array.isArray(calendarData.events)) {
                    const psychologistAppointments = calendarData.events.filter(
                        (event: PsychologistCalendarEvent) => event.role === 'psychologist'
                    );
                    psychologistAppointments.sort((a, b) =>
                        new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
                    );
                    setAppointments(psychologistAppointments);
                } else {
                    console.warn("Respuesta de fetchCalendarEvents no tiene el formato esperado:", calendarData);
                    setAppointments([]);
                }

                const fetchedPatients: Patient[] = patientsRes.patients || [];
                setPatientsList(fetchedPatients);

            } catch (err: any) {
                console.error('Error cargando datos del dashboard:', err);
                let specificError = "Error desconocido";
                 if (err.response?.config?.url?.includes('calendar/events')) specificError = "No se pudieron cargar las citas.";
                 else if (err.response?.config?.url?.includes('my-patients')) specificError = "No se pudieron cargar los pacientes.";
                 else if (err.response?.config?.url?.includes('profile/me')) specificError = "No se pudo cargar el perfil.";
                 setError(`No se pudieron cargar los datos: ${specificError} (${err.message || ''})`);
                 setUser(null);
                 setPsychologistProfile(null);
                 setAppointments([]);
                 setPatientsList([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [getFullImageUrl]);

    // --- Cargar detalles de terapia para chat (Sin cambios) ---
    useEffect(() => {
         if (activeChat) {
             const loadTherapyDetails = async () => {
                 try {
                    console.warn("getTherapyDetails no está implementado, usando datos simulados.");
                    const appointment = appointments.find(a => a.id === activeChat);
                    const members = [
                        { id: currentUserId, nombre: user?.nombre || 'Psicóloga' },
                        ...(appointment?.patient ? [{ id: appointment.patient.id, nombre: appointment.patient.nombre }] : [])
                    ];
                    setChatMembers(members);
                    setIsGroupTherapy(members.length > 2);
                 } catch (err) {
                     console.error('Error loading therapy details for chat:', err);
                     setChatMembers([]); setIsGroupTherapy(false);
                     handleError("No se pudo cargar la información del chat.");
                 }
             };
             loadTherapyDetails();
         } else {
             setChatMembers([]); setIsGroupTherapy(false);
         }
     }, [activeChat, currentUserId, user, appointments]); // Añadido 'appointments' como dependencia

    // --- Handlers Edición Perfil (Sin cambios) ---
    const handleEditToggle = useCallback(() => {
        if (!user || !psychologistProfile) return;
        if (!isEditing) {
            setEditFormData({
                nombre: user.nombre, telefono: user.telefono || '',
                country: user.country || '', gender: user.gender || '',
                bio: psychologistProfile.bio || '', years_experience: psychologistProfile.years_experience ?? 0,
                therapeutic_approach: psychologistProfile.therapeutic_approach || '',
                offers_free_30min_session: psychologistProfile.offers_free_30min_session || false,
            });
            setEditSelectedSpecialties(psychologistProfile.specialties?.map(s => s.id.toString()) || []);
            setEditSelectedLanguages(psychologistProfile.languages?.map(l => l.id.toString()) || []);
            setEditProfilePicFile(null);
            setEditProfilePicPreview(getFullImageUrl(user.profile_pic));
            setErrors({});
        }
        setIsEditing(!isEditing);
    }, [isEditing, user, psychologistProfile, getFullImageUrl]);

    const handleInputChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const checkedValue = isCheckbox ? (e.target as HTMLInputElement).checked : undefined;
        setEditFormData(prev => ({ ...prev, [name]: isCheckbox ? checkedValue : value }));
        setErrors(prev => ({ ...prev, [name]: undefined }));
    }, []);

     const handleEditCheckboxChange = (setter: React.Dispatch<React.SetStateAction<string[]>>) => useCallback((e: ChangeEvent<HTMLInputElement>) => {
         const { value, checked } = e.target;
         setter((prev = []) => checked ? [...prev, value] : prev.filter((item) => item !== value));
         const fieldName = e.target.name;
         setErrors(prev => ({ ...prev, [fieldName]: undefined }));
     }, [setter]);

    const handleEditSpecialtyChange = handleEditCheckboxChange(setEditSelectedSpecialties);
    const handleEditLanguageChange = handleEditCheckboxChange(setEditSelectedLanguages);

    const handleEditFileChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // Max 5MB
                setErrors(prev => ({ ...prev, profile_pic: 'La imagen es demasiado grande (máx 5MB).' }));
                setEditProfilePicFile(null); setEditProfilePicPreview(getFullImageUrl(user?.profile_pic));
                e.target.value = ''; return;
            }
            setEditProfilePicFile(file);
            const reader = new FileReader();
            reader.onloadend = () => { setEditProfilePicPreview(reader.result as string); };
            reader.readAsDataURL(file);
            setErrors((prev) => ({ ...prev, profile_pic: undefined }));
        } else {
            setEditProfilePicFile(null); setEditProfilePicPreview(getFullImageUrl(user?.profile_pic));
        }
    }, [user, getFullImageUrl]);

     const handleProfileUpdate = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !psychologistProfile) return;
        setLoading(true); setErrors({});
        const formData = new FormData();

        const appendIfChanged = (key: string, newValue: any, originalValue: any, isFile = false) => {
            if (isFile) { if (newValue) formData.append(key, newValue); }
            else if (newValue !== originalValue) { formData.append(key, newValue ?? ''); }
        };
        const appendM2MIfChanged = (key: string, newIds: string[], originalIds: string[]) => {
            const sortedNew = [...newIds].sort(); const sortedOriginal = [...originalIds].sort();
            if (JSON.stringify(sortedNew) !== JSON.stringify(sortedOriginal)) {
                sortedNew.forEach(id => formData.append(key, id));
                if (sortedNew.length === 0 && sortedOriginal.length > 0) formData.append(key, ''); // Clear m2m if needed
            }
        };

        appendIfChanged('nombre', editFormData.nombre, user.nombre);
        appendIfChanged('telefono', editFormData.telefono, user.telefono || '');
        appendIfChanged('country', editFormData.country, user.country || '');
        appendIfChanged('gender', editFormData.gender, user.gender || '');
        appendIfChanged('bio', editFormData.bio, psychologistProfile.bio || '');
        const yearsExpNum = Number(editFormData.years_experience);
        appendIfChanged('years_experience', isNaN(yearsExpNum) ? 0 : yearsExpNum, psychologistProfile.years_experience ?? 0);
        appendIfChanged('therapeutic_approach', editFormData.therapeutic_approach, psychologistProfile.therapeutic_approach || '');
        appendIfChanged('offers_free_30min_session', editFormData.offers_free_30min_session || false, psychologistProfile.offers_free_30min_session || false);
        appendIfChanged('profile_pic', editProfilePicFile, null, true);

        const originalSpecialtyIds = psychologistProfile.specialties?.map(s => s.id.toString()) || [];
        const originalLanguageIds = psychologistProfile.languages?.map(l => l.id.toString()) || [];
        appendM2MIfChanged('specialties', editSelectedSpecialties || [], originalSpecialtyIds);
        appendM2MIfChanged('languages', editSelectedLanguages || [], originalLanguageIds);

        let hasChanges = false; for (const _ of formData.entries()) { hasChanges = true; break; }
        if (!hasChanges) {
            toast.info("No se detectaron cambios para guardar.");
            setIsEditing(false); setLoading(false); return;
        }

        try {
            const updatedData = await updatePsychologistProfile(formData);
            setUser({
                 id: updatedData.profile.id, nombre: updatedData.profile.nombre, email: updatedData.profile.email,
                 profile_pic: updatedData.profile.profile_pic, telefono: updatedData.profile.telefono,
                 country: updatedData.profile.country, gender: updatedData.profile.gender,
            });
            setPsychologistProfile({
                id: updatedData.profile.id, bio: updatedData.profile.bio || '',
                years_experience: updatedData.profile.years_experience ?? 0,
                therapeutic_approach: updatedData.profile.therapeutic_approach || '',
                offers_free_30min_session: updatedData.profile.offers_free_30min_session || false,
                specialties: updatedData.profile.specialties || [], languages: updatedData.profile.languages || [],
            });
            setEditProfilePicPreview(getFullImageUrl(updatedData.profile.profile_pic));
            toast.success('Perfil actualizado exitosamente.');
            setIsEditing(false);
        } catch (error: any) {
            console.error('Error actualizando perfil:', error);
            if (error instanceof AxiosError && error.response?.data) {
                const backendErrors = error.response.data;
                const newErrors: { [key: string]: string | undefined } = {};
                for (const field in backendErrors) {
                    newErrors[field] = Array.isArray(backendErrors[field]) ? backendErrors[field].join(' ') : backendErrors[field];
                }
                setErrors(newErrors);
                const generalError = backendErrors.non_field_errors || backendErrors.detail || backendErrors.error || backendErrors.message;
                toast.error(generalError || 'Error al actualizar. Revisa los campos marcados.');
            } else {
                toast.error(`Ocurrió un error inesperado: ${error.message || 'Error desconocido'}`);
            }
        } finally {
            setLoading(false);
        }
    };

    // --- Handlers Chat/Meet (Sin cambios) ---
    const startMeetSession = async (eventId: string) => {
        const appointment = appointments.find(a => a.id === eventId);
        if (appointment?.jitsi_meet_link) { window.open(appointment.jitsi_meet_link, '_blank', 'noopener,noreferrer'); }
        else { toast.info("El enlace para la videollamada no está disponible aún o la sesión no es hoy."); }
    };
    const handleChatSelect = (eventId: string) => { setActiveChat(eventId); setChatOpen(true); };
    const handleCloseChat = () => { setActiveChat(null); setChatOpen(false); };
    const handleError = (errorMessage: string) => { console.error("Error en componente Chat:", errorMessage); toast.error(`Error en el chat: ${errorMessage}`); };

    // Función para manejar la actualización exitosa del perfil
    const handleProfileUpdated = async (updatedUser: PsychologistUserData, updatedProfile: PsychologistProfileData) => {
        try {
            if (!updatedUser) {
                console.error('Error: updatedUser is undefined');
                return;
            }

            // Actualizar el estado local con los nuevos datos
            setUser(prevUser => {
                // Si no hay usuario previo, crear uno con valores por defecto
                if (!prevUser) {
                    const baseUser: PsychologistUserData = {
                        id: 0,
                        nombre: '',
                        email: '',
                        profile_pic: null,
                        telefono: '',
                        country: '',
                        gender: ''
                    };
                    
                    // Combinar con los datos actualizados
                    return {
                        ...baseUser,
                        ...updatedUser,
                        profile_pic: updatedUser.profile_pic ?? null
                    };
                }
                
                // Si hay un usuario previo, actualizarlo con los nuevos datos
                return {
                    ...prevUser,
                    ...updatedUser,
                    // Asegurar que profile_pic nunca sea undefined
                    profile_pic: updatedUser.profile_pic ?? prevUser.profile_pic ?? null
                };
            });
            
            // Actualizar el perfil del psicólogo
            setPsychologistProfile(prevProfile => ({
                ...(prevProfile || {}),
                ...(updatedProfile || {})
            }));

            // Mostrar mensaje de éxito
            toast.success('Perfil actualizado correctamente', {
                position: 'top-right',
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        } catch (error) {
            console.error('Error updating profile state:', error);
            toast.error('Error al actualizar el perfil', {
                position: 'top-right',
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        }
    };

    // Función para abrir/cerrar el modal de edición
    const toggleEditModal = () => {
        setIsEditModalOpen(!isEditModalOpen);
    };

    // --- Renderizado ---
    if (loading && !user) return ( <div className="flex items-center justify-center h-screen bg-gradient-to-br from-teal-50 to-blue-50"> <Loader2 className="w-12 h-12 text-teal-600 animate-spin" /> <p className="ml-4 text-gray-600">Cargando datos...</p> </div> );
    if (error && !user) return ( <div className="flex items-center justify-center h-screen bg-red-50"> <div className="text-center p-8 bg-white rounded-lg shadow-md max-w-md"> <X className="w-12 h-12 text-red-500 mx-auto mb-4"/> <h2 className="text-xl font-semibold text-red-700 mb-2">Error al Cargar Datos</h2> <p className="text-gray-600">{error}</p> <button onClick={() => window.location.reload()} className="mt-6 px-5 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 transition-colors"> Intentar de nuevo </button> </div> </div> );
    if (!loading && (!user || !psychologistProfile)) return ( <div className="flex items-center justify-center h-screen bg-yellow-50"> <div className="text-center p-8 bg-white rounded-lg shadow-md max-w-md"> <Info className="w-12 h-12 text-yellow-500 mx-auto mb-4"/> <h2 className="text-xl font-semibold text-yellow-700 mb-2">Información Incompleta</h2> <p className="text-gray-600">No se pudo cargar toda la información necesaria. Contacta a soporte.</p> <button onClick={() => window.location.reload()} className="mt-6 px-5 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-50 transition-colors"> Recargar </button> </div> </div> );

    const profilePicUrl = getFullImageUrl(user.profile_pic);

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-indigo-50 p-4 md:p-8 relative">
            {/* Notificación Error */}
            {error && !loading && ( <div className="fixed top-5 right-5 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50 max-w-sm animate-fade-in-down"> <div className="flex justify-between items-center"> <div><p className="font-bold">Error</p><p className="text-sm">{error}</p></div> <button onClick={() => setError(null)} className="ml-4 text-red-500 hover:text-red-700"><X size={18} /></button> </div> </div> )}

            <div className="container mx-auto max-w-7xl">
                {/* Header */}
                <header className="text-center mb-10 md:mb-16">
                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800">¡Bienvenida, {user.nombre || 'Psicóloga'}!</h1>
                  <p className="text-lg text-gray-600 mt-2">Gestiona tu perfil, citas y pacientes.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Columna Izquierda: Perfil */}
                    <div className="lg:col-span-1 space-y-8">
                        <motion.section layout className="bg-white p-6 rounded-2xl shadow-lg relative overflow-hidden" transition={{ duration: 0.3 }}>
                             <AnimatePresence mode="wait">
                             {isEditing ? (
                                 <motion.form key="edit-form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} onSubmit={handleProfileUpdate} className="space-y-5" encType="multipart/form-data" noValidate>
                                     <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Editar Perfil</h2>
                                     <div> {/* Foto Perfil */}
                                         <label htmlFor="edit_profile_pic" className="block text-sm font-medium text-gray-700 mb-1.5">Foto</label>
                                         <div className="flex items-center gap-4">
                                             <img src={editProfilePicPreview || '/default-avatar.png'} alt="Vista previa" className="w-16 h-16 rounded-full object-cover border"/>
                                             <input id="edit_profile_pic" name="profile_pic" type="file" accept="image/png, image/jpeg, image/webp" onChange={handleEditFileChange} className={`block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 border rounded-lg p-1.5 ${errors.profile_pic ? 'border-red-400' : 'border-gray-300'}`} />
                                         </div>
                                         {errors.profile_pic && <p className="text-xs text-red-600 mt-1">{errors.profile_pic}</p>}
                                     </div>
                                     <InputField id="edit_nombre" name="nombre" label="Nombre" value={editFormData.nombre || ''} onChange={handleInputChange} icon={User} error={errors.nombre} required/>
                                     <InputField id="edit_telefono" name="telefono" label="Teléfono" type="tel" value={editFormData.telefono || ''} onChange={handleInputChange} icon={Phone} error={errors.telefono} />
                                     <TextareaField id="edit_bio" name="bio" label="Biografía" value={editFormData.bio || ''} onChange={handleInputChange} rows={4} error={errors.bio} maxLength={500}/>
                                     <InputField id="edit_years_experience" name="years_experience" label="Años Exp." type="number" value={editFormData.years_experience ?? ''} onChange={handleInputChange} min="0" max="70" icon={Briefcase} error={errors.years_experience}/>
                                     <InputField id="edit_therapeutic_approach" name="therapeutic_approach" label="Enfoque" value={editFormData.therapeutic_approach || ''} onChange={handleInputChange} icon={Award} error={errors.therapeutic_approach}/>
                                     <CheckboxGroup label="Especialidades" name="specialties" options={specialtyOptions || []} selectedValues={editSelectedSpecialties || []} onChange={handleEditSpecialtyChange} error={errors.specialties} required={false}/>
                                     <CheckboxGroup label="Idiomas" name="languages" options={languageOptions || []} selectedValues={editSelectedLanguages || []} onChange={handleEditLanguageChange} error={errors.languages} required={false}/>
                                     <div className="flex items-start mt-2"> {/* Checkbox Sesión Gratuita */}
                                         <div className="flex items-center h-5"> <input id="edit_offersFreeSession" name="offers_free_30min_session" type="checkbox" checked={editFormData.offers_free_30min_session || false} onChange={handleInputChange} className="focus:ring-teal-500 h-4 w-4 text-teal-600 border-gray-300 rounded"/> </div>
                                         <div className="ml-3 text-sm"> <label htmlFor="edit_offersFreeSession" className="font-medium text-gray-700">Ofrecer 1ª sesión 30 min gratis</label> </div>
                                         {errors.offers_free_30min_session && <p className="text-xs text-red-600 mt-1">{errors.offers_free_30min_session}</p>}
                                     </div>
                                     <div className="flex justify-end gap-3 pt-4 border-t mt-6"> {/* Botones Guardar/Cancelar */}
                                         <button type="button" onClick={handleEditToggle} disabled={loading} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50">Cancelar</button>
                                         <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed">
                                             {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save size={16}/>} Guardar
                                         </button>
                                     </div>
                                 </motion.form>
                             ) : (
                                 <motion.div key="view-profile" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.3 }}>
                                     <button onClick={toggleEditModal} className="absolute top-4 right-4 p-2 text-gray-500 hover:text-teal-600 hover:bg-teal-50 rounded-full transition-colors z-10" aria-label="Editar perfil"> <Edit size={20} /> </button>
                                     <div className="text-center mb-6"> {/* Vista Foto y Nombre */}
                                         <img src={profilePicUrl || '/default-avatar.png'} alt="Foto de perfil" className="w-28 h-28 md:w-32 md:h-32 rounded-full mx-auto mb-4 object-cover border-4 border-white shadow-md" onError={(e) => (e.currentTarget.src = '/default-avatar.png')}/>
                                         <h2 className="text-xl md:text-2xl font-bold text-gray-800">{user.nombre}</h2>
                                         <p className="text-gray-500 text-sm">{user.email}</p>
                                     </div>
                                     <div className="space-y-4 text-sm"> {/* Resto de detalles del perfil */}
                                         {psychologistProfile.bio && (<div> <h4 className="font-semibold text-gray-600 mb-1 flex items-center gap-1.5"><Info size={14}/> Bio</h4> <p className="text-gray-700 bg-gray-50 p-3 rounded-md">{psychologistProfile.bio}</p> </div>)}
                                         <div className="grid grid-cols-2 gap-4">
                                             <div> <h4 className="font-semibold text-gray-600 flex items-center gap-1.5"><Briefcase size={14}/> Exp.</h4> <p className="text-gray-700">{psychologistProfile.years_experience ?? 0} años</p> </div>
                                             {user.telefono && (<div> <h4 className="font-semibold text-gray-600 flex items-center gap-1.5"><Phone size={14}/> Teléfono</h4> <p className="text-gray-700">{user.telefono}</p> </div>)}
                                             {psychologistProfile.therapeutic_approach && (<div> <h4 className="font-semibold text-gray-600 flex items-center gap-1.5"><Award size={14}/> Enfoque</h4> <p className="text-gray-700">{psychologistProfile.therapeutic_approach}</p> </div>)}
                                              <div> <h4 className="font-semibold text-gray-600 flex items-center gap-1.5"><CheckSquare size={14}/> 1ª Gratis</h4> <p className="text-gray-700">{psychologistProfile.offers_free_30min_session ? 'Sí' : 'No'}</p> </div>
                                         </div>
                                         {psychologistProfile.specialties?.length > 0 && (<div> <h4 className="font-semibold text-gray-600 mb-1 flex items-center gap-1.5"><Award size={14}/> Especialidades</h4> <div className="flex flex-wrap gap-2"> {psychologistProfile.specialties.map((spec, idx) => (<span key={spec.id ?? idx} className="px-2.5 py-0.5 bg-teal-100 text-teal-800 text-xs font-medium rounded-full">{spec.name}</span>))} </div> </div>)}
                                         {psychologistProfile.languages?.length > 0 && (<div> <h4 className="font-semibold text-gray-600 mb-1 flex items-center gap-1.5"><Languages size={14}/> Idiomas</h4> <div className="flex flex-wrap gap-2"> {psychologistProfile.languages.map((lang, idx) => (<span key={lang.id ?? idx} className="px-2.5 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">{lang.name}</span>))} </div> </div>)}
                                     </div>
                                 </motion.div>
                             )}
                             </AnimatePresence>
                        </motion.section>
                    </div> {/* Fin Columna Izquierda */}

                    {/* Columna Derecha: Citas y Pacientes */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* === Card de Citas (MODIFICADO CON BOTÓN RETOS) === */}
                        <section className="bg-white p-6 rounded-2xl shadow-lg">
                          <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center gap-2"><Clock size={22}/> Próximas Citas</h2>
                          {appointments.length > 0 ? (
                            <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                              {appointments.map((apt, idx) => (
                                <div key={apt.id ?? idx} className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-sm border border-blue-100 hover:shadow-md transition-shadow duration-300">
                                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                                    <div className="flex-grow"> {/* Info Cita */}
                                      <h3 className="font-bold text-gray-800">{apt.title}</h3>
                                      <p className="text-sm text-gray-600 mt-1"> {new Date(apt.start_time).toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' })} </p>
                                      {apt.patient && ( <p className="text-sm text-gray-700 mt-1"> <User size={14} className="inline-block mr-1 align-middle" /> Paciente: {' '}{apt.patient.nombre || apt.patient.email} </p> )}
                                    </div>
                                    <div className="flex flex-shrink-0 flex-wrap gap-2"> {/* Botones Cita */}
                                      <button onClick={() => startMeetSession(apt.id)} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm flex items-center gap-1 transition-colors" title="Unirse a videollamada"> <Video size={16} /> Unirse </button>
                                      <button onClick={() => handleChatSelect(apt.id)} className="px-3 py-1.5 bg-teal-500 text-white rounded-lg hover:bg-teal-600 text-sm flex items-center gap-1 transition-colors" title="Abrir chat"> <MessageCircle size={16} /> Chat </button>
                                      {/* === NUEVO BOTÓN PARA VER RETOS === */}
                                      <button
                                        onClick={() => setSelectedEventIdForChallenges(apt.id)}
                                        className="px-3 py-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm flex items-center gap-1 transition-colors"
                                        title="Ver retos completados en esta sesión"
                                      >
                                        <CheckSquare size={16} /> Retos
                                      </button>
                                      {/* === FIN NUEVO BOTÓN === */}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (<div className="text-center py-10 text-gray-500">No hay próximas citas programadas.</div>)}
                        </section>
                        {/* === Fin Card de Citas === */}

                        {/* Card de Pacientes (Sin cambios) */}
                        <section className="bg-white p-6 rounded-2xl shadow-lg">
                          <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center gap-2"><Users size={22}/> Mis Pacientes ({patientsList.length})</h2>
                          {patientsList.length > 0 ? (
                            <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                              {patientsList.map((patient, idx) => (
                                <Link key={patient.id ?? idx} to={`/psychologist/patient/${patient.id}`} className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-100">
                                  <h3 className="font-semibold text-gray-800">{patient.name}</h3>
                                  {patient.next_appointments?.length > 0 ? (
                                    <p className="text-xs text-gray-500 mt-1">Próx. cita: {new Date(patient.next_appointments[0].date).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                                  ) : (<p className="text-xs text-gray-500 mt-1">Sin citas programadas</p>)}
                                </Link>
                              ))}
                            </div>
                          ) : (<div className="text-center py-10 text-gray-500">Aún no tienes pacientes asignados.</div>)}
                        </section>
                    </div> {/* Fin Columna Derecha */}
                </div>
            </div> {/* Fin container */}

            {/* Modal de edición de perfil */}
            {user && psychologistProfile && (
                <EditPsychologistProfileModal
                    isOpen={isEditModalOpen}
                    onClose={toggleEditModal}
                    user={user}
                    profile={psychologistProfile}
                    specialties={specialtyOptions}
                    languages={languageOptions}
                    onProfileUpdated={handleProfileUpdated}
                />
            )}

            {/* Panel de Chat Flotante */}
            {activeChat && user && psychologistProfile && (
                <div className={`fixed right-4 bottom-0 w-full max-w-md md:w-96 z-30 transition-transform duration-300 ease-out ${chatOpen ? 'translate-y-0' : 'translate-y-[calc(100%-4rem)] shadow-lg'}`}>
                    <div className="bg-teal-600 text-white p-3 rounded-t-lg flex justify-between items-center cursor-pointer shadow-md" onClick={() => setChatOpen(!chatOpen)}>
                        <div className="flex items-center gap-2">
                            <MessageCircle size={20} />
                            <h3 className="font-semibold text-sm">
                                {isGroupTherapy ? 'Chat Grupal' : chatMembers.find(m => m.id !== user?.id)?.nombre || 'Chat Paciente'}
                            </h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={(e) => { e.stopPropagation(); setChatOpen(!chatOpen); }} 
                                className="hover:bg-teal-700 p-1 rounded-full"
                            >
                                {chatOpen ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                            </button>
                            {chatOpen && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleCloseChat(); }} 
                                    className="hover:bg-teal-700 p-1 rounded-full"
                                >
                                    <X size={18} />
                                </button>
                            )}
                        </div>
                    </div>
                    <div className={`bg-white border border-gray-300 border-t-0 rounded-b-lg overflow-hidden transition-all duration-300 ease-out ${chatOpen ? 'max-h-[450px] p-4 shadow-xl' : 'max-h-0 p-0 border-0'}`}>
                        {chatOpen && (
                            chatMembers.length > 0 ? (
                                <ChatComponent 
                                    eventId={activeChat} 
                                    therapyMembers={chatMembers.map(m => ({
                                        ...m,
                                        is_psychologist: m.id === user.id
                                    }))} 
                                    isGroupTherapy={isGroupTherapy} 
                                    currentUserId={user.id} 
                                    onError={handleError} 
                                    maxHeight="380px" 
                                />
                            ) : (
                                <div className="text-center py-4 text-gray-500">Cargando chat...</div>
                            )
                        )}
                    </div>
                </div>
            )}

            {/* === MODAL PARA MOSTRAR RETOS COMPLETADOS === */}
            {selectedEventIdForChallenges && (
              <Modal
                isOpen={!!selectedEventIdForChallenges}
                onClose={() => setSelectedEventIdForChallenges(null)} // Cierra el modal reseteando el ID
                title="Retos Completados en la Sesión" // Título para el modal
              >
                {/* Renderiza el componente de retos, pasándole el ID y la función de cierre */}
                <SessionCompletedChallenges
                  eventId={selectedEventIdForChallenges}
                  onClose={() => setSelectedEventIdForChallenges(null)}
                />
              </Modal>
            )}
            {/* === FIN MODAL === */}

        </div> // Fin div principal
    );
};

export default PsychologistDashboard;

