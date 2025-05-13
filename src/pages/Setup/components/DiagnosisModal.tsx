// src/pages/Setup/components/DiagnosisModal.tsx
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Award, BarChart2, Lightbulb } from 'lucide-react';
import { DiagnosisData } from './types';

interface DiagnosisModalProps {
  diagnosisData: DiagnosisData;
  onNext: () => void;
}

const DiagnosisModal = ({ diagnosisData, onNext }: DiagnosisModalProps) => {
  // Helper function to get severity color
  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'moderate': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  // Helper function to get metric circle style
  const getMetricStyle = (score: number) => {
    if (score >= 75) return 'bg-gradient-to-br from-red-500 to-red-600 border-red-300';
    if (score >= 40) return 'bg-gradient-to-br from-yellow-400 to-yellow-500 border-yellow-300';
    return 'bg-gradient-to-br from-green-400 to-green-500 border-green-300';
  };

  // Helper for section animations
  const sectionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.1 * i,
        duration: 0.5,
        ease: "easeOut"
      }
    })
  };

  return (
    <motion.div
      key="diagnosis-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col h-[90vh] sm:h-[85vh] overflow-hidden"
      >
        {/* Compact Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-200 via-indigo-100 to-sky-200 rounded-full blur-md opacity-60" />
              <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full w-full h-full flex items-center justify-center shadow-md">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Tu Diagnóstico Inicial</h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Resultados para apoyo: <span className="font-semibold text-blue-700 capitalize">{diagnosisData?.support_choice || 'desconocido'}</span>
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={onNext}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg flex items-center gap-2 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 text-sm font-medium shadow-md"
          >
            Continuar <ArrowRight className="w-4 h-4 ml-1" />
          </motion.button>
        </div>

        {/* Maximized Scrollable Content Area */}
        <div className="flex-grow overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6 bg-gradient-to-b from-white to-gray-50">
          {/* Top info with Senti branding */}
          <div className="flex flex-wrap items-center justify-between text-xs text-gray-500 mb-1">
            <p className="italic">Este es un diagnóstico preliminar sujeto a evaluación profesional</p>
            <p className="flex items-center">
              Generado por 
              <span className="font-semibold text-blue-600 ml-1 flex items-center">
                senti
                <Sparkles className="w-3 h-3 text-blue-500 ml-1" />
              </span>
            </p>
          </div>

          {/* Diagnóstico General with icon - more compact */}
          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
            className="bg-white p-4 sm:p-5 rounded-xl border border-blue-100 shadow-md"
          >
            <div className="flex gap-3 items-start">
              <div className="p-2 bg-blue-100 rounded-lg shrink-0">
                <Award className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-gray-800 mb-2">Diagnóstico General</h4>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed">{diagnosisData.diagnosis || 'Análisis no disponible.'}</p>
                {diagnosisData.severity && (
                  <div className="flex flex-wrap items-center mt-3 pt-3 border-t border-gray-100 gap-2">
                    <span className="text-sm text-gray-600 font-medium">Nivel de severidad:</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold inline-block ${getSeverityColor(diagnosisData.severity)}`}>
                      {diagnosisData.severity.charAt(0).toUpperCase() + diagnosisData.severity.slice(1)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Análisis Detallado por Área with improved metrics */}
          {diagnosisData.metrics && diagnosisData.metrics.length > 0 && (
            <motion.div
              custom={2}
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white p-4 sm:p-5 rounded-xl border border-blue-100 shadow-md"
            >
              <div className="flex gap-3 items-start mb-4">
                <div className="p-2 bg-blue-100 rounded-lg shrink-0">
                  <BarChart2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-800">Análisis Detallado por Área</h4>
                  <p className="text-xs sm:text-sm text-gray-500">Evaluación de factores clave en tu situación</p>
                </div>
              </div>
              
              {/* Responsive Grid with animated metrics - improved for small screens */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-5 place-items-center">
                {diagnosisData.metrics.map((metric, index) => (
                  <motion.div 
                    key={index} 
                    className="flex flex-col items-center text-center w-full"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 + (index * 0.1) }}
                  >
                    <div
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-white font-bold text-base sm:text-lg border-4 shadow-md relative ${getMetricStyle(metric.score)}`}
                    >
                      <div className="absolute inset-0 bg-blue-100 rounded-full blur-sm opacity-20" />
                      <span className="relative z-10">{metric.score}%</span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-800 mt-2 font-medium">
                      {metric.label}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Recomendaciones Sugeridas with better styling */}
          {diagnosisData.recommendations && diagnosisData.recommendations.length > 0 && (
            <motion.div
              custom={3}
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white p-4 sm:p-5 rounded-xl border border-blue-100 shadow-md"
            >
              <div className="flex gap-3 items-start mb-4">
                <div className="p-2 bg-blue-100 rounded-lg shrink-0">
                  <Lightbulb className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-800">Recomendaciones Sugeridas</h4>
                  <p className="text-xs sm:text-sm text-gray-500">Acciones concretas para tu mejora personal</p>
                </div>
              </div>
              
              <div className="space-y-3 ml-1">
                {diagnosisData.recommendations.map((rec, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + (idx * 0.1) }}
                    className="flex items-start gap-3"
                  >
                    <div className="min-w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-medium text-xs">
                      {idx + 1}
                    </div>
                    <p className="text-sm sm:text-base text-gray-700">{rec}</p>
                  </motion.div>
                ))}
              </div>
              
              {diagnosisData.sessionsNeeded && (
                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center flex-wrap gap-2">
                  <span className="text-sm text-gray-600 font-medium">Sesiones recomendadas inicialmente:</span>
                  <span className="px-3 py-1 bg-blue-50 rounded-full text-blue-700 font-semibold text-sm">
                    {diagnosisData.sessionsNeeded} {diagnosisData.sessionsNeeded === 1 ? 'sesión' : 'sesiones'}
                  </span>
                </div>
              )}
            </motion.div>
          )}
          
          {/* Senti branding at bottom */}
          <div className="flex justify-center mt-2 mb-1">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-full px-3 py-1 text-xs flex items-center border border-blue-100">
              <Sparkles className="w-3 h-3 text-blue-500 mr-1" />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text font-semibold">
                Potenciado por senti
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DiagnosisModal;