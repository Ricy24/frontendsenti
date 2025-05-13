// src/pages/dashboard/components/LoadingSpinner.tsx
import React from 'react';
import { motion } from 'framer-motion';

export const LoadingSpinner: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-white">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full"
    />
  </div>
);