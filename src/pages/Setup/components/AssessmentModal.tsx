// src/pages/Setup/components/AssessmentModal.tsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Sparkles, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import QuestionCard from './QuestionCard';
import ProgressBar from './ProgressBar';
import { Question } from './types';

interface AssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (responses: Record<string, any>) => void;
  questions: Question[];
  initialResponses: Record<string, any>;
  currentStep: number;
  onStepChange: (step: number) => void;
  onAssessmentStageChange: (stage: 'support_choice' | 'specific') => void;
  loading: boolean;
  tipoTerapia: 'individual';
}

const AssessmentModal = ({
  isOpen,
  onClose,
  onSubmit,
  questions,
  initialResponses,
  currentStep,
  onStepChange,
  onAssessmentStageChange,
  loading,
}: AssessmentModalProps) => {
  const [internalResponses, setInternalResponses] = React.useState<Record<string, any>>(initialResponses);
  const questionsPerPage = 2;
  const totalSteps = Math.ceil(questions.length / questionsPerPage);

  const handleResponseChange = (questionId: string, value: any) => {
    // Convert string numbers to actual numbers for question responses
    const processedValue = (questionId.startsWith('p') || questionId.startsWith('pg')) 
      ? typeof value === 'string' ? parseInt(value, 10) : value
      : value;

    setInternalResponses(prev => ({
      ...prev,
      [questionId]: processedValue
    }));
  };

  const handleFinalSubmit = () => {
    // Validate all questions are answered before submitting
    const requiredQuestions = questions.map(q => q.id);
    const answeredQuestions = Object.keys(internalResponses);
    const missingQuestions = requiredQuestions.filter(qid => !answeredQuestions.includes(qid));
    
    if (missingQuestions.length > 0) {
      toast.error('Por favor, responde todas las preguntas antes de finalizar.');
      return;
    }
    
    onSubmit(internalResponses);
  };

  const handleNextStep = () => {
    if (currentStep < totalSteps - 1) {
      onStepChange(currentStep + 1);
    } else {
      handleFinalSubmit();
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      onStepChange(currentStep - 1);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      key="assessment-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white/95 backdrop-blur-md flex items-center justify-center z-50 p-4 sm:p-6"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-blue-100 overflow-hidden"
      >
        <ProgressBar
          currentStep={currentStep}
          totalSteps={totalSteps}
          progress={Math.round((Object.keys(internalResponses).length / questions.length) * 100)}
        />
        <div className="p-6 sm:p-8">
          <div className="text-center mb-6">
            <motion.div className="w-12 h-12 mx-auto mb-3 relative">
              <div className="absolute inset-0 bg-blue-100 rounded-full blur-xl opacity-50" />
              <div className="relative bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full w-full h-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </motion.div>
            <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">Evaluación Inicial</h3>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Paso {currentStep + 1} de {totalSteps}
            </p>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`questions-${currentStep}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {questions
                .slice(currentStep * questionsPerPage, (currentStep + 1) * questionsPerPage)
                .map((question) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    response={internalResponses[question.id]}
                    onChange={(value) => handleResponseChange(question.id, value)}
                  />
                ))}
            </motion.div>
          </AnimatePresence>
          <div className="flex flex-col sm:flex-row justify-between mt-8 pt-6 border-t border-gray-100 gap-3">
            {currentStep > 0 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePreviousStep}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors order-2 sm:order-1 text-sm font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Atrás
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNextStep}
              disabled={loading}
              className={`px-5 py-2.5 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors order-1 sm:order-2 ${
                currentStep > 0 ? '' : 'sm:ml-auto'
              } disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium`}
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : currentStep < totalSteps - 1 ? (
                <>
                  Siguiente <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Finalizar Evaluación <Check className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AssessmentModal;