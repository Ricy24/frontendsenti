import React, { useState, useEffect, useRef } from 'react';
import { Pause, Play, Volume2, XCircle, Volume1, VolumeX, Clock, Timer, Settings } from 'lucide-react';

interface SoundBarProps {
  isPlaying: boolean;
  selectedSound: any;
  onTogglePlay: () => void;
  onStop: () => void;
  onVolumeChange?: (volume: number) => void;
}

const SoundBar: React.FC<SoundBarProps> = ({
  isPlaying,
  selectedSound,
  onTogglePlay,
  onStop,
  onVolumeChange
}) => {
  const [volume, setVolume] = useState(80);
  const [showControls, setShowControls] = useState(false);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [timerMinutes, setTimerMinutes] = useState<number>(0);
  const progressRef = useRef<HTMLDivElement>(null);

  // Función para formatear tiempo
  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);
    return hours > 0 
      ? `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      : `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Actualizar tiempo
  useEffect(() => {
    let interval: NodeJS.Timer;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (timerMinutes > 0 && prev >= timerMinutes * 60) {
            onStop();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, timerMinutes, onStop]);

  // Manejar el volumen
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(e.target.value);
    setVolume(newVolume);
    onVolumeChange?.(newVolume / 100);
  };

  // Manejar click en la barra de progreso
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    setCurrentTime(pos * duration);
  };

  if (!selectedSound) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div 
        ref={progressRef}
        onClick={handleProgressClick}
        className="h-1 bg-gray-200 cursor-pointer group"
      >
        <div 
          className="h-full bg-blue-600 relative transition-all duration-150"
          style={{ width: `${(currentTime / (timerMinutes > 0 ? timerMinutes * 60 : 300)) * 100}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Info y Controles Principales */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowControls(!showControls)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings className={`w-5 h-5 text-gray-600 transition-transform duration-200 ${showControls ? 'rotate-180' : ''}`} />
            </button>
            <div>
              <h3 className="text-sm font-medium text-gray-800">
                {selectedSound.name}
              </h3>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                {formatTime(currentTime)}
                {timerMinutes > 0 && ` / ${formatTime(timerMinutes * 60)}`}
              </div>
            </div>
          </div>

          {/* Controles de Reproducción */}
          <div className="flex items-center gap-3">
            <button
              onClick={onTogglePlay}
              className="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={onStop}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <XCircle className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Panel de Controles Expandido */}
        {showControls && (
          <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-6">
            {/* Control de Volumen */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setVolume(v => v === 0 ? 80 : 0)}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {volume === 0 ? (
                  <VolumeX className="w-5 h-5 text-gray-600" />
                ) : volume < 50 ? (
                  <Volume1 className="w-5 h-5 text-gray-600" />
                ) : (
                  <Volume2 className="w-5 h-5 text-gray-600" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeChange}
                className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-xs text-gray-600 min-w-[2.5rem]">
                {volume}%
              </span>
            </div>

            {/* Control de Temporizador */}
            <div className="flex items-center gap-4">
              <Timer className="w-5 h-5 text-gray-600" />
              <select
                value={timerMinutes}
                onChange={(e) => setTimerMinutes(Number(e.target.value))}
                className="flex-1 px-3 py-1 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="0">Sin límite</option>
                <option value="5">5 minutos</option>
                <option value="10">10 minutos</option>
                <option value="15">15 minutos</option>
                <option value="30">30 minutos</option>
                <option value="45">45 minutos</option>
                <option value="60">1 hora</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SoundBar;
