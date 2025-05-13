// src/pages/calendar/components/EventDeleteModal.tsx
import React from 'react';
import { X } from 'lucide-react';

interface EventDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}

const EventDeleteModal: React.FC<EventDeleteModalProps> = ({ isOpen, onClose, onConfirm, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999999] p-4 sm:p-6">
      <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-6 w-full max-w-md border border-gray-200/30">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Confirmar Eliminación</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <p className="text-sm text-gray-600 mb-6">
          ¿Estás seguro de que deseas eliminar este evento? Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm font-medium"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className={`px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
            disabled={loading}
          >
            {loading ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventDeleteModal;