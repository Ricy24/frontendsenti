import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="relative min-h-[100vh] flex items-center justify-center overflow-hidden bg-background-light">
      {/* Fondo con gradientes suaves */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-accent-lilac/20 to-accent-peach/20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(176,157,187,0.15),transparent_50%)]" />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-accent-sage/10 to-transparent" />
      </div>

      {/* Contenido */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 text-primary"
          >
            Encuentra tu <br />
            <span className="text-secondary">camino interior</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg sm:text-xl lg:text-2xl text-text-muted-light mb-8"
          >
            Un espacio seguro para tu bienestar emocional y crecimiento personal.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button className="bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-full font-medium flex items-center justify-center group transition-colors">
              Comienza tu viaje
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 rounded-full font-medium bg-white border-2 border-primary/20 hover:border-primary/40 text-primary transition-colors">
              Conoce más
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
