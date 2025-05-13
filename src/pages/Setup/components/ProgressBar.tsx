// src/pages/Setup/components/ProgressBar.tsx
import { motion } from 'framer-motion';

interface ProgressBarProps {
  assessmentStage: 'support_choice' | 'specific';
  currentStep: number;
  questionsLength: number;
  responsesLength: number;
}

const ProgressBar = ({ assessmentStage, currentStep, questionsLength, responsesLength }: ProgressBarProps) => {
  return (
    <div className="absolute top-0 left-0 w-full h-1 bg-gray-200">
      <motion.div
        className="h-full bg-blue-600"
        initial={{ width: '0%' }}
        animate={{
          width:
            assessmentStage === 'support_choice'
              ? '25%'
              : `${((currentStep * 2 + (responsesLength > 1 ? 2 : 1)) / (questionsLength + 1)) * 100}%`,
        }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      />
    </div>
  );
};

export default ProgressBar;