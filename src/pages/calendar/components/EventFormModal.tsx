// src/pages/calendar/components/EventFormModal.tsx
import React from 'react';
import { X } from 'lucide-react';
import moment from 'moment';

interface Therapy {
  id: number;
  tipo: string;
}

interface AvailabilitySlot {
  psychologist: {
    id: number;
    nombre: string;
    email: string;
    profile_pic: string | null;
    offers_free_30min_session: boolean;
  };
  slots: string[];
}

interface FormData {
  title: string;
  start_time: string;
  end_time: string;
  type: string;
  description: string;
  terapia_id: string;
  psychologist_id: string;
}

interface EventFormModalProps {
  formType: 'therapy' | 'personal' | 'free' | null;
  isEditing: boolean;
  selectedEventId: string | null;
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  selectedDate: string;
  setSelectedDate: React.Dispatch<React.SetStateAction<string>>;
  availableSlots: AvailabilitySlot[];
  terapias: Therapy[];
  loading: boolean;
  error: string | null;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  successMessage: string | null;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string | null>>;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onDelete: (eventId: string) => Promise<void>;
  onClose: () => void;
  fetchAvailability: (date: string) => Promise<void>;
}

const EventFormModal: React.FC<EventFormModalProps> = ({
  formType,
  isEditing,
  selectedEventId,
  formData,
  setFormData,
  selectedDate,
  setSelectedDate,
  availableSlots,
  terapias,
  loading,
  error,
  setError,
  successMessage,
  setSuccessMessage,
  onSubmit,
  onDelete,
  onClose,
  fetchAvailability,
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999999] p-3 transition-opacity duration-300 ease-out">
      <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-5 sm:p-6 md:p-8 w-full max-w-lg border border-white/30 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-200/70">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            {isEditing ? '✏️ Editar Evento' : formType === 'therapy' ? '🎯 Agendar Terapia' : formType === 'free' ? '✨ Agendar Sesión Gratuita' : '📝 Nuevo Evento Personal'}
          </h2>
          <button
            onClick={onClose}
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
        <form onSubmit={onSubmit} className="space-y-4">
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
                    {loading ? 'Cargando psicólogas...' : !selectedDate ? 'Selecciona una fecha primero' : 'Selecciona una psicóloga'}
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
                    {loading ? 'Cargando horarios...' : !selectedDate ? 'Selecciona una fecha primero' : !formData.psychologist_id ? 'Selecciona una psicóloga primero' : 'Selecciona una hora'}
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
                  <p className="text-xs text-gray-500 mt-1">No hay horarios disponibles para el {moment(selectedDate).format('DD/MM/YYYY')}.</p>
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
              onClick={onClose}
              className="px-5 py-2.5 bg-gray-100/80 text-gray-700 rounded-lg hover:bg-gray-200/90 border border-gray-200/50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1 transition-all duration-150 text-sm font-medium order-2 sm:order-1"
              disabled={loading}
            >
              Cancelar
            </button>
            {isEditing && (formType === 'therapy' || formType === 'free') && selectedEventId && (
              <button
                type="button"
                onClick={() => selectedEventId && onDelete(selectedEventId)}
                className="px-5 py-2.5 bg-red-100/80 text-red-700 rounded-lg hover:bg-red-200/90 border border-red-200/50 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-1 transition-all duration-150 text-sm font-medium order-3"
                disabled={loading}
              >
                Cancelar Terapia
              </button>
            )}
            <button
              type="submit"
              disabled={loading || ((formType === 'therapy' || formType === 'free') && (!formData.start_time || !formData.psychologist_id))}
              className={`px-5 py-2.5 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-150 text-sm font-medium order-1 sm:order-2 flex-grow sm:flex-grow-0 ${
                loading || ((formType === 'therapy' || formType === 'free') && (!formData.start_time || !formData.psychologist_id))
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isEditing ? 'Actualizando...' : 'Guardando...'}
                </span>
              ) : (isEditing ? 'Actualizar Evento' : 'Guardar Evento')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventFormModal;