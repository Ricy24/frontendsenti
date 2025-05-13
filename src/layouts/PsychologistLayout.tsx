// src/layouts/PsychologistLayout.tsx
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import api from '../services/api';

const PsychologistLayout = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    const refresh = localStorage.getItem('refreshToken'); // Usa la clave correcta
    if (!refresh) {
      console.error("No se encontró el refresh token");
      return;
    }
    try {
      await api.post('/api/logout/', { refresh });
      // Limpia el token del almacenamiento local
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      navigate('/auth'); // Redirige al componente de inicio de sesión
    } catch (error) {
      console.error('Error al cerrar sesión', error);
    }
  };
  

  return (
    <div className="h-screen flex flex-col md:flex-row overflow-hidden bg-gray-100">
      {/* Botón de menú móvil */}
      <button 
        className="md:hidden fixed top-4 right-4 z-20 p-2 rounded-lg bg-gray-700 text-white"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
      </button>

      {/* Barra de navegación lateral */}
      <nav className={`
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
        transition-transform duration-300 ease-in-out
        fixed md:static
        w-64 h-screen
        bg-gradient-to-b from-blue-600 to-blue-800
        flex flex-col
        shadow-xl
        z-10
      `}>
        <div className="flex flex-col h-full">
          {/* Header con botón de cerrar sesión */}
          <div className="p-6 flex justify-between items-center border-b border-blue-500/30">
            <h2 className="text-xl font-bold text-white">Panel de Psicóloga</h2>
            <button 
              onClick={handleLogout}
              className="p-2 rounded-full hover:bg-blue-500/30 transition-colors"
              title="Cerrar sesión"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 p-6">
            <ul className="space-y-6">
              <li>
                <Link to="/psychologist" 
                      className="flex items-center space-x-3 text-white/90 hover:text-white transition-colors group">
                  <span className="p-2 rounded-lg bg-blue-500/20 group-hover:bg-blue-500/30 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </span>
                  <span className="text-sm font-medium">Dashboard</span>
                </Link>
              </li>
              <li>
                <Link to="/psychologist/calendar" 
                      className="flex items-center space-x-3 text-white/90 hover:text-white transition-colors group">
                  <span className="p-2 rounded-lg bg-blue-500/20 group-hover:bg-blue-500/30 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <span className="text-sm font-medium">Calendario</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Contenido principal */}
      <div className="flex-1 h-screen overflow-auto">
        <div className="h-full p-6 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </div>

      {/* Overlay para cerrar el menú en móvil */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-0"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default PsychologistLayout;
