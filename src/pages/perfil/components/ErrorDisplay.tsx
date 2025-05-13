import React from 'react';
import { motion } from 'framer-motion';
import { NavigateFunction } from 'react-router-dom';

interface ErrorDisplayProps {
  error: string;
  navigate: NavigateFunction;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, navigate }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 max-w-md w-full text-center">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-red-500 mx-auto mb-4 w-12 h-12">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
        </motion.div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Oops! Algo salió mal</h2>
        <p className="text-gray-600 mb-6 text-sm">{error}</p>
        <button
          onClick={() => navigate('/')}
          className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium flex items-center gap-2 mx-auto"
        >
          Ir al Inicio
        </button>
      </div>
    </div>
  );
};

export default ErrorDisplay;