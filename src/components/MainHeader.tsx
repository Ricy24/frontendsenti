import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LogIn, User, Info, Phone } from 'lucide-react';

const MainHeader: React.FC = () => {
  const navigate = useNavigate();

  return (
    <header className="bg-white border-b border-gray-100">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white text-xl font-bold">P</span>
            </div>
            <span className="text-xl font-bold text-gray-800">PsicoApp</span>
          </div>

          {/* Navegación */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#about" className="text-gray-600 hover:text-primary transition-colors">
              Sobre Nosotros
            </a>
            <a href="#services" className="text-gray-600 hover:text-primary transition-colors">
              Servicios
            </a>
            <a href="#contact" className="text-gray-600 hover:text-primary transition-colors">
              Contacto
            </a>
          </nav>

          {/* Botones de acción */}
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
            >
              Iniciar Sesión
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/register')}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            >
              Registrarse
            </motion.button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default MainHeader;
