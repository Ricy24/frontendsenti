import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Autoplay, Navigation } from 'swiper/modules';
import { Music, Play, ExternalLink } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/navigation';

interface Playlist {
  id: string;
  title: string;
  description: string;
  image: string;
  spotifyUrl: string;
  tracks: number;
}

const SpotifyCarousel: React.FC = () => {
  const playlists: Playlist[] = [
    {
      id: '1',
      title: 'Meditación Mindfulness',
      description: 'Música ambiental para meditación profunda',
      image: 'https://i.scdn.co/image/ab67706f00000002d0c4cd36e1f6f12c33259c0c',
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DWZqd5JICZI0u',
      tracks: 45
    },
    {
      id: '2',
      title: 'Calma y Serenidad',
      description: 'Melodías relajantes para encontrar la paz interior',
      image: 'https://i.scdn.co/image/ab67706f000000025a1aa9f8f3c165dacc2e6d69',
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX4PP3DA4J0N8',
      tracks: 50
    },
    {
      id: '3',
      title: 'Sonidos Naturales',
      description: 'Una selección de sonidos de la naturaleza',
      image: 'https://i.scdn.co/image/ab67706f00000002ec91eb0f8a8f4f2c06f80c22',
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DWYcDQ1hSjOpY',
      tracks: 40
    },
    {
      id: '4',
      title: 'Música para Yoga',
      description: 'Acompaña tu práctica de yoga',
      image: 'https://i.scdn.co/image/ab67706f000000026e0bf57726c8dcf7c31d636a',
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX9uKNf5jGX6m',
      tracks: 35
    },
    {
      id: '5',
      title: 'Piano Meditativo',
      description: 'Melodías suaves de piano para relajarte',
      image: 'https://i.scdn.co/image/ab67706f000000023f861d7f7b24ffaa85c3a9c6',
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO',
      tracks: 30
    }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <div className="p-6 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-semibold text-gray-900">Música para tu Bienestar</h2>
        </div>
        <a 
          href="https://open.spotify.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-primary hover:underline flex items-center gap-1"
        >
          Ver más en Spotify <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      <div className="p-8 bg-gradient-to-b from-gray-50">
        <Swiper
          effect={'coverflow'}
          grabCursor={true}
          centeredSlides={true}
          slidesPerView={'auto'}
          coverflowEffect={{
            rotate: 50,
            stretch: 0,
            depth: 100,
            modifier: 1,
            slideShadows: true,
          }}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
          }}
          modules={[EffectCoverflow, Autoplay, Navigation]}
          className="w-full py-8"
        >
          {playlists.map((playlist) => (
            <SwiperSlide
              key={playlist.id}
              className="w-72 bg-white rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-105"
              style={{ width: '300px' }}
            >
              <div className="relative group">
                <img 
                  src={playlist.image}
                  alt={playlist.title}
                  className="w-full aspect-square object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <a
                    href={playlist.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 bg-green-500 rounded-full transform scale-90 hover:scale-100 transition-transform"
                  >
                    <Play fill="white" className="w-8 h-8 text-white" />
                  </a>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 truncate">
                  {playlist.title}
                </h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                  {playlist.description}
                </p>
                <div className="mt-3 text-sm text-gray-600">
                  {playlist.tracks} pistas
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

export default SpotifyCarousel;
