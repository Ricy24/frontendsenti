// src/pages/spotyfi/SpotifyWrappedStoriesPage.tsx
import React, { useState, useEffect, useCallback, Fragment } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
// Asegúrate que la ruta y los nombres de tipo sean correctos
// Asumimos que WrappedStory puede tener todas estas propiedades opcionales
interface StorySongData {
    song_name?: string;
    song_artist?: string;
    song_image?: string;
    // ... otras propiedades específicas de canción
}

interface StoryArtistData {
    name?: string;
    image?: string;
    genres?: string; // Podría ser un array de strings también
    // ... otras propiedades específicas de artista
}

interface StoryGenreData {
    name?: string;
    percentage?: number;
    prominence_score?: number; // Para que coincida con el código
    // ... otras propiedades específicas de género
}

export interface WrappedStory extends StorySongData {
    type: string; // 'intro', 'emotional_landscape', 'top_artists_showcase', 'anchor_song', etc.
    title: string;
    text: string;
    icon?: string; // Nombre del icono de lucide-react
    
    // Campos específicos para diferentes tipos de historias
    artist_name?: string; // Para 'top_artist' (si lo usas)
    artist_image?: string; // Para 'top_artist' (si lo usas)

    mood_description?: string;
    avg_valence?: number;
    avg_energy?: number;
    avg_danceability?: number;

    artists_data?: StoryArtistData[]; // Para 'top_artists_showcase'
    
    top_genres_data?: StoryGenreData[]; // Para 'genre_spectrum'

    era_description?: string; // Para 'time_machine_music'
    data_summary?: string; // Para varias stories con datos adicionales

    highlights_list?: string[]; // Para 'journey_summary_highlights'
    
    recommendation?: string; // Para 'emotional_profile'

    // ...cualquier otro campo que tu backend pueda enviar
}


// IconMap COMPLETO
import { 
    Music2, Sparkles, BarChart3, Smile, Headphones, Brain, ChevronLeft, ChevronRight, XCircle, 
    User, CloudDrizzle, Coffee, Moon, MoonStar, Zap, Palette, SlidersHorizontal, Award, MessageCircle, 
    Users, Sunrise, Activity, HeartPulse, Compass, TrendingUp, Clock, ShieldHalf, Lightbulb,
    Layers, Anchor, Feather, ListMusic, MapPinned, Droplets, History, HeartHandshake // Añadido HeartHandshake
} from 'lucide-react'; 

const IconMap: { [key: string]: React.ElementType } = {
    Music2, Sparkles, BarChart3, Smile, Headphones, Brain, XCircle, User, CloudDrizzle, Coffee, 
    Moon, MoonStar, Zap, Palette, SlidersHorizontal, Award, MessageCircle, Users, Sunrise, Activity, 
    HeartPulse, Compass, TrendingUp, Clock, ShieldHalf, Lightbulb, Layers, Anchor, Feather, 
    ListMusic, MapPinned, Droplets, History, HeartHandshake // Añadido HeartHandshake
    // Asegúrate de que 'Headphones' se mapea correctamente si el backend lo envía así.
};

// --- StoryContentRenderer Mejorado y Completo ---
const StoryContentRenderer: React.FC<{ story: WrappedStory; isImageLoading: boolean; onImageLoaded: () => void; onImageError: () => void; }> = ({ story, isImageLoading, onImageLoaded, onImageError }) => {
    const StoryIconComponent = story.icon && IconMap[story.icon] ? IconMap[story.icon] : Sparkles;
    // Imagen principal: puede ser de canción (song_image) o de un artista destacado (si es el foco y artists_data solo tiene uno)
    let mainImage = story.song_image; 
    if (!mainImage && story.artists_data && story.artists_data.length === 1 && story.artists_data[0].image) {
        // Si no hay song_image, pero hay un solo artista en artists_data con imagen (ej. para top_artist_showcase individual)
        // Esta lógica es opcional y depende de cómo quieras presentar 'top_artists_showcase' si solo hay uno.
        // mainImage = story.artists_data[0].image; 
    }
    // Si tienes un campo `artist_image` directo para un artista principal (diferente de `artists_data`), úsalo:
    // mainImage = mainImage || story.artist_image;

    const StatItem: React.FC<{ label: string; value: string | number | undefined; unit?: string; className?: string }> = ({ label, value, unit, className }) => {
        if (value === undefined || value === null) return null;
        return (
            <div className={`text-xs sm:text-sm text-white/90 ${className}`}>
                <span className="font-semibold text-white/70">{label}:</span> {String(value)}{unit || ''}
            </div>
        );
    };
    
    const insightTextClass = "text-sm sm:text-base text-white/95 leading-relaxed px-1 overflow-y-auto max-h-[100px] sm:max-h-[150px] scrollbar-thin scrollbar-thumb-white/30 scrollbar-track-transparent mt-2 mb-3";

    return (
        <>
            {isImageLoading && mainImage && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-10">
                    <Sparkles className="w-10 h-10 text-teal-300 animate-ping" />
                </div>
            )}
            {mainImage && (
                <img 
                    src={mainImage} 
                    alt={story.song_name || story.artists_data?.[0]?.name || 'Imagen principal'} 
                    className={`object-cover mb-3 sm:mb-4 shadow-lg 
                                ${ // Ajusta esta lógica según cómo quieras que se vea la imagen
                                  (story.type === 'anchor_song' || story.type === 'introspective_song' || (story.artists_data && story.artists_data.length === 1)) ?
                                  'w-32 h-32 sm:w-40 sm:h-40 rounded-xl' : // Para canciones o un artista destacado
                                  'w-28 h-28 sm:w-36 sm:h-36 rounded-full' // Default o para otros tipos
                                } 
                                border-2 border-white/30 transition-opacity duration-500 ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
                    onLoad={onImageLoaded}
                    onError={onImageError}
                />
            )}
            {!mainImage && StoryIconComponent && (
                <StoryIconComponent className="w-10 h-10 sm:w-14 sm:h-14 text-white/80 mb-2 sm:mb-3" />
            )}

            <h2 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2 px-2 leading-tight tracking-tight">{story.title}</h2>
            
            {/* Nombre de canción y artista para tipos relevantes */}
            {(story.type === 'anchor_song' || story.type === 'introspective_song') && story.song_name && (
                 <p className="text-lg sm:text-xl font-semibold">
                    "{story.song_name}"
                    {story.song_artist && <span className="block text-sm sm:text-base text-white/70">por {story.song_artist}</span>}
                </p>
            )}

            {/* Mood description para emotional_landscape */}
            {story.type === 'emotional_landscape' && story.mood_description && (
                <p className="text-sm sm:text-base font-light text-white/90 my-1 sm:my-2 italic">"{story.mood_description}"</p>
            )}

            {/* Texto principal del insight de Groq (presente en la mayoría de las stories) */}
            {story.text && (
                 <p className={insightTextClass}>
                    {story.text}
                 </p>
            )}

            {/* Renderizado de datos específicos por tipo de story */}

            {story.type === 'emotional_landscape' && story.data_summary && (
                <div className="mt-2 text-xs sm:text-sm text-white/80 space-y-1 bg-black/20 p-3 rounded-md w-full max-w-xs">
                    {story.data_summary.split('\n').map((line, index) => (
                        <p key={index}>{line}</p>
                    ))}
                </div>
            )}

            {story.type === 'top_artists_showcase' && story.artists_data && (
                <div className="w-full max-w-xs mx-auto mt-2 space-y-1.5">
                    {story.artists_data.slice(0, 3).map((artist, index) => ( // Mostrar hasta 3
                        <div key={artist.name || index} className="flex items-center gap-2 p-1.5 bg-black/25 rounded-lg shadow">
                            {artist.image && <img src={artist.image} alt={artist.name} className="w-10 h-10 rounded-full object-cover" />}
                            {!artist.image && <User className="w-10 h-10 text-white/50 p-1.5 bg-white/10 rounded-full"/>}
                            <div className="text-left flex-grow overflow-hidden">
                                <p className="text-sm font-semibold text-white truncate">{artist.name}</p>
                                {artist.genres && <p className="text-xs text-white/60 truncate">{artist.genres}</p>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            {story.type === 'genre_spectrum' && story.top_genres_data && (
                <div className="my-2 w-full max-w-xs mx-auto space-y-1">
                    {story.top_genres_data.slice(0, 3).map((genre_info) => ( // Mostrar hasta 3
                        <div key={genre_info.name} className="flex items-center justify-between text-xs px-1">
                            <span className="text-white/90 flex-1 text-left truncate capitalize">{genre_info.name}</span>
                            <div className="w-2/5 bg-white/20 rounded-full h-2.5 mx-2"> {/* Aumentado el ancho un poco */}
                                <div className="bg-teal-400 h-2.5 rounded-full" style={{ width: `${genre_info.percentage || 0}%` }}></div>
                            </div>
                            <span className="text-white/70 w-12 text-right">{genre_info.percentage || 0}%</span>
                        </div>
                    ))}
                </div>
            )}

            {story.type === 'time_machine_music' && (
                 <div className="my-2 p-2 bg-black/20 rounded-md w-full max-w-xs">
                    {story.era_description && <p className="text-md sm:text-lg font-medium text-amber-300">{story.era_description}</p>}
                    {story.data_summary && <p className="mt-1 text-xs text-white/70">{story.data_summary}</p>}
                 </div>
            )}
            
            {/* Para data_summary genérico en algunas historias */}
            {(story.type === 'introspective_song' || story.type === 'anchor_song') && story.data_summary && (
                 <p className="mt-2 text-xs text-white/80 bg-black/20 px-3 py-1.5 rounded-md w-full max-w-xs italic">{story.data_summary}</p>
            )}
            
            {story.type === 'journey_summary_highlights' && story.highlights_list && (
                <ul className="mt-2 space-y-1.5 text-left max-w-xs w-full">
                    {story.highlights_list.map((highlight, index) => (
                        <li key={index} className="text-xs sm:text-sm text-white/90 bg-black/20 p-2 rounded-md flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-yellow-300 flex-shrink-0" />
                            <span>{highlight}</span>
                        </li>
                    ))}
                </ul>
            )}

            {story.type === 'emotional_profile' && story.recommendation && (
                <div className="mt-3 sm:mt-4 p-3 bg-white/10 rounded-lg w-full max-w-xs mx-auto">
                    <h4 className="text-sm font-semibold text-teal-300 mb-1 flex items-center justify-center gap-1.5">
                        <Lightbulb className="w-4 h-4" /> Sugerencia Senti
                    </h4>
                    <p className="text-xs sm:text-sm text-white/85">{story.recommendation}</p>
                </div>
            )}

            {/* No se necesita contenido especial para 'user_reflection', 'intro', 'outro' más allá del título, texto e icono ya manejados */}
            {/* Si 'error_fallback' necesita un renderizado especial, añádelo aquí */}
            {story.type === 'error_fallback' && (
                <XCircle className="w-12 h-12 text-red-400 mt-4" />
            )}
        </>
    );
};

// --- Componente Principal SpotifyWrappedStoriesPage ---
const SpotifyWrappedStoriesPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [stories, setStories] = useState<WrappedStory[] | null>(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [progressKey, setProgressKey] = useState(0); 

  useEffect(() => {
    const navState = location.state as { stories: WrappedStory[] } | null;
    if (navState && Array.isArray(navState.stories) && navState.stories.length > 0) {
      console.log("StoriesPage: Historias recibidas:", navState.stories);
      setStories(navState.stories);
      setCurrentStoryIndex(0);
      const firstStory = navState.stories[0];
      // Verifica si la primera historia tiene una imagen que cargar
      const firstStoryHasImage = !!(firstStory.song_image || (firstStory.artists_data && firstStory.artists_data.length === 1 && firstStory.artists_data[0].image));
      setIsImageLoading(firstStoryHasImage);
      setProgressKey(prev => prev + 1);
    } else {
      console.warn("SpotifyWrappedStoriesPage: No se recibieron historias válidas. Redirigiendo...");
      setError("No se pudieron cargar las historias. Por favor, intenta generar tu Wrapped de nuevo.");
      const timer = setTimeout(() => {
        navigate('/dashboard/spotify-connect', { replace: true }); // Ajusta esta ruta
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [location.state, navigate]);

  const closeStories = useCallback(() => {
    navigate('/dashboard/spotify-connect', { replace: true }); // Ajusta esta ruta
  }, [navigate]);

  const changeStory = useCallback((direction: 'next' | 'prev') => {
    if (!stories) return;
    let newIndex = currentStoryIndex;
    if (direction === 'next') {
      if (currentStoryIndex < stories.length - 1) {
        newIndex = currentStoryIndex + 1;
      } else {
        closeStories(); // Cierra al final
        return;
      }
    } else { 
      newIndex = Math.max(currentStoryIndex - 1, 0);
    }

    if (newIndex !== currentStoryIndex) {
      setCurrentStoryIndex(newIndex);
      const nextStory = stories[newIndex];
      const nextStoryHasImage = !!(nextStory.song_image || (nextStory.artists_data && nextStory.artists_data.length === 1 && nextStory.artists_data[0].image));
      setIsImageLoading(nextStoryHasImage);
      setProgressKey(prev => prev + 1); 
    }
  }, [stories, currentStoryIndex, closeStories]); 

  const handleNextStory = useCallback(() => changeStory('next'), [changeStory]);
  const handlePrevStory = useCallback(() => changeStory('prev'), [changeStory]);

  useEffect(() => {
    if (!stories || stories.length === 0 || currentStoryIndex >= stories.length) return;

    const currentStory = stories[currentStoryIndex];
    if (isImageLoading && (currentStory.song_image || (currentStory.artists_data && currentStory.artists_data.length === 1 && currentStory.artists_data[0].image))) {
        // Si la imagen se está cargando, no iniciar el temporizador de avance automático
        return;
    }
      
    const storyDurations: {[key:string]: number} = {
      'intro': 5000, 
      'outro': 7000, 
      'emotional_profile': 12000, 
      'journey_summary_highlights': 10000, 
      'top_artists_showcase': 9000, // Un poco más si hay varios artistas
      'anchor_song': 8000,
      'introspective_song': 8000,
      'emotional_landscape': 8000,
      'genre_spectrum': 8000,
      'time_machine_music': 7000,
      'user_reflection': 9000, // Dar tiempo para leer y reflexionar
      'error_fallback': 6000,
      'default': 7000
    };
    const storyDuration = (currentStory.type && storyDurations[currentStory.type]) || storyDurations['default'];
    
    const timer = setTimeout(() => {
      handleNextStory();
    }, storyDuration);
    return () => clearTimeout(timer);
    
  }, [currentStoryIndex, stories, isImageLoading, handleNextStory]);

  const handleImageLoaded = () => setIsImageLoading(false);
  const handleImageError = () => {
    setIsImageLoading(false);
    console.warn("Error cargando imagen de la story.");
  };

  if (error) {
    return (
        <div className="fixed inset-0 bg-red-900/80 backdrop-blur-sm flex flex-col items-center justify-center z-[1000] p-4 text-white text-center">
          <XCircle className="w-16 h-16 text-red-300 mb-4" />
          <h2 className="text-2xl font-semibold mb-2">¡Algo salió mal!</h2>
          <p className="mb-6">{error}</p>
          <button 
            onClick={() => navigate('/dashboard/spotify-connect', { replace: true })}
            className="px-6 py-3 bg-white text-red-700 font-semibold rounded-lg shadow-md hover:bg-gray-100 transition-colors"
          >
            Generar de Nuevo
          </button>
        </div>
      );
  }
  
  if (!stories || stories.length === 0) {
    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center z-[1000] p-4 text-white">
            <Sparkles className="w-16 h-16 text-teal-300 mb-4 animate-pulse" />
            <p className="text-xl">Descifrando los secretos de tu música...</p>
        </div>
    );
  }

  const currentStory = stories[currentStoryIndex];
  
  const gradients = [
    "from-indigo-800 via-purple-700 to-pink-700", "from-sky-700 via-cyan-600 to-teal-600", 
    "from-emerald-700 via-green-600 to-lime-600", "from-rose-700 via-fuchsia-700 to-purple-800", 
    "from-amber-600 via-orange-600 to-red-700", "from-slate-700 via-gray-700 to-neutral-800",
    "from-violet-700 via-purple-600 to-fuchsia-600", "from-teal-700 via-emerald-600 to-green-600"
  ];
  const storyBgGradient = gradients[currentStoryIndex % gradients.length];

  let animationDurationSeconds = 7; // default
  // Sincronizar la duración de la animación de la barra de progreso con la duración real de la story
  if (currentStory) {
      const storyDurations: {[key:string]: number} = {
          'intro': 5, 'outro': 7, 'emotional_profile': 12, 
          'journey_summary_highlights': 10, 'top_artists_showcase': 9,
          'anchor_song': 8, 'introspective_song': 8, 'emotional_landscape': 8,
          'genre_spectrum': 8, 'time_machine_music': 7, 'user_reflection': 9,
          'error_fallback': 6, 'default': 7
      };
      animationDurationSeconds = (currentStory.type && storyDurations[currentStory.type]) || storyDurations['default'];
      
      // Si la imagen se está cargando, la barra de progreso debe esperar o reflejar una duración más larga.
      // Por simplicidad, si la imagen se carga, el temporizador de avance automático se detiene.
      // La barra de progreso podría parecer que se llena rápido si la imagen tarda en cargar.
      // Una mejora sería pausar la animación de la barra si isImageLoading es true.
  }


  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-lg flex flex-col items-center justify-center z-[1000] p-2 sm:p-0" onClick={(e) => { if(e.target === e.currentTarget) closeStories();}}>
      <div 
        className={`relative w-full max-w-sm sm:max-w-[calc(100vh*9/16*0.85)] max-h-[95vh] aspect-[9/16] bg-gradient-to-br ${storyBgGradient} rounded-2xl shadow-2xl overflow-hidden flex flex-col p-1`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-3 left-3 right-3 h-[3px] flex space-x-1 z-20">
          {stories.map((s, index) => (
            <div key={`progress-${index}`} className="flex-1 h-full bg-white/40 rounded-sm overflow-hidden">
              <div 
                key={`fill-${index}-${progressKey}`} 
                className={`h-full bg-white ${index === currentStoryIndex ? 'animate-story-progress-fill' : (index < currentStoryIndex ? 'w-full' : 'w-0')}`}
                style={{ 
                    animationDuration: `${animationDurationSeconds}s`,
                    animationPlayState: (isImageLoading && index === currentStoryIndex && (currentStory.song_image || (currentStory.artists_data && currentStory.artists_data.length === 1 && currentStory.artists_data[0].image))) ? 'paused' : 'running'
                }}
              ></div>
            </div>
          ))}
        </div>
        
        <button 
          onClick={closeStories}
          className="absolute top-6 right-3 text-white/80 hover:text-white z-30 p-1.5 bg-black/40 hover:bg-black/60 rounded-full"
          aria-label="Cerrar historias"
        >
          <XCircle className="w-5 h-5" />
        </button>

        <div className="flex-grow flex flex-col justify-center items-center text-center px-4 pt-12 pb-6 text-white relative z-10 overflow-y-auto scrollbar-hide">
          {currentStory && <StoryContentRenderer story={currentStory} isImageLoading={isImageLoading} onImageLoaded={handleImageLoaded} onImageError={handleImageError} />}
        </div>

        <div 
          className="absolute left-0 top-0 h-full w-1/2 cursor-pointer z-20"
          onClick={handlePrevStory}
          aria-label="Historia anterior"
        />
        <div 
          className="absolute right-0 top-0 h-full w-1/2 cursor-pointer z-20"
          onClick={handleNextStory}
          aria-label="Siguiente historia"
        />
      </div>
      <style>{`
        @keyframes storyProgressFill {
          from { width: 0%; }
          to { width: 100%; }
        }
        .animate-story-progress-fill {
          animation: storyProgressFill linear forwards;
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default SpotifyWrappedStoriesPage;