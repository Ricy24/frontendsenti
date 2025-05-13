// src/pages/calendar/components/CalendarFormModal.tsx
import React, { useState, useEffect } from 'react';
import { X, Loader2, User, Award, Languages, Info, Briefcase, Calendar, Clock, ChevronDown } from 'lucide-react';
import moment from 'moment';
import { Therapy } from '../types/therapy.types';
import { AvailabilitySlot, FormData } from '../types/calendar.types';
import { fetchPsychologistPublicDetails } from '../../../services/api';
import { PsychologistPublic } from '../../../types/psychologist';

// Helper de Imagen (sin cambios)
const baseApiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const getFullImageUrl = (path: string | null | undefined): string => {
    // ... (código sin cambios)
    if (!path) return '/default-avatar.png';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/')) {
        const cleanBase = baseApiUrl.endsWith('/') ? baseApiUrl.slice(0, -1) : baseApiUrl;
        return `${cleanBase}${path}`;
    }
    return '/default-avatar.png';
};

interface CalendarFormModalProps {
  showForm: boolean;
  setShowForm: (show: boolean) => void;
  formType: 'therapy' | 'free' | 'personal';
  isEditing: boolean;
  formData: FormData;
  setFormData: (formData: FormData) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  availableSlots: AvailabilitySlot[];
  terapias: Therapy[];
  error: string | null;
  loading: boolean;
  handleFormSubmit: (e: React.FormEvent) => void;
  handleDeleteEvent?: (id: string) => void;
  selectedEventId?: string;
  fetchAvailability: (date: string) => void;
}

const CalendarFormModal: React.FC<CalendarFormModalProps> = ({
  showForm,
  setShowForm,
  formType,
  isEditing,
  formData,
  setFormData,
  selectedDate,
  setSelectedDate,
  availableSlots,
  terapias,
  error,
  loading: formLoading,
  handleFormSubmit,
  handleDeleteEvent,
  selectedEventId,
  fetchAvailability,
}) => {
  // ... (useState, useEffects, handleCloseModal, etc. sin cambios) ...
  const [selectedPsychologistProfile, setSelectedPsychologistProfile] = useState<PsychologistPublic | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [modalOpacity, setModalOpacity] = useState<number>(0);

  // Efecto para animar la entrada del modal
  useEffect(() => {
    if (showForm) {
      const timer = setTimeout(() => setModalOpacity(1), 10);
      return () => clearTimeout(timer);
    } else {
      setModalOpacity(0);
    }
  }, [showForm]);

  // Efecto para cargar detalles del psicólogo
  useEffect(() => {
    const loadProfile = async (psychologistId: string) => {
      if (!psychologistId || isNaN(parseInt(psychologistId))) {
          setSelectedPsychologistProfile(null);
          return;
      }
      setLoadingProfile(true);
      setProfileError(null);
      setSelectedPsychologistProfile(null);
      try {
        const profileData = await fetchPsychologistPublicDetails(parseInt(psychologistId));
        setSelectedPsychologistProfile(profileData);
      } catch (err: any) {
        setProfileError(err.message || "No se pudo cargar el perfil.");
        setSelectedPsychologistProfile(null);
      } finally {
        setLoadingProfile(false);
      }
    };

    if ((formType === 'therapy' || formType === 'free') && formData.psychologist_id) {
        loadProfile(formData.psychologist_id);
    } else {
        setSelectedPsychologistProfile(null);
        setProfileError(null);
    }
  }, [formData.psychologist_id, formType]);

  // Función de cierre con animación
  const handleCloseModal = () => {
    setModalOpacity(0);
    setTimeout(() => {
      setShowForm(false);
      setFormData({ title: '', start_time: '', end_time: '', type: 'personal', description: '', terapia_id: '', psychologist_id: '' });
      setSelectedPsychologistProfile(null);
      setProfileError(null);
    }, 300);
  };

  // Info básica del psicólogo
  const basicSelectedPsyInfo = availableSlots.find(
    slot => slot.psychologist.id.toString() === formData.psychologist_id
  )?.psychologist;

  // Título del modal
  const formTitle = isEditing
    ? 'Editar Evento'
    : formType === 'therapy'
    ? 'Agendar Sesión de Terapia'
    : formType === 'free'
    ? 'Agendar Sesión Gratuita'
    : 'Crear Evento Personal';

  // No renderizar nada si showForm es false
  if (!showForm && modalOpacity === 0) return null;


  return (
    // Overlay con transición
    <div
      className={`fixed inset-0 bg-slate-800/40 backdrop-blur-sm flex items-center justify-center z-[999999] p-4 transition-opacity duration-300 ease-out ${modalOpacity === 1 ? 'opacity-100' : 'opacity-0'}`}
      onClick={handleCloseModal}
      aria-modal="true"
      role="dialog"
    >
      {/* Contenedor del Modal con transición */}
      <div
        className={`relative bg-white rounded-lg shadow-xl w-full max-w-4xl border border-slate-100 max-h-[90vh] overflow-hidden transition-all duration-300 ease-out flex flex-col transform ${modalOpacity === 1 ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del Modal */}
        <div className="flex-shrink-0 bg-slate-50 text-slate-800 p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-medium">{formTitle}</h2>
          <button
            onClick={handleCloseModal}
            className="text-slate-400 hover:text-slate-600 transition-colors rounded-full p-1.5 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo del Modal (Scrollable) */}
        <div className="flex-grow p-5 overflow-y-auto custom-scrollbar">
          {/* Mensaje de Error */}
          {error && (
             <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-400 text-red-800 text-sm rounded-r-md flex items-start shadow-sm">
               <Info className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5 text-red-600" />
               <span>{error}</span>
             </div>
          )}

          {/* Contenedor Principal (Formulario y Perfil) */}
          <div className="flex flex-col lg:flex-row gap-6">

            {/* Columna Izquierda: Formulario */}
            <form onSubmit={handleFormSubmit} id="appointment-form" className="space-y-4 lg:w-3/5 flex-grow">
              {/* --- Campos del Formulario --- */}

              {/* Campo: Título (Solo Personal) */}
              {formType === 'personal' && (
                 <div>
                   <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1.5">Título del Evento</label>
                   <input id="title" type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full p-2.5 border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all duration-200 text-sm placeholder-slate-400" placeholder="Ej. Reunión equipo, Cita médica" required />
                 </div>
              )}

              {/* Campos para Terapia o Sesión Gratuita */}
              {(formType === 'therapy' || formType === 'free') && (
                <>
                  {/* Campo: Terapia Asociada */}
                  <div>
                    {/* // <-- CAMBIO: Texto de la etiqueta ajustado ligeramente */}
                    <label htmlFor="terapia_id" className="block text-sm font-medium text-slate-700 mb-1.5">
                       {formType === 'therapy' ? 'Asociar a Terapia (Opcional)' : 'Terapia (Opcional)'}
                    </label>
                    <div className="relative">
                      <select
                        id="terapia_id"
                        value={formData.terapia_id} // El valor "" se seleccionará si formData.terapia_id es "" o null
                        onChange={(e) => setFormData({ ...formData, terapia_id: e.target.value })}
                        className="w-full p-2.5 pr-8 border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all duration-200 text-sm appearance-none"
                        // required={formType === 'therapy'} // <-- CAMBIO: Eliminado 'required' para tipo 'therapy'
                      >
                        {/* // <-- CAMBIO: Opción explícita para no asociar / usar crédito genérico */}
                        <option value="">
                           -- Ninguna (Usar sesión individual genérica) --
                        </option>
                        {/* Mapeo de terapias existentes */}
                        {terapias.map((terapia) => (
                          <option key={terapia.id} value={terapia.id}>
                             {/* Muestra ID y tipo/nombre para claridad */}
                             Terapia #{terapia.id} ({terapia.tipo}{terapia.nombre_familia ? ` - ${terapia.nombre_familia}` : ''})
                          </option>
                        ))}
                        {/* Mensaje si no hay terapias activas */}
                        {terapias.length === 0 && <option value="" disabled>No tienes terapias activas</option>}
                      </select>
                      {/* Flecha Dropdown */}
                      <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-400">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                    {/* // <-- CAMBIO: Ayuda contextual opcional */}
                    {formType === 'therapy' && (
                        <p className="text-xs text-slate-500 mt-1.5">
                            Selecciona una terapia si quieres usar créditos específicos de esa terapia. Déjalo en blanco para usar créditos individuales genéricos.
                        </p>
                    )}
                  </div>

                  {/* Campo: Fecha (sin cambios) */}
                  <div>
                    <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-1.5">Fecha de la Sesión</label>
                    <div className="relative flex items-center">
                       <span className="absolute left-3 text-slate-400 pointer-events-none"> <Calendar className="w-4 h-4"/> </span>
                      <input id="date" type="date" value={selectedDate} onChange={(e) => { setSelectedDate(e.target.value); setFormData({ ...formData, start_time: '', psychologist_id: '' }); fetchAvailability(e.target.value); setSelectedPsychologistProfile(null); }} min={moment().format('YYYY-MM-DD')} className="w-full pl-9 p-2.5 border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all duration-200 text-sm" required />
                    </div>
                  </div>

                  {/* Campo: Psicóloga (sin cambios) */}
                  <div>
                    <label htmlFor="psychologist_id" className="block text-sm font-medium text-slate-700 mb-1.5">Psicóloga</label>
                    <div className="relative">
                      <select id="psychologist_id" value={formData.psychologist_id} onChange={(e) => { setFormData({ ...formData, psychologist_id: e.target.value, start_time: '' }); }} className="w-full p-2.5 pr-8 border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all duration-200 text-sm appearance-none disabled:bg-slate-50 disabled:cursor-not-allowed" required disabled={formLoading || !selectedDate || availableSlots.length === 0}>
                        <option value="" disabled>{formLoading ? 'Cargando...' : !selectedDate ? 'Selecciona fecha primero' : availableSlots.length === 0 ? 'No hay psicólogas disponibles' : '-- Selecciona Psicóloga --'}</option>
                        {availableSlots.map((slot) => (<option key={slot.psychologist.id} value={slot.psychologist.id}>{slot.psychologist.nombre}</option>))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-400"><ChevronDown className="w-4 h-4" /></div>
                    </div>
                  </div>

                  {/* Campo: Horario Disponible (sin cambios) */}
                  <div>
                    <label htmlFor="slot" className="block text-sm font-medium text-slate-700 mb-1.5">Horario Disponible ({formType === 'free' ? '30' : '60'} min)</label>
                    <div className="relative">
                      <select id="slot" value={formData.start_time} onChange={(e) => setFormData({ ...formData, start_time: e.target.value })} className="w-full p-2.5 pr-8 border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all duration-200 text-sm appearance-none disabled:bg-slate-50 disabled:cursor-not-allowed" required disabled={formLoading || !selectedDate || !formData.psychologist_id || availableSlots.find(slot => slot.psychologist.id.toString() === formData.psychologist_id)?.slots.length === 0}>
                        <option value="" disabled>{formLoading ? 'Cargando...' : !selectedDate ? 'Selecciona fecha' : !formData.psychologist_id ? 'Selecciona psicóloga' : availableSlots.find(slot => slot.psychologist.id.toString() === formData.psychologist_id)?.slots.length === 0 ? 'No hay horarios' : '-- Selecciona Hora --'}</option>
                        {formData.psychologist_id && availableSlots.find((slot) => slot.psychologist.id === parseInt(formData.psychologist_id))?.slots.map((time) => (<option key={time} value={time}>{time}</option>))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-400"><ChevronDown className="w-4 h-4" /></div>
                    </div>
                    {selectedDate && availableSlots.length === 0 && !formLoading && (<p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1"><Info className="w-3 h-3" /> No hay horarios disponibles para el {moment(selectedDate).format('DD/MM/YYYY')}.</p>)}
                  </div>
                </>
              )}

              {/* Campo: Inicio (Solo Personal - sin cambios) */}
              {formType === 'personal' && (
                 <div>
                   <label htmlFor="start_time" className="block text-sm font-medium text-slate-700 mb-1.5">Fecha y Hora de Inicio</label>
                    <div className="relative flex items-center">
                        <span className="absolute left-3 text-slate-400 pointer-events-none"> <Clock className="w-4 h-4"/> </span>
                       <input id="start_time" type="datetime-local" value={formData.start_time} onChange={(e) => setFormData({ ...formData, start_time: e.target.value })} className="w-full pl-9 p-2.5 border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all duration-200 text-sm" required />
                    </div>
                 </div>
              )}

              {/* Campo: Descripción (sin cambios) */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1.5">Notas / Descripción (Opcional)</label>
                <textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} className="w-full p-2.5 border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all duration-200 text-sm placeholder-slate-400" placeholder="Añade detalles sobre el evento o la sesión..." />
              </div>

              {/* --- FIN Campos del Formulario --- */}
            </form> {/* Fin del Formulario */}


            {/* --- Columna Derecha: Perfil Psicóloga (sin cambios) --- */}
            {(formType === 'therapy' || formType === 'free') && (
              <aside className="lg:w-2/5 bg-slate-50 p-4 rounded-lg border border-slate-200 mt-4 lg:mt-0 flex-shrink-0 h-fit sticky top-0">
                {/* ... (Código del perfil sin cambios) ... */}
                <h3 className="text-sm font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-200">
                  Perfil de la Psicóloga
                </h3>

                {/* Estado de Carga del Perfil */}
                {loadingProfile && (
                  <div className="flex items-center justify-center py-8 text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    <span className="text-sm">Cargando perfil...</span>
                  </div>
                )}

                {/* Error al Cargar Perfil */}
                {profileError && !loadingProfile && (
                  <div className="text-center py-5 text-red-700 bg-red-50 p-3 rounded-md text-sm border border-red-100">
                    <p className="font-medium mb-1">Error</p>
                    <p>{profileError}</p>
                  </div>
                )}

                {/* Perfil Cargado Exitosamente */}
                {!loadingProfile && !profileError && selectedPsychologistProfile && (
                  <div className="space-y-3.5 text-sm">
                    {/* Info Básica */}
                    <div className="flex items-center gap-3">
                      <img
                        src={getFullImageUrl(selectedPsychologistProfile.profile_pic)}
                        alt={`Foto de ${selectedPsychologistProfile.nombre}`}
                        className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md"
                        onError={(e) => { e.currentTarget.src = '/default-avatar.png'; }}
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{selectedPsychologistProfile.nombre}</p>
                        {selectedPsychologistProfile.profile?.years_experience !== null && (
                          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                            <Briefcase className="w-3 h-3"/> {selectedPsychologistProfile.profile.years_experience} años exp.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Biografía */}
                    {selectedPsychologistProfile.profile?.bio && (
                      <div className="bg-white p-3 rounded-md border border-slate-100 shadow-sm">
                        <h4 className="font-medium text-slate-600 mb-1 text-xs flex items-center gap-1">
                          <Info className="w-3 h-3"/> Acerca de
                        </h4>
                        <p className="text-slate-700 text-xs leading-relaxed">{selectedPsychologistProfile.profile.bio}</p>
                      </div>
                    )}

                    {/* Especialidades y Idiomas (lado a lado si caben) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedPsychologistProfile.profile?.specialties?.length > 0 && (
                        <div>
                          <h4 className="font-medium text-slate-600 mb-1.5 text-xs flex items-center gap-1">
                            <Award className="w-3 h-3"/> Especialidades
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedPsychologistProfile.profile.specialties.map(spec => (
                              <span key={spec.name} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-medium rounded-full border border-slate-200">
                                {spec.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedPsychologistProfile.profile?.languages?.length > 0 && (
                        <div>
                          <h4 className="font-medium text-slate-600 mb-1.5 text-xs flex items-center gap-1">
                            <Languages className="w-3 h-3"/> Idiomas
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedPsychologistProfile.profile.languages.map(lang => (
                              <span key={lang.name} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-medium rounded-full border border-slate-200">
                                {lang.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Enfoque Terapéutico */}
                    {selectedPsychologistProfile.profile?.therapeutic_approach && (
                      <div>
                        <h4 className="font-medium text-slate-600 mb-1 text-xs flex items-center gap-1">
                          <Award className="w-3 h-3"/> Enfoque
                        </h4>
                        <p className="text-slate-700 text-xs">{selectedPsychologistProfile.profile.therapeutic_approach}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Placeholder mientras carga perfil o si no hay selección */}
                {!loadingProfile && !profileError && !selectedPsychologistProfile && basicSelectedPsyInfo && (
                   <div className="space-y-3 text-sm">
                     <div className="flex items-center gap-3">
                       <img src={getFullImageUrl(basicSelectedPsyInfo.profile_pic)} alt={`Foto de ${basicSelectedPsyInfo.nombre}`} className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md animate-pulse" onError={(e) => { e.currentTarget.src = '/default-avatar.png'; }} />
                       <div><p className="font-semibold text-slate-900">{basicSelectedPsyInfo.nombre}</p></div>
                     </div>
                     <p className="text-xs text-slate-500 text-center py-4 italic">Cargando detalles del perfil...</p>
                   </div>
                )}

                {/* Placeholder si no hay psicóloga seleccionada */}
                {!loadingProfile && !profileError && !selectedPsychologistProfile && !basicSelectedPsyInfo && !formData.psychologist_id && (
                   <div className="text-center py-8 border border-dashed border-slate-200 rounded-lg">
                     <User className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                     <p className="text-xs text-slate-500">Selecciona una psicóloga<br/>para ver su perfil aquí.</p>
                   </div>
                )}
              </aside>
            )} {/* Fin Columna Derecha */}

          </div> {/* Fin Contenedor Principal */}
        </div> {/* Fin Cuerpo del Modal */}

        {/* Footer con Botones (sin cambios) */}
        <div className="flex-shrink-0 bg-slate-50 p-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-3">
           <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-white text-slate-700 rounded-md hover:bg-slate-50 border border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all duration-200 text-sm w-full sm:w-auto" disabled={formLoading}>Cancelar</button>
            {isEditing && (formType === 'therapy' || formType === 'free') && selectedEventId && handleDeleteEvent && (
              <button type="button" onClick={() => handleDeleteEvent(selectedEventId)} className="px-4 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 border border-red-100 focus:outline-none focus:ring-1 focus:ring-red-400 transition-all duration-200 text-sm w-full sm:w-auto" disabled={formLoading}>Cancelar Cita</button>
            )}
            <button type="submit" form="appointment-form" disabled={formLoading || ((formType === 'therapy' || formType === 'free') && (!formData.start_time || !formData.psychologist_id))} className={`px-5 py-2 rounded-md text-white focus:outline-none focus:ring-1 transition-all duration-200 text-sm w-full sm:w-auto ${formLoading || ((formType === 'therapy' || formType === 'free') && (!formData.start_time || !formData.psychologist_id)) ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-700 hover:bg-slate-800 focus:ring-slate-500'}`}>
              {formLoading ? (<span className="flex items-center justify-center"><Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"/>{isEditing ? 'Actualizando...' : 'Guardando...'}</span>) : (isEditing ? 'Actualizar Evento' : 'Guardar Evento')}
            </button>
        </div> {/* Fin Footer */}
      </div> {/* Fin Contenedor del Modal */}
    </div> // Fin Overlay
  );
};

export default CalendarFormModal;