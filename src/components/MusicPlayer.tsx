import React from 'react';
import { Music, Play, Heart, ExternalLink } from 'lucide-react';

interface Playlist {
  id: string;
  title: string;
  description: string;
  image: string;
  spotifyUrl: string;
  tracks: number;
}

const MusicPlayer: React.FC = () => {
  const playlists: Playlist[] = [
    {
      id: '1',
      title: 'Meditación Profunda',
      description: 'Sonidos ambientales y música para meditar',
      image: 'https://picsum.photos/200',
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DWZqd5JICZI0u',
      tracks: 25
    },
    {
      id: '2',
      title: 'Relajación Natural',
      description: 'Sonidos de la naturaleza para relajarse',
      image: 'https://picsum.photos/201',
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX4PP3DA4J0N8',
      tracks: 30
    },
    {
      id: '3',
      title: 'Música para Dormir',
      description: 'Melodías suaves para un mejor descanso',
      image: 'https://picsum.photos/202',
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DWYcDQ1hSjOpY',
      tracks: 20
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-gray-900">Música Relajante</h2>
        </div>
        <a 
          href="https://open.spotify.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline flex items-center gap-1"
        >
          Abrir Spotify <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        {playlists.map(playlist => (
          <div 
            key={playlist.id}
            className="group relative rounded-lg overflow-hidden hover:shadow-md transition-shadow"
          >
            <img 
              src={playlist.image} 
              alt={playlist.title}
              className="w-full aspect-square object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/0 p-4 flex flex-col justify-end">
              <h3 className="text-white font-semibold">{playlist.title}</h3>
              <p className="text-white/80 text-sm">{playlist.tracks} pistas</p>
            </div>
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
              <a
                href={playlist.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-primary text-white rounded-full hover:scale-110 transition-transform"
              >
                <Play className="w-6 h-6" fill="currentColor" />
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-gray-50 border-t">
        <h3 className="font-medium text-gray-900 mb-3">Playlists Recomendadas</h3>
        <div className="space-y-2">
          {['Mindfulness y Meditación', 'Yoga y Relajación', 'Sonidos del Bosque'].map(name => (
            <button
              key={name}
              className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-gray-700">{name}</span>
              <Heart className="w-4 h-4 text-gray-400 hover:text-red-500" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;
