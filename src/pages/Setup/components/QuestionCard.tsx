// src/pages/Setup/components/QuestionCard.tsx
import { motion } from 'framer-motion';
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
      <div className="space-y-3">
        <input
          type="range"
          min="0"
          max={question.max || 4}
          value={response !== undefined ? response : 0}
          onChange={(e) => {
            const value = e.target.value;
            // Ensure we're passing a number for question responses
            const parsedValue = value !== '' ? parseInt(value, 10) : 0;
            onChange(parsedValue);
          }}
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
    </motion.div>
  );
};

export default QuestionCard;