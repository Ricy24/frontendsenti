import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Check, RefreshCw, User, Sparkles, Edit3 } from 'lucide-react';
import { PlantType } from './types';

interface PlantSelectionModalProps {
  plantTypes: PlantType[];
  selectedPlantType: string;
  setSelectedPlantType: (type: string) => void;
  plantName: string;
  setPlantName: (name: string) => void;
  onConfirm: (plantType: string, plantName: string) => void;
  loading: boolean;
  tipoTerapia?: 'individual' | 'pareja' | 'familiar';
  isOpen?: boolean;
  onClose?: () => void;
}

const PlantSelectionModal = ({
  plantTypes,
  selectedPlantType,
  setSelectedPlantType,
  plantName,
  setPlantName,
  onConfirm,
  loading,
}: PlantSelectionModalProps) => {
  const [selectedInfo, setSelectedInfo] = useState<PlantType | null>(null);

  // Update selectedInfo when selectedPlantType changes
  useEffect(() => {
    if (selectedPlantType) {
      const info = plantTypes.find(plant => plant.name === selectedPlantType) || null;
      setSelectedInfo(info);
    } else {
      setSelectedInfo(null);
    }
  }, [selectedPlantType, plantTypes]);

  const handleSelection = (name: string) => {
    console.log('Seleccionando planta:', name);
    setSelectedPlantType(name);
  };

  const handleConfirmClick = () => {
    console.log('Planta seleccionada al confirmar:', selectedPlantType, 'Nombre:', plantName);
    if (!selectedPlantType || loading) {
      console.log('No se puede confirmar: planta no seleccionada o cargando');
      return;
    }
    onConfirm(selectedPlantType, plantName);
  };
  
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlantName(e.target.value);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gradient-to-br from-white to-blue-50/90 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="relative bg-white p-6 rounded-2xl shadow-lg w-full max-w-md border border-blue-100 overflow-hidden"
      >
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 z-0"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-green-50 rounded-full -ml-12 -mb-12 z-0"></div>
        
        <button
          type="button"
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-5"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="relative z-20">
          <div className="flex items-center gap-2 text-lg font-medium text-gray-800 mb-1">
            <User className="w-5 h-5 text-teal-500" />
            <span>Tu Planta Personal</span>
          </div>
          
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Elige el compañero de tu bienestar personal
          </h2>
          
          <p className="text-sm text-gray-600 mb-6">
            Esta planta simbolizará tu crecimiento y transformación a lo largo de tu proceso terapéutico. 
            Crecerá contigo en cada paso de tu camino hacia el bienestar.
          </p>
          
          <div className="grid grid-cols-3 gap-3 mb-4">
            {plantTypes.map((plant) => (
              <motion.button
                key={plant.name}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSelection(plant.name)}
                className={`p-3 rounded-xl flex flex-col items-center gap-2 transition-all duration-200 ${
                  selectedPlantType === plant.name
                    ? 'bg-gradient-to-b from-green-50 to-blue-50 border-2 border-blue-400 shadow-md'
                    : 'bg-white hover:bg-blue-50 border border-gray-200 hover:shadow-md hover:border-blue-200'
                }`}
              >
                {selectedPlantType === plant.name && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1.5 -right-1.5 bg-green-500 rounded-full p-1 shadow-md"
                  >
                    <Check className="w-3 h-3 text-white" />
                  </motion.div>
                )}
                
                <div className={`w-14 h-14 flex items-center justify-center ${
                  selectedPlantType === plant.name ? 'scale-110' : ''
                }`}>
                  <img
                    src={plant.image}
                    alt={plant.name}
                    className="w-12 h-12 object-contain transition-all duration-300"
                  />
                </div>
                
                <span className={`text-xs font-medium mt-1 line-clamp-1 ${
                  selectedPlantType === plant.name ? 'text-blue-700' : 'text-gray-700'
                }`}>
                  {plant.name}
                </span>
              </motion.button>
            ))}
          </div>
          
          {selectedInfo && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-green-50 to-blue-50 border border-blue-100 rounded-xl p-4 mb-5 flex flex-col shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-white p-2 rounded-lg shadow-sm">
                  <img 
                    src={selectedInfo.image} 
                    alt={selectedInfo.name}
                    className="w-16 h-16 object-contain"
                  />
                </div>
                <div>
                  <h4 className="font-medium text-blue-800">{selectedInfo.name}</h4>
                  <p className="text-sm text-blue-600">
                    {selectedInfo.description || 'Esta planta simboliza fortaleza y crecimiento.'}
                  </p>
                </div>
              </div>
              
              <div className="relative">
                <label htmlFor="plantName" className="block text-sm font-medium text-blue-700 mb-1 flex items-center gap-1">
                  <Edit3 className="w-3.5 h-3.5" />
                  Dale un nombre a tu planta
                </label>
                <input
                  id="plantName"
                  type="text"
                  value={plantName}
                  onChange={handleNameChange}
                  placeholder="Mi compañero de bienestar"
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none transition-all bg-white/80"
                  maxLength={50}
                />
                <p className="text-xs text-blue-500 mt-1 italic">
                  Un nombre especial fortalecerá tu conexión con ella
                </p>
              </div>
            </motion.div>
          )}
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleConfirmClick}
            disabled={!selectedPlantType || loading}
            className="w-full py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl flex items-center justify-center gap-2 hover:from-green-600 hover:to-blue-600 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-sm font-medium"
          >
            {loading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            Comenzar mi camino con esta planta
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PlantSelectionModal;