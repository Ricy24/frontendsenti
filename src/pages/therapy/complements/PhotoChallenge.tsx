import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { completeChallenge } from '../../../services/api'; // Importa la función MODIFICADA
import { UserChallenge } from '../../../types/therapy';
import { ArrowLeft, CheckCircle, AlertCircle, Upload } from 'lucide-react'; // Iconos
import { compressImage } from '../../../utils/imageCompressor';
import { Camera, Image as ImageIcon, Sparkles, Filter, Share2, Download, Sliders, Crop, Maximize2, Volume2, Grid, Sun } from 'lucide-react';

const PhotoChallenge: React.FC<{ challenge: UserChallenge }> = ({ challenge }) => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState<string>('none');
  const [imageStats, setImageStats] = useState<{width: number; height: number; size: string} | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [activeTab, setActiveTab] = useState('filters');
  const [showGrid, setShowGrid] = useState(false);
  const navigate = useNavigate();

  const filters = {
    'none': { name: 'Original', class: '' },
    'grayscale(100%)': { name: 'Mono', class: 'border-b-2 border-indigo-500' },
    'sepia(60%)': { name: 'Retro', class: '' },
    'saturate(150%) brightness(110%)': { name: 'Vivid', class: '' },
    'hue-rotate(90deg)': { name: 'Fresh', class: '' },
    'contrast(110%) brightness(110%)': { name: 'Crisp', class: '' },
  };

  const adjustments = {
    brightness: {
      min: 50,
      max: 150,
      value: brightness,
      setValue: setBrightness,
      icon: <Sun className="w-4 h-4" />,
      label: 'Brillo'
    },
    contrast: {
      min: 50,
      max: 150,
      value: contrast,
      setValue: setContrast,
      icon: <Sliders className="w-4 h-4" />,
      label: 'Contraste'
    }
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        // Agregar estadísticas de la imagen
        setImageStats({
          width: (await createImageBitmap(file)).width,
          height: (await createImageBitmap(file)).height,
          size: (file.size / (1024 * 1024)).toFixed(2) + 'MB'
        });
        setIsUploading(true);
        const compressedFile = await compressImage(file);
        setPhotoFile(compressedFile);
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(URL.createObjectURL(compressedFile));
      } catch (err) {
        setError('Error al procesar la imagen');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleComplete = async () => {
    if (!photoFile) {
      setError('Selecciona una foto para subir.');
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      // 1. Crear FormData
      const formData = new FormData();

      // 2. Añadir IDs
      const idToUse = challengeId ? parseInt(challengeId, 10) : challenge.id;
       // Corrección: Extraer terapiaId de forma segura
       const terapiaId = typeof challenge.terapia === 'number'
         ? challenge.terapia
         : challenge.terapia?.id; // Asume que si es objeto, tiene 'id'

      if (!idToUse || terapiaId === null || terapiaId === undefined) {
        throw new Error('Falta ID del reto o ID de la terapia.');
      }

      formData.append('user_challenge_id', String(idToUse));
      formData.append('terapia_id', String(terapiaId));

      // 3. Añadir el archivo con la clave 'challenge_file'
      formData.append('challenge_file', photoFile, photoFile.name);

      // 4. Llamar a la función API con FormData
      await completeChallenge(formData);

      // 5. Navegar
      navigate('/dashboard/therapy');

    } catch (err: any) {
      console.error('Error al completar el reto (Foto):', err);
      setError(err.message || 'Error al subir la foto.');
    } finally {
      setIsUploading(false);
    }
  };

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleChangePhoto = () => {
    setPhotoFile(null);
    setPreviewUrl(null);
    setSelectedFilter('none');
    setBrightness(100);
    setContrast(100);
    setActiveTab('filters');
  };

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-gray-100/40 via-white/60 to-gray-100/40 flex items-center justify-center backdrop-blur-xl">
      <div className="max-w-4xl w-full bg-white/80 backdrop-blur-md p-6 md:p-8 rounded-3xl shadow-lg border border-white/20 transition-all duration-300">
        {/* Agregar confetti condicional */}
        {showConfetti && <div className="absolute inset-0 z-50 pointer-events-none animate-confetti" />}

        <div className="space-y-6">
          {/* Header con estilo iOS */}
          <div className="border-b border-gray-100 pb-4">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                {challenge.challenge.title}
              </h1>
              <span className="px-3 py-1 bg-gray-900/5 backdrop-blur-sm text-gray-700 rounded-full text-sm font-medium">
                Reto de captura visual
              </span>
            </div>
            <p className="text-gray-600 text-base md:text-lg leading-relaxed">
              {challenge.challenge.description}
            </p>
          </div>

          <div className="space-y-4">
            {/* Área principal de la imagen */}
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                {previewUrl ? (
                  <div className="relative group">
                    <div className="relative rounded-2xl overflow-hidden bg-black/5 backdrop-blur-sm">
                      <img 
                        src={previewUrl} 
                        alt="Vista previa" 
                        className="w-full h-[400px] object-contain rounded-2xl transition-all duration-300"
                        style={{ 
                          filter: `${selectedFilter} brightness(${brightness}%) contrast(${contrast}%)`,
                        }}
                      />
                      {showGrid && (
                        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                          {[...Array(9)].map((_, i) => (
                            <div key={i} className="border border-white/30" />
                          ))}
                        </div>
                      )}
                      {/* Controles flotantes estilo iOS */}
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={handleChangePhoto}
                          className="p-2 rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/30 transition-all"
                          title="Cambiar imagen"
                        >
                          <Camera className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => setShowGrid(!showGrid)}
                          className="p-2 rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/30 transition-all"
                          title="Mostrar cuadrícula"
                        >
                          <Grid className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <label 
                    htmlFor="photo-upload" 
                    className="relative flex flex-col items-center justify-center h-[400px] rounded-2xl border-2 border-dashed 
                      border-gray-300/50 bg-gray-50/50 backdrop-blur-sm hover:bg-gray-100/50 
                      transition-all duration-300 cursor-pointer group"
                  >
                    <div className="flex flex-col items-center space-y-4 group-hover:scale-105 transition-transform">
                      <div className="p-4 rounded-full bg-gray-100/80 backdrop-blur-sm">
                        <Camera className="w-8 h-8 text-gray-500" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-gray-700">
                          Seleccionar imagen
                        </p>
                        <p className="text-sm text-gray-500">
                          o arrastrar y soltar aquí
                        </p>
                      </div>
                    </div>
                    <input 
                      id="photo-upload" 
                      type="file" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handlePhotoChange}
                      disabled={isUploading}
                    />
                  </label>
                )}
              </div>

              {/* Panel lateral de edición estilo iOS */}
              {previewUrl && (
                <div className="w-full md:w-72 space-y-6 p-4 bg-white/60 backdrop-blur-md rounded-2xl border border-white/20">
                  {/* Tabs de edición */}
                  <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                    {[
                      ['filters', 'Filtros'],
                      ['adjust', 'Ajustes'],
                      ['info', 'Detalles']
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        onClick={() => setActiveTab(value)}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all
                          ${activeTab === value 
                            ? 'bg-white text-gray-800 shadow-sm' 
                            : 'text-gray-600 hover:bg-white/50'}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Contenido según tab activo */}
                  <div className="space-y-4">
                    {activeTab === 'filters' && (
                      <div className="grid grid-cols-3 gap-2">
                        {Object.entries(filters).map(([value, {name, class: borderClass}]) => (
                          <button
                            key={value}
                            onClick={() => setSelectedFilter(value)}
                            className={`p-2 rounded-xl transition-all ${
                              selectedFilter === value
                                ? 'bg-gray-900/5 text-gray-800'
                                : 'hover:bg-gray-900/5 text-gray-600'
                            } ${borderClass}`}
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                    )}

                    {activeTab === 'adjust' && (
                      <div className="space-y-4">
                        {Object.entries(adjustments).map(([key, {min, max, value, setValue, icon, label}]) => (
                          <div key={key} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                {icon}
                                <span>{label}</span>
                              </div>
                              <span className="text-xs text-gray-500">{value}%</span>
                            </div>
                            <input
                              type="range"
                              min={min}
                              max={max}
                              value={value}
                              onChange={(e) => setValue(Number(e.target.value))}
                              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer
                                focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTab === 'info' && imageStats && (
                      <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-700">Información</h3>
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                          <div>Dimensiones:</div>
                          <div>{imageStats.width} x {imageStats.height}</div>
                          <div>Tamaño:</div>
                          <div>{imageStats.size}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Barra de progreso mejorada */}
            {isUploading && (
              <div className="relative w-full">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <span className="absolute right-0 -top-6 text-xs text-gray-500">
                  {uploadProgress}%
                </span>
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start animate-pulse">
              <AlertCircle className="h-5 w-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Botones con estilo iOS */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">
            <button
              onClick={() => navigate('/dashboard/therapy')}
              className="w-full sm:w-auto flex items-center justify-center px-6 py-3 
                      bg-gray-100/80 backdrop-blur-sm text-gray-700 rounded-xl
                      hover:bg-gray-200/80 transition-all duration-200 
                      text-sm font-medium group"
              disabled={isUploading}
            >
              <ArrowLeft className="mr-2 h-5 w-5 group-hover:-translate-x-1 transition-transform" /> 
              Volver
            </button>
            <button
              onClick={async () => {
                setShowConfetti(true);
                await handleComplete();
                setTimeout(() => setShowConfetti(false), 3000);
              }}
              className={`w-full sm:w-auto flex items-center justify-center px-6 py-3 
                      rounded-xl text-white transition-all duration-200 
                      text-sm font-medium group backdrop-blur-sm
                      ${!photoFile || isUploading
                        ? 'bg-gray-300/80 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:shadow-lg hover:-translate-y-0.5'
                      }`}
              disabled={!photoFile || isUploading}
            >
              <Sparkles className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
              {isUploading ? 'Subiendo...' : 'Completar Reto'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoChallenge;