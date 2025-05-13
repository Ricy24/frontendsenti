// src/pages/Setup/components/QuestionCard.tsx
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Question } from './types';

interface QuestionCardProps {
  question: Question;
  response: any;
  onChange: (value: any) => void;
}

const QuestionCard = ({ question, response, onChange }: QuestionCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-blue-50/50 p-4 sm:p-5 rounded-xl border border-blue-100"
    >
      <h4 className="text-base sm:text-lg font-medium text-gray-800 mb-3">{question.text}</h4>
      {question.id === 'support_choice' && question.options ? (
        <div className="grid gap-2">
          {question.options.map((option) => (
            <motion.button
              key={option.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onChange(option.value)}
              className={`w-full p-3 sm:p-4 rounded-lg flex items-center gap-3 text-left text-sm sm:text-base transition-colors duration-200 ${
                response === option.value
                  ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-300'
                  : 'bg-white hover:bg-blue-50 text-gray-700 border border-gray-200'
              }`}
            >
              <div
                className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 ${
                  response === option.value ? 'border-white bg-white' : 'border-blue-400 bg-white'
                }`}
              >
                {response === option.value && <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-blue-600" />}
              </div>
              <span className="flex-1">{option.label}</span>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <input
            type="range"
            min="0"
            max={question.max || 4}
            value={response || 0}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-2 bg-blue-100 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-300 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:rounded-full [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-none"
          />
          <div className="flex justify-between text-xs text-gray-600 px-1">
            {question.section === 'diagnostic' ? (
              <>
                <span>Nunca</span>
                <span>Rara vez</span>
                <span>A veces</span>
                <span>Frecuente</span>
                <span>Siempre</span>
              </>
            ) : (
              <>
                <span>Nada</span>
                <span>Poco</span>
                <span>Medio</span>
                <span>Mucho</span>
                <span>Total</span>
              </>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default QuestionCard;