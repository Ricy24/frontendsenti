import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { emotionOptions } from './types';

interface EmotionSelectProps {
  onSelect?: (emotion: string) => void;
  isPage?: boolean;
}

const EmotionSelect: React.FC<EmotionSelectProps> = ({ onSelect, isPage = false }) => {
  const navigate = useNavigate();
  const [selectedEmotion, setSelectedEmotion] = useState('');
  
  const handleEmotionClick = (emotion: string) => {
    setSelectedEmotion(emotion);
    if (onSelect) {
      onSelect(emotion);
    } else if (isPage) {
      navigate('/dashboard/diary/new', { state: { emotion } });
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto p-8 bg-white rounded-lg shadow-sm">
      <div className="mb-8">
        {isPage && (
          <button 
            onClick={() => navigate('/dashboard/diary')}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft size={18} />
            <span className="text-sm font-medium">Volver al diario</span>
          </button>
        )}
        <h2 className="text-2xl font-semibold text-gray-800 mt-6 mb-2 text-center">
          Registro de emociones
        </h2>
        <p className="text-gray-500 text-center mb-8">
          Seleccione cómo se siente hoy para registrarlo en su diario
        </p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {emotionOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleEmotionClick(option.value)}
            className={`
              p-6 rounded-lg bg-gray-50 hover:bg-gray-100 
              border border-gray-200 transition-all duration-200
              ${selectedEmotion === option.value ? 'ring-2 ring-blue-500 bg-blue-50' : ''}
            `}
          >
            <div className="flex flex-col items-center">
              <div className="text-3xl mb-3">
                {option.icon}
              </div>
              <span className={`font-medium ${selectedEmotion === option.value ? 'text-blue-700' : 'text-gray-700'}`}>
                {option.label}
              </span>
            </div>
          </button>
        ))}
      </div>
      
      {selectedEmotion && (
        <div className="mt-8 flex justify-center">
          <button 
            onClick={() => navigate('/dashboard/diary/new', { state: { emotion: selectedEmotion } })}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Continuar
          </button>
        </div>
      )}
    </div>
  );
};

export default EmotionSelect;