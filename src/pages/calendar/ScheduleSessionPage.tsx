// src/pages/calendar/ScheduleSessionPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import moment from 'moment';
import { X } from 'lucide-react';
import { Therapy } from '../types/therapy.types';
import { AvailabilitySlot, FormData } from '../types/calendar.types';
import { getPsychologistAvailability, createCalendarEvent, updateCalendarEvent } from '../../services/api';

interface ScheduleSessionPageProps {
  terapias: Therapy[];
}

const ScheduleSessionPage: React.FC<ScheduleSessionPageProps> = ({ terapias }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formType, setFormType] = useState<'therapy' | 'free' | 'personal'>(
    location.state?.formType || 'therapy'
  );
  const [isEditing, setIsEditing] = useState<boolean>(location.state?.isEditing || false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    location.state?.selectedEventId || null
  );
  const [formData, setFormData] = useState<FormData>(
    location.state?.formData || {
      title: '',
      start_time: '',
      end_time: '',
      type: 'personal',
      description: '',
      terapia_id: '',
      psychologist_id: '',
    }
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    location.state?.selectedDate || moment().format('YYYY-MM-DD')
  );
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchAvailability = async (date: string) => {
    const formattedDate = moment(date).format('YYYY-MM-DD');
    try {
      setLoading(true);
      setAvailableSlots([]);
      setError(null);
      const response = await getPsychologistAvailability(formattedDate, {
        detailed: true,
        free_session_only: formType === 'free',
      });
      setAvailableSlots(response.available_slots || []);
      setSelectedDate(formattedDate);
    } catch (error: any) {
      console.error('Error obteniendo disponibilidad:', error.response?.data || error.message);
      setError('No se pudo cargar la disponibilidad para esta fecha.');
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability(selectedDate);
  }, [formType]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (formType === 'personal' && (!formData.title || !formData.start_time)) {
        throw new Error('Evento personal: Título e Inicio son obligatorios.');
      }
      if (formType === 'therapy' && (!formData.start_time || !formData.terapia_id || !formData.psychologist_id)) {
        throw new Error('Agendar terapia: Debes seleccionar una terapia, psicóloga y horario.');
      }
      if (formType === 'free' && (!formData.start_time || !formData.psychologist_id)) {
        throw new Error('Sesión gratuita: Debes seleccionar una psicóloga y horario.');
      }
      if ((formType === 'therapy' || formType === 'free') && !selectedDate) {
        throw new Error('Debes seleccionar una fecha.');
      }

      let payload: any = {};
      let successMsg = '';
      const isUpdate = isEditing && selectedEventId;

      if (formType === 'personal') {
        const startDateTime = moment(formData.start_time);
        const endDateTime = startDateTime.clone().add(1, 'hour');
        payload = {
          title: formData.title,
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          type: 'personal',
          description: formData.description,
        };
        successMsg = isUpdate ? 'Evento personal actualizado.' : 'Evento personal creado.';
      } else if (formType === 'therapy' || formType === 'free') {
        const [hours, minutes] = formData.start_time.split(':');
        const startDateTime = moment(selectedDate)
          .hours(parseInt(hours))
          .minutes(parseInt(minutes))
          .seconds(0);
        const duration = formType === 'free' ? 30 : 60;
        const endDateTime = startDateTime.clone().add(duration, 'minutes');

        payload = {
          title: formType === 'free' ? 'Sesión Gratuita de Terapia' : 'Sesión de Terapia',
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          type: 'therapy',
          description: formData.description,
          terapia_id: formData.terapia_id ? parseInt(formData.terapia_id) : undefined,
          psychologist_id: parseInt(formData.psychologist_id),
        };
        successMsg = isUpdate
          ? 'Sesión actualizada.'
          : formType === 'free'
          ? 'Sesión gratuita programada.'
          : 'Sesión de terapia programada.';
      }

      let response;
      if (isUpdate) {
        response = await updateCalendarEvent(selectedEventId!, payload);
      } else {
        response = await createCalendarEvent(payload);
      }

      setSuccessMessage(successMsg);
      setTimeout(() => {
        navigate('/dashboard/calendar', { state: { successMessage: successMsg } });
      }, 1500);
    } catch (error: any) {
      console.error('Error en el formulario:', error);
      const apiErrorMessage = error.response?.data?.error || error.message;
      setError(apiErrorMessage || 'Ha ocurrido un error al procesar tu solicitud.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/calendar');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-lg mx-auto bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/30">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-200/70">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            {isEditing
              ? '✏️ Editar Evento'
              : formType === 'therapy'
              ? '🎯 Agendar Terapia'
              : formType === 'free'
              ? '✨ Agendar Sesión Gratuita'
              : '📅 Nuevo Evento'}
          </h2>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors rounded-full p-1 hover:bg-gray-200/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {error && (
          <div className="mb-4 p-3 bg-red-100/70 border border-red-200/80 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-3 bg-green-100/70 border border-green-200/80 text-green-700 rounded-lg text-sm">
            {successMessage}
          </div>
        )}
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {formType === 'personal' && (
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Título
              </label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm placeholder-gray-400"
                placeholder="Ej. Reunión equipo"
                required
              />
            </div>
          )}
          {(formType === 'therapy' || formType === 'free') && (
            <>
              <div>
                <label htmlFor="terapia_id" className="block text-sm font-medium text-gray-700 mb-1">
                  {formType === 'therapy' ? 'Terapia Asociada (Requerido)' : 'Terapia (Opcional)'}
                </label>
                <select
                  id="terapia_id"
                  value={formData.terapia_id}
                  onChange={(e) => setFormData({ ...formData, terapia_id: e.target.value })}
                  className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm appearance-none"
                  required={formType === 'therapy'}
                >
                  <option value="" disabled={formType === 'therapy'}>
                    {formType === 'therapy' ? '-- Selecciona Terapia --' : '-- Opcional --'}
                  </option>
                  {terapias.map((terapia) => (
                    <option key={terapia.id} value={terapia.id}>
                      ID: {terapia.id} - {terapia.tipo}
                    </option>
                  ))}
                  {terapias.length === 0 && <option disabled>No tienes terapias activas</option>}
                </select>
              </div>
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha
                </label>
                <input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setFormData({ ...formData, start_time: '', psychologist_id: '' });
                    fetchAvailability(e.target.value);
                  }}
                  min={moment().format('YYYY-MM-DD')}
                  className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="psychologist_id" className="block text-sm font-medium text-gray-700 mb-1">
                  Psicóloga
                </label>
                <select
                  id="psychologist_id"
                  value={formData.psychologist_id}
                  onChange={(e) => setFormData({ ...formData, psychologist_id: e.target.value })}
                  className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm appearance-none"
                  required
                  disabled={loading || !selectedDate || availableSlots.length === 0}
                >
                  <option value="" disabled>
                    {loading
                      ? 'Cargando psicólogas...'
                      : !selectedDate
                      ? 'Selecciona una fecha primero'
                      : 'Selecciona una psicóloga'}
                  </option>
                  {availableSlots.map((slot) => (
                    <option key={slot.psychologist.id} value={slot.psychologist.id}>
                      {slot.psychologist.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="slot" className="block text-sm font-medium text-gray-700 mb-1">
                  Horario Disponible
                </label>
                <select
                  id="slot"
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm appearance-none"
                  required
                  disabled={loading || !selectedDate || !formData.psychologist_id || availableSlots.length === 0}
                >
                  <option value="" disabled>
                    {loading
                      ? 'Cargando horarios...'
                      : !selectedDate
                      ? 'Selecciona una fecha primero'
                      : !formData.psychologist_id
                      ? 'Selecciona una psicóloga primero'
                      : 'Selecciona una hora'}
                  </option>
                  {formData.psychologist_id &&
                    availableSlots
                      .find((slot) => slot.psychologist.id === parseInt(formData.psychologist_id))
                      ?.slots.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                </select>
                {selectedDate && availableSlots.length === 0 && !loading && (
                  <p className="text-xs text-gray-500 mt-1">
                    No hay horarios disponibles para el {moment(selectedDate).format('DD/MM/YYYY')}.
                  </p>
                )}
              </div>
            </>
          )}
          {formType === 'personal' && (
            <div>
              <label htmlFor="start_time" className="block text-sm font-medium text-gray-700 mb-1">
                Inicio
              </label>
              <input
                id="start_time"
                type="datetime-local"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm"
                required
              />
            </div>
          )}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Descripción (Opcional)
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full p-3 border border-gray-300/70 rounded-lg bg-white/80 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition duration-150 ease-in-out text-sm placeholder-gray-400"
              placeholder="Añade notas o detalles..."
            />
          </div>
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200/70 mt-6">
            <button
              type="button"
              onClick={handleCancel}
              className="px-5 py-2.5 bg-gray-100/80 text-gray-700 rounded-lg hover:bg-gray-200/90 border border-gray-200/50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 transition-all duration-150 text-sm font-medium order-2 sm:order-1"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={
                loading ||
                ((formType === 'therapy' || formType === 'free') && (!formData.start_time || !formData.psychologist_id))
              }
              className={`px-5 py-2.5 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-150 text-sm font-medium order-1 sm:order-2 flex-grow sm:flex-grow-0 ${
                loading ||
                ((formType === 'therapy' || formType === 'free') && (!formData.start_time || !formData.psychologist_id))
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  {isEditing ? 'Actualizando...' : 'Guardando...'}
                </span>
              ) : isEditing ? (
                'Actualizar Evento'
              ) : (
                'Guardar Evento'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleSessionPage;