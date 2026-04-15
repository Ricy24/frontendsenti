// src/pages/Setup/components/ProgressBar.tsx
import { motion } from 'framer-motion';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  progress: number;
}

const ProgressBar = ({ currentStep, totalSteps, progress }: ProgressBarProps) => {
  return (
    <div className="absolute top-0 left-0 w-full h-1.5 bg-gray-100">
      <motion.div
        className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
        initial={{ width: '0%' }}
        animate={{
          width: `${progress}%`,
        }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      />
      <div className="flex absolute top-0 left-0 w-full h-full">
        {Array.from({ length: totalSteps }).map((_, index) => (
          <div 
            key={index}
            className={`h-full flex-1 border-r border-white/50 ${index === currentStep ? 'bg-blue-100/30' : ''}`}
          />
        ))}
      </div>
    </div>
  );
};

export default ProgressBar;