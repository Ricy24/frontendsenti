import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, RefreshCw, Sparkles, Heart, Home, User } from 'lucide-react';
import { PlantType } from './types';

interface PlantSelectionModalProps {
  tipoTerapia: 'individual' | 'pareja' | 'familiar' | '';
  plantTypes: PlantType[];
  selectedPlantType: string;
  setSelectedPlantType: (type: string) => void;
  onConfirm: () => void;
  loading: boolean;
}

const PlantSelectionModal = ({
  tipoTerapia,
  plantTypes,
  selectedPlantType,
  setSelectedPlantType,
  onConfirm,
  loading,
}: PlantSelectionModalProps) => {
  const [selectedInfo, setSelectedInfo] = useState<PlantType | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);
  
  // Find the complete plant object when selection changes
  const findSelectedPlant = (name: string) => {
    return plantTypes.find(plant => plant.name === name) || null;
  };
  
  const handleSelection = (name: string) => {
    setSelectedPlantType(name);
    setSelectedInfo(findSelectedPlant(name));
  };

  const handleConfirmClick = () => {
    if (!selectedPlantType || loading) return;
    setShowConfirmation(true);
    
    // After animation completes, call the actual onConfirm
    setTimeout(() => {
      setAnimationComplete(true);
      setTimeout(() => {
        onConfirm();
      }, 500);
    }, 2000);
  };

  const getTherapyIcon = () => {
    switch (tipoTerapia) {
      case 'individual':
        return <User className="w-5 h-5 text-teal-500" />;
      case 'pareja':
        return <Heart className="w-5 h-5 text-rose-500" />;
      case 'familiar':
        return <Home className="w-5 h-5 text-amber-500" />;
      default:
        return <Sparkles className="w-5 h-5 text-blue-500" />;
    }
  };

  const getTherapyName = () => {
    switch (tipoTerapia) {
      case 'individual':
        return 'personal';
      case 'pareja':
        return 'de pareja';
      case 'familiar':
        return 'familiar';
      default:
        return '';
    }
  };

  const getTherapyPlant = () => {
    switch (tipoTerapia) {
      case 'individual':
        return 'Planta Personal';
      case 'pareja':
        return 'Planta de Conexión';
      case 'familiar':
        return 'Árbol Familiar';
      default:
        return 'Planta';
    }
  };

  const getWellnessMessage = () => {
    switch (tipoTerapia) {
      case 'individual':
        return 'Esta planta simbolizará tu crecimiento y transformación a lo largo de tu proceso terapéutico. Crecerá contigo en cada paso de tu camino hacia el bienestar.';
      case 'pareja':
        return 'Esta planta simbolizará el fortalecimiento de su vínculo y evolución como pareja. Crecerá junto a ustedes mientras cultivan una relación más consciente y armónica.';
      case 'familiar':
        return 'Este árbol representará los lazos que unen a tu familia y su crecimiento conjunto. Se fortalecerá a medida que mejoren su comunicación y conexión familiar.';
      default:
        return 'Esta planta te acompañará en tu proceso terapéutico, creciendo y transformándose junto a ti.';
    }
  };

  return (
    <motion.div
      key="plant-selection-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gradient-to-br from-white to-blue-50/90 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <AnimatePresence>
        {showConfirmation && selectedInfo ? (
          <motion.div
            key="confirmation-animation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 bg-gradient-to-br from-green-50 to-blue-50/95 backdrop-blur-lg flex flex-col items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ 
                scale: animationComplete ? 0.8 : 1.2, 
                opacity: animationComplete ? 0 : 1,
                y: animationComplete ? -100 : 0
              }}
              transition={{ 
                duration: 0.8,
                rotate: { duration: 1.5, ease: "easeInOut" }
              }}
              className="relative flex flex-col items-center"
            >
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 2,
                  times: [0, 0.8, 1],
                  ease: "easeInOut"
                }}
                className="bg-white rounded-full p-8 shadow-lg"
              >
                <img 
                  src={selectedInfo.image}
                  alt={selectedInfo.name}
                  className="w-40 h-40 object-contain"
                />
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: animationComplete ? 0 : 1, y: animationComplete ? -20 : 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="mt-6 text-center"
              >
                <h2 className="text-2xl font-bold text-blue-800 mb-2">{selectedInfo.name}</h2>
                <p className="text-green-700 font-medium max-w-md text-center px-6">
                  {selectedInfo.description || `Esta ${tipoTerapia === 'familiar' ? 'árbol' : 'planta'} simboliza fortaleza y crecimiento.`}
                </p>
              </motion.div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: animationComplete ? 1 : 0, 
                scale: animationComplete ? 1 : 0 
              }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="absolute bottom-16 flex flex-col items-center"
            >
              <div className="relative">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute inset-0 bg-green-400 rounded-full opacity-30"
                ></motion.div>
                <Sparkles className="w-12 h-12 text-green-600" />
              </div>
              <p className="text-blue-800 font-medium mt-4">Comenzando tu viaje...</p>
            </motion.div>
            
          </motion.div>
        ) : (
          <motion.div
            key="selection-modal"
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
              onClick={() => setSelectedPlantType('')}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-1">
                {getTherapyIcon()}
                <h3 className="text-lg font-medium text-gray-500">
                  {getTherapyPlant()}
                </h3>
              </div>
              
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Elige el compañero de tu bienestar {getTherapyName()}
              </h2>
              
              <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                {getWellnessMessage()}
              </p>
              
              <div className="grid grid-cols-3 gap-3 mb-4">
                {plantTypes.map((plant) => (
                  <motion.button
                    key={plant.name}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSelection(plant.name)}
                    className={`p-3 rounded-xl flex flex-col items-center gap-2 transition-all duration-200 relative ${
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
                  className="bg-gradient-to-r from-green-50 to-blue-50 border border-blue-100 rounded-xl p-4 mb-5 flex items-center gap-3 shadow-sm"
                >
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
                      {selectedInfo.description || `Esta ${tipoTerapia === 'familiar' ? 'árbol' : 'planta'} simboliza fortaleza y crecimiento.`}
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
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PlantSelectionModal;