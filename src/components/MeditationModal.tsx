import React, { useState } from 'react';
import { X } from 'lucide-react';
import GuidedMeditation from './GuidedMeditation';

interface MeditationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MeditationModal: React.FC<MeditationModalProps> = ({ isOpen, onClose }) => {
  const [isMeditating, setIsMeditating] = useState(false);

  const handleStartMeditation = () => {
    setIsMeditating(true);
  };

  const handleStopMeditation = () => {
    setIsMeditating(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-2xl font-semibold text-gray-900">
              {isMeditating ? 'Meditación en Progreso (2 minutos)' : 'Preparar Meditación'}
            </h2>
            {!isMeditating && (
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-6 h-6" />
              </button>
            )}
          </div>

          <div className="p-6">
            {!isMeditating ? (
              <div className="text-center">
                <p className="text-gray-600 mb-6">
                  Prepárate para una sesión de meditación guiada de 2 minutos.
                  Encuentra un lugar tranquilo y una posición cómoda.
                </p>
                <button
                  onClick={handleStartMeditation}
                  className="px-8 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors"
                >
                  Comenzar Meditación
                </button>
              </div>
            ) : (
              <GuidedMeditation
                isActive={isMeditating}
                duration={120}
                onComplete={handleStopMeditation}
                onStop={handleStopMeditation}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeditationModal;
