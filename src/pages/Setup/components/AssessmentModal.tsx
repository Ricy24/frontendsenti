// src/pages/Setup/components/AssessmentModal.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Sparkles, RefreshCw } from 'lucide-react';
import QuestionCard from './QuestionCard';
import ProgressBar from './ProgressBar';
import { Question } from './types';

interface AssessmentModalProps {
  assessmentStage: 'support_choice' | 'specific';
  setAssessmentStage: (stage: 'support_choice' | 'specific') => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  assessmentResponses: Record<string, any>;
  setAssessmentResponses: (responses: Record<string, any>) => void;
  selectedSupportType: string | null;
  setSelectedSupportType: (type: string | null) => void;
  questions: Question[];
  onSubmit: () => void;
  loading: boolean;
}

const AssessmentModal = ({
  assessmentStage,
  setAssessmentStage,
  currentStep,
  setCurrentStep,
  assessmentResponses,
  setAssessmentResponses,
  selectedSupportType,
  setSelectedSupportType,
  questions,
  onSubmit,
  loading,
}: AssessmentModalProps) => {
  const handleNextStep = () => {
    if (assessmentStage === 'support_choice') {
      if (!selectedSupportType) {
        return toast.error('Por favor, selecciona un tipo de apoyo antes de continuar.');
      }
      setAssessmentStage('specific');
      setCurrentStep(0);
    } else if (currentStep < Math.ceil(questions.length / 2) - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      const requiredQuestions = questions.map(q => q.id);
      const answeredQuestions = Object.keys(assessmentResponses);
      const missingQuestions = requiredQuestions.filter(qid => qid !== 'support_choice' && !answeredQuestions.includes(qid));
      if (missingQuestions.length > 0) {
        toast.error('Por favor, responde todas las preguntas antes de finalizar.');
        return;
      }
      onSubmit();
    }
  };

  const handlePreviousStep = () => {
    if (assessmentStage === 'specific') {
      if (currentStep > 0) {
        setCurrentStep(currentStep - 1);
      } else {
        setAssessmentStage('support_choice');
        setCurrentStep(0);
      }
    }
  };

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
          assessmentStage={assessmentStage}
          currentStep={currentStep}
          questionsLength={questions.length}
          responsesLength={Object.keys(assessmentResponses).length}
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
            {assessmentStage === 'specific' && (
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Paso {currentStep + 1} de {Math.ceil(questions.length / 2)}
              </p>
            )}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={assessmentStage === 'support_choice' ? 'stage-choice' : `stage-specific-${currentStep}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {questions
                .slice(currentStep * 2, (currentStep + 1) * 2)
                .map((q) => (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    response={assessmentResponses[q.id]}
                    onChange={(value) => {
                      if (q.id === 'support_choice') {
                        setSelectedSupportType(value);
                        setAssessmentResponses({ ...assessmentResponses, [q.id]: value });
                      } else {
                        setAssessmentResponses({ ...assessmentResponses, [q.id]: parseInt(value, 10) });
                      }
                    }}
                  />
                ))}
            </motion.div>
          </AnimatePresence>
          <div className="flex flex-col sm:flex-row justify-between mt-8 pt-6 border-t border-gray-100 gap-3">
            {assessmentStage === 'specific' && (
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
              disabled={loading || (assessmentStage === 'support_choice' && !selectedSupportType)}
              className={`px-5 py-2.5 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors order-1 sm:order-2 ${assessmentStage === 'specific' ? '' : 'sm:ml-auto'} disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium`}
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : assessmentStage === 'support_choice' ? (
                <>
                  Continuar <ArrowRight className="w-4 h-4" />
                </>
              ) : currentStep < Math.ceil(questions.length / 2) - 1 ? (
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