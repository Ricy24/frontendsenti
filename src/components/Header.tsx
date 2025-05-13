import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const Header: React.FC = () => {
  const navigate = useNavigate();

  return (
    <header className="fixed w-full top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600 text-lg font-bold">P</span>
            </div>
            <span className="text-lg font-bold text-blue-700">PsicoApp</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-blue-600">Inicio</Link>
            <Link to="/servicios" className="text-gray-600 hover:text-blue-600">Servicios</Link>
            <Link to="/blog" className="text-gray-600 hover:text-blue-600">Blog</Link>
          </nav>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg
              flex items-center gap-2 hover:shadow-lg transition-all duration-300"
          >
            Ir a la App
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </header>
  );
};

export default Header;
