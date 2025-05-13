import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const ServiceCard = ({ service, index }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0 }
    }}
    className="group relative p-6 rounded-2xl bg-background-card-light dark:bg-background-card-dark border border-border-light dark:border-border-dark hover:border-primary-light dark:hover:border-primary transition-colors"
  >
    <motion.div
      whileHover={{ scale: 1.1 }}
      className="mb-6 p-4 rounded-full bg-primary-light/10 dark:bg-primary/10 w-fit"
    >
      {service.icon}
    </motion.div>
    
    <h3 className="text-2xl font-bold mb-4 text-text-light dark:text-text-dark">
      {service.title}
    </h3>
    
    <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
      {service.description}
    </p>
    
    {service.features && (
      <ul className="space-y-3">
        {service.features.map((feature, i) => (
          <motion.li
            key={i}
            className="flex items-center text-text-light dark:text-text-dark"
          >
            <Sparkles className="w-5 h-5 mr-3 text-primary-light dark:text-primary" />
            {feature}
          </motion.li>
        ))}
      </ul>
    )}

    <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-primary-light/5 to-secondary-light/5 dark:from-primary/5 dark:to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
  </motion.div>
);

export default ServiceCard;
