import React from 'react';
import { Music, Wind, CloudRain, Waves, Leaf, Play, Pause } from 'lucide-react';

const sounds = [
    { id: 'nature', name: 'Naturaleza', icon: Leaf, file: '/sounds/nature.mp3' },
    { id: 'rain', name: 'Lluvia', icon: CloudRain, file: '/sounds/rain.mp3' },
    { id: 'waves', name: 'Olas', icon: Waves, file: '/sounds/waves.mp3' },
    { id: 'white-noise', name: 'Ruido Blanco', icon: Music, file: '/sounds/white-noise.mp3' },
    { id: 'wind', name: 'Viento', icon: Wind, file: '/sounds/wind.mp3' }
];

interface SoundSectionProps {
  selectedSound: any;
  isPlaying: boolean;
  onSoundSelect: (soundId: string) => void;
  compact?: boolean;
}

const SoundSection: React.FC<SoundSectionProps> = ({ selectedSound, isPlaying, onSoundSelect, compact = false }) => {
  return (
    <div className={`grid ${compact ? 'grid-cols-2 gap-2' : 'grid-cols-2 md:grid-cols-4 gap-4'}`}>
      {sounds.map((sound) => (
        <button
          key={sound.id}
          onClick={() => onSoundSelect(sound.id)}
          className={`${
            compact ? 'p-2 text-sm' : 'p-3'
          } rounded-lg flex items-center justify-between ${
            selectedSound?.id === sound.id
              ? 'bg-blue-50 text-blue-700 border-blue-200'
              : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
          } border transition-colors`}
        >
          <span className="flex items-center gap-2">
            <sound.icon className={`${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            <span>{sound.name}</span>
          </span>
          {selectedSound?.id === sound.id && (
            <div className={`${isPlaying ? 'animate-pulse' : ''}`}>
              <div className="w-2 h-2 rounded-full bg-current" />
            </div>
          )}
        </button>
      ))}
    </div>
  );
};

export { sounds };
export default SoundSection;
