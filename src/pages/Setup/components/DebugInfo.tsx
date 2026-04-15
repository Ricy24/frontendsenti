import React from 'react';
import { Info } from 'lucide-react';

interface DebugInfoProps {
  terapiaId: number | null;
  selectedPlantType: string;
  hasDiagnosisData: boolean;
  currentStage: string;
}

const DebugInfo: React.FC<DebugInfoProps> = ({
  terapiaId,
  selectedPlantType,
  hasDiagnosisData,
  currentStage,
}) => {
  // Tailwind CSS classes for light/dark mode
  const bgColor = 'bg-blue-50 dark:bg-blue-900';
  const borderColor = 'border-blue-200 dark:border-blue-700';
  const textColor = 'text-blue-800 dark:text-blue-100';

  return (
    <div 
      className={`fixed bottom-4 right-4 ${bgColor} border ${borderColor} rounded-md p-3 w-[300px] z-[1000] shadow-lg opacity-90 hover:opacity-100 transition-opacity`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Info size={16} className="text-blue-500" />
        <span className={`font-bold text-sm ${textColor}`}>
          Debug Info (Development Only)
        </span>
      </div>
      
      <div className="flex flex-col items-start gap-1 text-xs">
        <div className="flex items-center gap-2">
          <span className={`font-medium ${textColor}`}>
            Terapia ID:
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            terapiaId ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}>
            {terapiaId ? terapiaId : 'Not set'}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`font-medium ${textColor}`}>
            Plant Selected:
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            selectedPlantType ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                             : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
          }`}>
            {selectedPlantType || 'None'}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`font-medium ${textColor}`}>
            Diagnosis Data:
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            hasDiagnosisData ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                           : 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
          }`}>
            {hasDiagnosisData ? 'Available' : 'Not loaded'}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`font-medium ${textColor}`}>
            Current Stage:
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            {currentStage}
          </span>
        </div>
        
        <div className="mt-2">
          <p className={`text-xs italic ${textColor}`}>
            LocalStorage ID: {localStorage.getItem('currentTherapyId') || 'None'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DebugInfo;
