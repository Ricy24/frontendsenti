import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-bold mb-4">PsicoApp</h3>
            <p className="text-gray-600">
              Transformando vidas a través de la terapia moderna y personalizada.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Servicios</h4>
            <ul className="space-y-2">
              <li><Link to="/servicios" className="text-gray-600 hover:text-blue-600">Terapia Individual</Link></li>
              <li><Link to="/servicios" className="text-gray-600 hover:text-blue-600">Terapia de Pareja</Link></li>
              <li><Link to="/servicios" className="text-gray-600 hover:text-blue-600">Terapia Familiar</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Recursos</h4>
            <ul className="space-y-2">
              <li><Link to="/blog" className="text-gray-600 hover:text-blue-600">Blog</Link></li>
              <li><Link to="/faq" className="text-gray-600 hover:text-blue-600">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contacto</h4>
            <p className="text-gray-600">contacto@psicoapp.com</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
