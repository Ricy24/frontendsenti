import React from 'react';
import { motion } from 'framer-motion';
import ServiceCard from './ServiceCard';

const ServicesSection = ({ services }) => {
  return (
    <section className="relative py-20 bg-background-light dark:bg-background-dark overflow-hidden">
      {/* Fondos decorativos */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-light/5 to-transparent dark:from-primary/5" />
        <div className="absolute right-0 top-0 w-1/3 h-1/3 bg-[radial-gradient(circle,rgba(255,0,128,0.05),transparent_50%)]" />
        <div className="absolute left-0 bottom-0 w-1/3 h-1/3 bg-[radial-gradient(circle,rgba(121,40,202,0.05),transparent_50%)]" />
      </div>

      <div className="relative container mx-auto px-4">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="section-title"
        >
          Nuestros Servicios
        </motion.h2>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.2
              }
            }
          }}
          className="grid md:grid-cols-3 gap-8"
        >
          {services.map((service, index) => (
            <ServiceCard key={index} service={service} index={index} />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default ServicesSection;
