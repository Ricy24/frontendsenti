import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, RefreshCw } from 'lucide-react';
import { Therapy, Plant } from '../types/profile';

const plantDesigns: { [key: string]: string } = {
  Cactus: '/SVG/planta1.svg',
  Suculenta: '/SVG/planta2.svg',
  Helecho: '/SVG/planta3.svg',
  Rosa: '/SVG/planta4.svg',
  Lavanda: '/SVG/planta5.svg',
  Girasol: '/SVG/planta1.svg',
  Roble: '/SVG/arboles/arbol1.webp',
  Pino: '/SVG/arboles/arbol2.webp',
  Cerezo: '/SVG/arboles/arbol3.webp',
};

interface PlantCardProps {
  therapy: Therapy;
  plant?: Plant;
  isOwnProfile: boolean;
  onCarePlant: (terapiaId: number) => void;
  onCustomizePlant: () => void;
}

const PlantCard: React.FC<PlantCardProps> = ({ therapy, plant, isOwnProfile, onCarePlant, onCustomizePlant }) => {
  if (!plant) return <div className="h-10"></div>;

  const plantImage = plantDesigns[plant.design] || '/SVG/planta1.svg';

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="mt-4 bg-gradient-to-br from-emerald-50 to-green-100 rounded-xl p-5 border border-emerald-200/50 shadow-sm"
    >
      <div className="flex items-center gap-4 mb-4">
        <img src={plantImage} alt={plant.design} className="w-14 h-14 sm:w-16 sm:h-16 object-contain flex-shrink-0" />
        <div className="flex-grow">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">{plant.name || 'Mi Planta'}</h3>
          <p className="text-sm text-emerald-700 font-medium">Nivel {plant.level ?? '?'}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm mb-4">
        <div className="bg-white/60 rounded-lg p-3 shadow-xs">
          <p className="text-gray-500">Diseño</p>
          <p className="font-medium text-gray-800 truncate">{plant.design || 'Estándar'}</p>
        </div>
        <div className="bg-white/60 rounded-lg p-3 shadow-xs">
          <p className="text-gray-500">Tipo</p>
          <p className="font-medium text-gray-800 truncate">{plant.type || 'Común'}</p>
        </div>
        {isOwnProfile && (
          <div className="bg-white/60 rounded-lg p-3 shadow-xs">
            <p className="text-gray-500">Racha</p>
            <p className="font-medium text-gray-800">{plant.current_streak ?? 0} días</p>
          </div>
        )}
      </div>
      {isOwnProfile && (
        <div className="flex flex-col sm:flex-row gap-3">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onCarePlant(therapy.id)}
            className="flex-1 py-2 px-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium"
          >
            <Sparkles className="w-4 h-4" /> Cuidar Planta
          </motion.button>
          {therapy.es_lider && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onCustomizePlant}
              className="sm:flex-none px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 transition-all duration-200 flex items-center gap-2 justify-center text-sm font-medium"
            >
              <RefreshCw className="w-4 h-4" /> Renombrar
            </motion.button>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default PlantCard;