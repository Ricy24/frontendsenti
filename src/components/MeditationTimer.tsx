import React, { useState, useEffect } from 'react';
import { Timer, Play, Pause, RefreshCw } from 'lucide-react';

const MeditationTimer: React.FC = () => {
  const [time, setTime] = useState(300); // 5 minutos por defecto
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTime, setSelectedTime] = useState(300);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && time > 0) {
      interval = setInterval(() => {
        setTime((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, time]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const presetTimes = [
    { label: '5 min', value: 300 },
    { label: '10 min', value: 600 },
    { label: '15 min', value: 900 },
    { label: '20 min', value: 1200 }
  ];

  const resetTimer = () => {
    setTime(selectedTime);
    setIsRunning(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Timer className="w-5 h-5 text-primary" />
          Temporizador de Meditación
        </h2>
      </div>

      <div className="p-6 flex flex-col items-center">
        {/* Círculo del Timer */}
        <div className="w-48 h-48 rounded-full border-8 border-gray-100 flex items-center justify-center mb-6">
          <span className="text-4xl font-bold text-gray-800">
            {formatTime(time)}
          </span>
        </div>

        {/* Controles */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="p-4 rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
          >
            {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </button>
          <button
            onClick={resetTimer}
            className="p-4 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <RefreshCw className="w-6 h-6" />
          </button>
        </div>

        {/* Presets de Tiempo */}
        <div className="flex flex-wrap gap-2 justify-center">
          {presetTimes.map((preset) => (
            <button
              key={preset.value}
              onClick={() => {
                setSelectedTime(preset.value);
                setTime(preset.value);
                setIsRunning(false);
              }}
              className={`px-4 py-2 rounded-lg transition-colors
                ${selectedTime === preset.value
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MeditationTimer;
