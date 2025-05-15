import React from 'react';
import { motion } from 'framer-motion';
import { Gift, Heart, Copy, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export const CouponsBar: React.FC = () => {
  const navigate = useNavigate();
  const [copiedMama, setCopiedMama] = React.useState(false);
  const [copiedSenti, setCopiedSenti] = React.useState(false);

  const handleCopyCoupon = (code: string, type: 'mama' | 'senti') => {
    navigator.clipboard.writeText(code);
    if (type === 'mama') {
      setCopiedMama(true);
      setTimeout(() => setCopiedMama(false), 2000);
    } else {
      setCopiedSenti(true);
      setTimeout(() => setCopiedSenti(false), 2000);
    }
    toast.success('¡Código copiado!');
    navigate('/dashboard/shop');
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
      {/* Cupón del Día de la Madre */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => handleCopyCoupon('Mamá', 'mama')}
        className="flex-none w-[280px] sm:w-[320px] bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/30 dark:to-pink-900/30 rounded-xl p-3 cursor-pointer shadow-sm hover:shadow-md transition-shadow group"
      >
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-pink-500/10 flex items-center justify-center">
            <Heart className="w-5 h-5 text-pink-600 dark:text-pink-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-medium text-pink-700 dark:text-pink-400 truncate flex items-center justify-between">
              <span>Cupón Día de la Madre</span>
              {copiedMama ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </h3>
            <p className="text-xs text-pink-600/80 dark:text-pink-300/80">
              30% de descuento • Código: Mamá
            </p>
          </div>
        </div>
      </motion.div>

      {/* Cupón SENTI */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => handleCopyCoupon('SENTI40', 'senti')}
        className="flex-none w-[280px] sm:w-[320px] bg-gradient-to-br from-sky-100 to-indigo-100 dark:from-sky-900/30 dark:to-indigo-900/30 rounded-xl p-3 cursor-pointer shadow-sm hover:shadow-md transition-shadow group"
      >
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center">
            <Gift className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-medium text-sky-700 dark:text-sky-400 truncate flex items-center justify-between">
              <span>Descuento Bienvenida</span>
              {copiedSenti ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </h3>
            <p className="text-xs text-sky-600/80 dark:text-sky-300/80">
              40% de descuento • Código: SENTI40
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
