// components/AmbientSoundPlayer.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Waves, Wind, Cloud, CloudRain, Music } from 'lucide-react';

interface Sound {
  title: string;
  audio_url: string;
  duration?: string;
}

interface AmbientSoundPlayerProps {
  sounds: Sound[];
  onSoundSelect?: (soundTitle: string, audio: HTMLAudioElement) => void;
}

const AmbientSoundPlayer: React.FC<AmbientSoundPlayerProps> = ({ sounds, onSoundSelect }) => {
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(50);
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({});

  const getSoundIconAndColor = (title: string) => {
    switch (title.toLowerCase()) {
      case 'lluvia':
        return { Icon: CloudRain, color: 'bg-blue-500' };
      case 'olas':
        return { Icon: Waves, color: 'bg-cyan-500' };
      case 'viento':
        return { Icon: Wind, color: 'bg-teal-500' };
      case 'ruido blanco':
        return { Icon: Volume2, color: 'bg-indigo-500' };
      case 'naturaleza':
        return { Icon: Cloud, color: 'bg-green-500' };
      default:
        return { Icon: Music, color: 'bg-gray-500' };
    }
  };

  useEffect(() => {
    sounds.forEach(sound => {
      const audio = new Audio(sound.audio_url);
      audio.loop = true;
      audioRefs.current[sound.title] = audio;
    });

    return () => {
      Object.values(audioRefs.current).forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
      });
    };
  }, [sounds]);

  const handleSoundToggle = (soundTitle: string) => {
    const audio = audioRefs.current[soundTitle];

    if (activeSound === soundTitle) {
      audio.pause();
      audio.currentTime = 0;
      setActiveSound(null);
      onSoundSelect?.(soundTitle, audio);
    } else {
      if (activeSound) {
        audioRefs.current[activeSound].pause();
        audioRefs.current[activeSound].currentTime = 0;
      }

      audio.volume = volume / 100;
      audio.play().catch(error => {
        console.error('Error reproduciendo el audio:', error);
      });
      onSoundSelect?.(soundTitle, audio);
      setActiveSound(soundTitle);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(e.target.value);
    setVolume(newVolume);

    if (activeSound) {
      audioRefs.current[activeSound].volume = newVolume / 100;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Music className="w-5 h-5 text-primary" />
          Sonidos Ambientales
        </h2>
      </div>

      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {sounds.map((sound) => {
          const { Icon, color } = getSoundIconAndColor(sound.title);
          return (
            <button
              key={sound.title}
              onClick={() => handleSoundToggle(sound.title)}
              className={`flex flex-col items-center p-4 rounded-xl transition-all
                ${activeSound === sound.title 
                  ? `${color} text-white` 
                  : 'bg-gray-50 hover:bg-gray-100'
                }`}
            >
              <Icon className={`w-8 h-8 mb-2 transition-transform ${
                activeSound === sound.title ? 'scale-110' : ''
              }`} />
              <span className="text-sm font-medium">{sound.title}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t bg-gray-50">
        <div className="flex items-center gap-4">
          <Volume2 className={`w-5 h-5 ${volume > 0 ? 'text-primary' : 'text-gray-400'}`} />
          <input
            type="range"
            className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gray-200"
            min="0"
            max="100"
            value={volume}
            onChange={handleVolumeChange}
          />
          <span className="text-sm text-gray-600 min-w-[2.5rem]">
            {volume}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default AmbientSoundPlayer;