// src/pages/Setup/components/SessionSetupModal.tsx
import React, { useState, useEffect, useMemo } from 'react'; // <-- Añadido useState, useEffect
import { motion } from 'framer-motion';
// Añadir iconos necesarios y Loader2
import { Calendar, ArrowRight, RefreshCw, User, Award, Languages, Info, Briefcase, Loader2 } from 'lucide-react';
import moment from 'moment';
// --- NUEVOS IMPORTS ---
import { fetchPsychologistPublicDetails } from '../../../services/api'; // Ajusta la ruta si es necesario
import { PsychologistPublic } from '../../../types/psychologist'; // Ajusta la ruta si es necesario

// Tipos existentes (Psychologist, AvailabilitySlot) - Sin cambios
interface Psychologist {
  id: number;
  nombre: string;
  // Añadir opcionalmente profile_pic si lo recibes en availableSlots para el placeholder
  profile_pic?: string | null;
}

interface AvailabilitySlot {
  psychologist: Psychologist;
  slots: string[];
}

// Helper para imagen (igual que en los otros componentes)
const baseApiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const getFullImageUrl = (path: string | null | undefined): string => {
    if (!path) return '/default-avatar.png';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/')) {
        const cleanBase = baseApiUrl.endsWith('/') ? baseApiUrl.slice(0, -1) : baseApiUrl;
        return `${cleanBase}${path}`;
    }
    return '/default-avatar.png'; // Fallback
};
// --- FIN HELPER ---


interface SessionSetupModalProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedTime: string;
  setSelectedTime: (time: string) => void;
  availableSlots: AvailabilitySlot[];
  selectedPsychologistId: string | null;
  setSelectedPsychologistId: (id: string | null) => void;
  onSchedule: () => void;
  onSkip: () => void;
  loading: boolean; // Loading del proceso de agendar
  loadingAvailability: boolean; // Loading de obtener slots
}

const SessionSetupModal = ({
  selectedDate,
  setSelectedDate,
  selectedTime,
  setSelectedTime,
  availableSlots,
  selectedPsychologistId,
  setSelectedPsychologistId,
  onSchedule,
  onSkip,
  loading, // Renombrado implícitamente a 'scheduleLoading' en el contexto
  loadingAvailability,
}: SessionSetupModalProps) => {

  // --- NUEVOS ESTADOS ---
  const [selectedPsychologistProfile, setSelectedPsychologistProfile] = useState<PsychologistPublic | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  // --- FIN NUEVOS ESTADOS ---

  // --- useMemo existentes ---
  const psychologists = useMemo(() => { // No necesita React.useMemo si React ya está importado
    if (!availableSlots || availableSlots.length === 0) return [];
    const uniquePsychologists = new Map<number, Psychologist>();
    availableSlots.forEach(slot => {
      if (!uniquePsychologists.has(slot.psychologist.id)) {
        // Guarda toda la info básica del psicólogo que viene en availableSlots
        uniquePsychologists.set(slot.psychologist.id, slot.psychologist);
      }
    });
    return Array.from(uniquePsychologists.values());
  }, [availableSlots]);

  const timeOptionsForSelectedPsychologist = useMemo(() => {
    if (!selectedPsychologistId || !availableSlots) return [];
    const slotData = availableSlots.find(
      (slot) => slot.psychologist.id === parseInt(selectedPsychologistId)
    );
    return slotData ? slotData.slots : [];
  }, [availableSlots, selectedPsychologistId]);
  // --- FIN useMemo existentes ---

  // --- NUEVO useEffect para cargar perfil ---
  useEffect(() => {
    const loadProfile = async (psychologistId: string) => {
        if (!psychologistId || isNaN(parseInt(psychologistId))) {
            setSelectedPsychologistProfile(null);
            return;
        }
        setLoadingProfile(true);
        setProfileError(null);
        setSelectedPsychologistProfile(null); // Limpia mientras carga
        try {
            const profileData = await fetchPsychologistPublicDetails(parseInt(psychologistId));
            setSelectedPsychologistProfile(profileData);
        } catch (err: any) {
            setProfileError(err.message || "No se pudo cargar el perfil de la psicóloga.");
            setSelectedPsychologistProfile(null);
        } finally {
            setLoadingProfile(false);
        }
    };

    if (selectedPsychologistId) {
        loadProfile(selectedPsychologistId);
    } else {
        setSelectedPsychologistProfile(null); // Limpia si no hay ID
        setProfileError(null);
    }
  }, [selectedPsychologistId]); // Depende solo del ID seleccionado
  // --- FIN NUEVO useEffect ---

  // Información básica del psicólogo seleccionado (para mostrar mientras carga el perfil completo)
  const basicSelectedPsyInfo = psychologists.find(p => p.id.toString() === selectedPsychologistId);

  return (
    <motion.div
      key="session-setup-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white/90 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6"
    >
      {/* --- AJUSTE TAMAÑO MODAL y overflow --- */}
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="relative bg-white p-6 rounded-2xl shadow-xl w-full max-w-3xl border border-gray-100 max-h-[90vh] overflow-y-auto custom-scrollbar" // Aumentado max-w y añadido overflow
      >
        {/* Título y Descripción (sin cambios) */}
        <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">Programa tu Sesión Inicial Gratuita</h3>
        <p className="text-xs sm:text-sm text-gray-500 mb-6">
          Elige fecha, psicóloga y hora para tu primera sesión de 30 minutos sin costo.
        </p>

        {/* --- CONTENEDOR FLEX --- */}
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">

          {/* Columna Izquierda: Formulario */}
          <div className="space-y-4 flex-grow md:w-2/3">
            {/* Selector de Fecha (sin cambios) */}
             <div>
               <label htmlFor="session-date" className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
               <input
                 id="session-date"
                 type="date"
                 value={selectedDate}
                 onChange={(e) => {
                   setSelectedDate(e.target.value);
                   setSelectedPsychologistId(null); // Resetea psicólogo y hora al cambiar fecha
                   setSelectedTime('');
                   setSelectedPsychologistProfile(null); // Limpia perfil
                   setProfileError(null);
                 }}
                 min={moment().format('YYYY-MM-DD')}
                 className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all disabled:bg-gray-100 text-sm sm:text-base"
                 disabled={loading || loadingAvailability}
               />
             </div>

            {/* Selectores Condicionales (Psicólogo y Hora) */}
            {selectedDate && (
              <>
                {/* Selector de Psicólogo (sin cambios lógicos, solo visuales si aplica) */}
                <div>
                  <label htmlFor="session-psychologist" className="block text-sm font-medium text-gray-700 mb-1">Psicóloga</label>
                  <select
                    id="session-psychologist"
                    value={selectedPsychologistId ?? ''}
                    onChange={(e) => {
                      setSelectedPsychologistId(e.target.value || null);
                      setSelectedTime(''); // Resetea hora al cambiar psicólogo
                      // El useEffect cargará el perfil
                    }}
                    className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all disabled:bg-gray-100 text-sm sm:text-base appearance-none"
                    disabled={loading || loadingAvailability || !selectedDate || psychologists.length === 0}
                  >
                    {/* ... options ... */}
                     <option value="" disabled> { loadingAvailability ? 'Cargando...' : !selectedDate ? 'Selecciona fecha' : psychologists.length === 0 ? 'No hay psicólogas' : 'Selecciona psicóloga'} </option>
                     {psychologists.map((psy) => ( <option key={psy.id} value={psy.id}> {psy.nombre} </option> ))}
                  </select>
                </div>

                {/* Selector de Hora (sin cambios lógicos, solo visuales si aplica) */}
                <div>
                  <label htmlFor="session-time" className="block text-sm font-medium text-gray-700 mb-1">Hora Disponible</label>
                  <select
                    id="session-time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full p-2.5 sm:p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none bg-white transition-all disabled:bg-gray-100 text-sm sm:text-base appearance-none"
                    disabled={loading || loadingAvailability || !selectedPsychologistId || timeOptionsForSelectedPsychologist.length === 0}
                  >
                    {/* ... options ... */}
                     <option value="" disabled> { loadingAvailability ? 'Cargando...' : !selectedDate ? 'Selecciona fecha' : !selectedPsychologistId ? 'Selecciona psicóloga' : timeOptionsForSelectedPsychologist.length === 0 ? 'No hay horarios' : 'Selecciona hora'} </option>
                     {timeOptionsForSelectedPsychologist.map((time) => ( <option key={time} value={time}> {time} </option> ))}
                  </select>
                   {/* Mensaje si no hay disponibilidad para la fecha */}
                  {selectedDate && !loadingAvailability && availableSlots.length === 0 && ( <p className="text-xs text-red-500 mt-1"> No hay disponibilidad para la sesión gratuita el {moment(selectedDate).format('DD/MM/YYYY')}. </p> )}
                </div>
              </>
            )}

            {/* Botones de Acción (sin cambios lógicos) */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-4 border-t border-gray-100 mt-4"> {/* Añadido mt-4 */}
              {/* Botón Programar */}
              <motion.button
                 whileHover={{ scale: 1.05 }}
                 whileTap={{ scale: 0.95 }}
                 onClick={onSchedule}
                 disabled={loading || loadingAvailability || !selectedDate || !selectedPsychologistId || !selectedTime}
                 className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm sm:text-base font-medium"
              >
                {loading ? <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />}
                Programar
              </motion.button>
              {/* Botón Saltar */}
              <motion.button
                 whileHover={{ scale: 1.05 }}
                 whileTap={{ scale: 0.95 }}
                 onClick={() => {
                     onSkip();
                     setSelectedPsychologistProfile(null); // Limpia perfil
                     setProfileError(null);
                 }}
                 className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors text-sm sm:text-base font-medium"
                 disabled={loading}
              >
                Saltar por ahora <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            </div>
          </div> {/* Fin Columna Izquierda: Formulario */}

          {/* --- Columna Derecha: Perfil Psicóloga --- */}
          {/* Mostrar solo si se ha seleccionado una fecha (para que el dropdown de psicólogas esté activo) */}
          {selectedDate && (
            <aside className="md:w-1/3 flex-shrink-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 p-4 rounded-lg border border-blue-100/80 shadow-sm mt-6 md:mt-0">
              <h3 className="text-base font-semibold text-gray-700 mb-4 border-b pb-2">Psicóloga Seleccionada</h3>
              {loadingProfile && (
                <div className="flex items-center justify-center py-10 text-gray-500">
                  <Loader2 className="w-6 h-6 animate-spin mr-2" />
                  Cargando perfil...
                </div>
              )}
              {profileError && !loadingProfile && (
                <div className="text-center py-10 text-red-600 bg-red-50/70 p-3 rounded-md text-sm">
                  <p>{profileError}</p>
                  {/* Mostrar info básica si existe aunque falle el perfil completo */}
                  {basicSelectedPsyInfo && (
                      <div className="mt-4 flex items-center gap-3 justify-center border-t pt-3">
                           <img src={getFullImageUrl(basicSelectedPsyInfo.profile_pic)} alt={`Foto de ${basicSelectedPsyInfo.nombre}`} className="w-10 h-10 rounded-full object-cover border border-white shadow" onError={(e) => { e.currentTarget.src = '/default-avatar.png'; }}/>
                           <p className="font-semibold text-gray-700 text-sm">{basicSelectedPsyInfo.nombre}</p>
                       </div>
                  )}
                </div>
              )}
              {!loadingProfile && !profileError && selectedPsychologistProfile && (
                // Renderizado del perfil completo (igual que en CalendarFormModal)
                <div className="space-y-3 text-sm">
                   <div className="flex items-center gap-3">
                     <img src={getFullImageUrl(selectedPsychologistProfile.profile_pic)} alt={`Foto de ${selectedPsychologistProfile.nombre}`} className="w-14 h-14 rounded-full object-cover border-2 border-white shadow" onError={(e) => { e.currentTarget.src = '/default-avatar.png'; }}/>
                     <div> <p className="font-bold text-gray-800">{selectedPsychologistProfile.nombre}</p> </div>
                   </div>
                   {selectedPsychologistProfile.profile?.bio && (<div> <h4 className="font-semibold text-gray-600 mb-1 flex items-center gap-1 text-xs uppercase"><Info size={12}/> Bio</h4> <p className="text-gray-700 bg-white/60 p-2 rounded text-xs">{selectedPsychologistProfile.profile.bio}</p> </div>)}
                   {selectedPsychologistProfile.profile?.specialties?.length > 0 && (<div> <h4 className="font-semibold text-gray-600 mb-1 flex items-center gap-1 text-xs uppercase"><Award size={12}/> Especialidades</h4> <div className="flex flex-wrap gap-1"> {selectedPsychologistProfile.profile.specialties.map(spec => (<span key={spec.name} className="px-1.5 py-0.5 bg-teal-100 text-teal-800 text-[10px] font-medium rounded-full">{spec.name}</span>))} </div> </div>)}
                   {selectedPsychologistProfile.profile?.languages?.length > 0 && (<div> <h4 className="font-semibold text-gray-600 mb-1 flex items-center gap-1 text-xs uppercase"><Languages size={12}/> Idiomas</h4> <div className="flex flex-wrap gap-1"> {selectedPsychologistProfile.profile.languages.map(lang => (<span key={lang.name} className="px-1.5 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-medium rounded-full">{lang.name}</span>))} </div> </div>)}
                   {selectedPsychologistProfile.profile?.years_experience !== null && (<p className="text-xs text-gray-600 pt-1"><Briefcase size={12} className="inline mr-1"/> {selectedPsychologistProfile.profile.years_experience} años de experiencia</p>)}
                   {selectedPsychologistProfile.profile?.therapeutic_approach && (<p className="text-xs text-gray-600"><Award size={12} className="inline mr-1"/> Enfoque: {selectedPsychologistProfile.profile.therapeutic_approach}</p>)}
                 </div>
              )}
              {/* Placeholder si no hay selección o si está cargando perfil inicial */}
              {!loadingProfile && !profileError && !selectedPsychologistProfile && basicSelectedPsyInfo && (
                 <div className="space-y-3 text-sm">
                     <div className="flex items-center gap-3">
                         <img src={getFullImageUrl(basicSelectedPsyInfo.profile_pic)} alt={`Foto de ${basicSelectedPsyInfo.nombre}`} className="w-14 h-14 rounded-full object-cover border-2 border-white shadow" onError={(e) => { e.currentTarget.src = '/default-avatar.png'; }}/>
                         <div> <p className="font-bold text-gray-800">{basicSelectedPsyInfo.nombre}</p> </div>
                     </div>
                     <p className="text-xs text-gray-500 italic text-center py-4">(Cargando detalles...)</p>
                 </div>
               )}
              {!selectedPsychologistId && !loadingAvailability && psychologists.length > 0 && (
                  <p className="text-xs text-gray-500 italic text-center py-10">Selecciona una psicóloga para ver su información.</p>
              )}
               {!selectedDate && (
                   <p className="text-xs text-gray-500 italic text-center py-10">Selecciona una fecha primero.</p>
               )}
            </aside>
          )}
          {/* --- FIN Columna Derecha --- */}

        </div> {/* --- FIN CONTENEDOR FLEX --- */}
      </motion.div>
    </motion.div>
  );
};

export default SessionSetupModal;