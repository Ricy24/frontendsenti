import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { completeChallenge } from '../../../services/api'; // Importa la función MODIFICADA
import { UserChallenge } from '../../../types/therapy';
import { compressVideo } from '../../../utils/videoCompressor';
import { Camera, Upload, AlertCircle, Clock, ArrowLeft, CheckCircle, Video, Settings, FilmReel } from 'lucide-react';

const VideoChallenge: React.FC<{ challenge: UserChallenge }> = ({ challenge }) => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const [videoFile, setVideoFile] = useState<File | null>(null); // Original seleccionado
  const [processedVideo, setProcessedVideo] = useState<File | null>(null); // El que se subirá (comprimido o no)
  const [videoURL, setVideoURL] = useState<string | null>(null); // Para vista previa
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false); // Para simular compresión
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoInfo, setVideoInfo] = useState<{
    originalSize: string;
    compressedSize: string;
    duration: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const MAX_DURATION = 30; // Segundos
  const MAX_SIZE_MB = 20; // MB

  // Limpieza de URL
  useEffect(() => {
    return () => {
      if (videoURL) {
        URL.revokeObjectURL(videoURL);
      }
    };
  }, [videoURL]);

  // --- Funciones de Manejo de Video ---
  const checkVideoDuration = (file: File): Promise<number> => {
     return new Promise((resolve, reject) => {
       // Crear elemento de video temporal para leer metadatos
      const videoElement = document.createElement('video');
      videoElement.preload = 'metadata';
      videoElement.onloadedmetadata = () => {
        window.URL.revokeObjectURL(videoElement.src); // Liberar memoria
        resolve(videoElement.duration);
      };
      videoElement.onerror = (err) => {
        console.error("Error loading video metadata:", err);
        reject("No se pudo cargar la información del video.");
      };
      videoElement.src = URL.createObjectURL(file);
    });
  };

  // Función centralizada para procesar video
  const processVideoFile = async (file: File) => {
    try {
      setIsProcessing(true);
      setError(null);

      if (!file.type.startsWith('video/')) {
        throw new Error('El archivo seleccionado no es un video');
      }

      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > MAX_SIZE_MB) {
        throw new Error(`El archivo es demasiado grande (${fileSizeMB.toFixed(1)}MB). Máximo: ${MAX_SIZE_MB}MB`);
      }

      setVideoFile(file);
      const duration = await checkVideoDuration(file);
      setVideoDuration(duration);

      if (duration > MAX_DURATION) {
        throw new Error(`El video es demasiado largo (${Math.round(duration)}s). Máximo: ${MAX_DURATION}s`);
      }

      setVideoURL(URL.createObjectURL(file));
      setProcessedVideo(file);
      
      // Actualizar información del video
      setVideoInfo({
        originalSize: `${fileSizeMB.toFixed(1)}MB`,
        compressedSize: `${fileSizeMB.toFixed(1)}MB`,
        duration: `${Math.round(duration)}s`
      });

    } catch (err: any) {
      setError(err.message || 'Error al procesar el video');
      setVideoFile(null);
      setProcessedVideo(null);
      if (videoURL) {
        URL.revokeObjectURL(videoURL);
        setVideoURL(null);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVideoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processVideoFile(file);
    }
  };

  // --- Completar Reto ---
  const handleComplete = async () => {
    if (!processedVideo) {
      setError('Selecciona o procesa un video válido para subir.');
      return;
    }
     if (videoDuration && videoDuration > MAX_DURATION) {
       setError(`El video es demasiado largo (${Math.round(videoDuration)}s). Máximo permitido: ${MAX_DURATION} segundos.`);
       return;
     }

    setError(null);
    setIsUploading(true);

    try {
      // 1. Crear FormData
      const formData = new FormData();

      // 2. Añadir IDs
       const idToUse = challengeId ? parseInt(challengeId, 10) : challenge.id;
       const terapiaId = typeof challenge.terapia === 'number'
                         ? challenge.terapia
                         : challenge.terapia?.id;

      if (!idToUse || terapiaId === null || terapiaId === undefined) {
        throw new Error('Falta ID del reto o ID de la terapia.');
      }
      formData.append('user_challenge_id', String(idToUse));
      formData.append('terapia_id', String(terapiaId));

      // 3. Añadir el archivo procesado ('challenge_file')
      formData.append('challenge_file', processedVideo, processedVideo.name);

      // 4. Llamar a la API
      await completeChallenge(formData);

      // 5. Navegar
      navigate('/dashboard/therapy');

    } catch (err: any) {
      console.error('Error al completar el reto (Video):', err);
      setError(err.message || 'Error al subir el video.');
    } finally {
      setIsUploading(false);
    }
  };

  // Trigger para input file oculto
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Agregar estado para drag & drop
  const [isDragging, setIsDragging] = useState(false);

  // Manejar drag & drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) {
      await processVideoFile(file);
    } else {
      setError('Por favor, selecciona un archivo de video válido');
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-gray-100/40 via-white/60 to-gray-100/40 flex items-center justify-center backdrop-blur-xl">
      <div className="max-w-4xl w-full bg-white/80 backdrop-blur-md p-6 md:p-8 rounded-3xl shadow-lg border border-white/20">
        <div className="space-y-6">
          {/* Header */}
          <div className="border-b border-gray-100 pb-4">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                {challenge.challenge.title}
              </h1>
              <span className="px-3 py-1 bg-gray-900/5 backdrop-blur-sm text-gray-700 rounded-full text-sm font-medium">
                Reto de video
              </span>
            </div>
            <p className="text-gray-600 text-base md:text-lg leading-relaxed">
              {challenge.challenge.description}
            </p>
          </div>

          {/* Video Upload Area */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Vista previa del video */}
              <div className="flex-1">
                {videoURL ? (
                  <div className="relative rounded-2xl overflow-hidden bg-black/5">
                    <video
                      controls
                      src={videoURL}
                      className="w-full h-[400px] object-contain rounded-2xl"
                    />
                    {videoInfo && (
                      <div className="absolute top-4 right-4 bg-black/60 text-white text-xs px-3 py-2 rounded-lg backdrop-blur-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-300">Tamaño:</span>
                          <span className="font-medium">{videoInfo.originalSize}</span>
                          {videoInfo.originalSize !== videoInfo.compressedSize && (
                            <>
                              <span className="text-gray-400">→</span>
                              <span className="font-medium text-green-400">{videoInfo.compressedSize}</span>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    ref={dropZoneRef}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={triggerFileInput}
                    className={`relative flex flex-col items-center justify-center h-[400px] border-2 border-dashed 
                      rounded-2xl cursor-pointer transition-all duration-200
                      ${isDragging 
                        ? 'border-indigo-500 bg-indigo-50/50' 
                        : 'border-gray-300 hover:border-indigo-300 hover:bg-gray-50/50'}`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*"
                      onChange={handleVideoChange}
                      onClick={e => e.stopPropagation()}
                      className="hidden"
                    />
                    
                    <div className="flex flex-col items-center space-y-4">
                      <div className={`p-4 rounded-full ${isDragging ? 'bg-indigo-100' : 'bg-gray-100'}`}>
                        <Camera className={`w-8 h-8 ${isDragging ? 'text-indigo-500' : 'text-gray-400'}`} />
                      </div>
                      <div className="text-center space-y-2">
                        <p className="text-sm font-medium text-gray-700">
                          {isProcessing ? 'Procesando video...' : 'Selecciona o arrastra un video'}
                        </p>
                        <p className="text-xs text-gray-500">
                          MP4, MOV o AVI (máx. {MAX_SIZE_MB}MB)
                        </p>
                      </div>
                    </div>

                    {isProcessing && (
                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <div className="flex flex-col items-center space-y-3">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
                          <p className="text-sm text-gray-600">Procesando video...</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Panel lateral */}
              {videoURL && (
                <div className="w-full md:w-72 space-y-6 p-4 bg-white/60 backdrop-blur-md rounded-2xl border border-white/20">
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Settings className="w-4 h-4" /> Información del video
                    </h3>
                    
                    {/* Mostrar progreso de compresión */}
                    {isProcessing && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Comprimiendo</span>
                          <span>{compressionProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${compressionProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Información del video */}
                    {videoInfo && !isProcessing && (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-sm">
                          <span>Duración</span>
                          <span>{videoInfo.duration}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span>Tamaño original</span>
                          <span>{videoInfo.originalSize}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span>Tamaño final</span>
                          <span>{videoInfo.compressedSize}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mensaje de Error */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-start text-sm">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {/* Botones de acción */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">
          <button
            onClick={() => navigate('/dashboard/therapy')}
            className="w-full sm:w-auto flex items-center justify-center px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-700 transition-colors text-sm disabled:opacity-50"
            disabled={isUploading}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver
          </button>
          <button
            onClick={handleComplete}
            // Deshabilitar si no hay video procesado, si se está subiendo, procesando o si excede duración
            disabled={!processedVideo || isUploading || isProcessing || (videoDuration !== null && videoDuration > MAX_DURATION)}
            className={`w-full sm:w-auto flex items-center justify-center px-6 py-2 rounded-lg transition-colors text-white text-sm ${
              !processedVideo || isUploading || isProcessing || (videoDuration !== null && videoDuration > MAX_DURATION)
                ? 'bg-indigo-300 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isUploading ? (
              <>
                <span className="animate-spin mr-2">●</span>
                Subiendo...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Completar reto
              </>
            )}
          </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoChallenge;