import React, { useState, TouchEvent } from 'react';
import { useNavigate } from 'react-router-dom';

export const QuickActions: React.FC = () => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);

  const actions = [
    {
      title: 'Mi Diario',
      description: 'Registra tus pensamientos',
      icon: (
        <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      route: '/dashboard/diary',
      color: 'bg-blue-50 text-blue-500',
      buttonColor: 'text-blue-600 bg-blue-50'
    },
    {
      title: 'Agendar',
      description: 'Programa tu sesión',
      icon: (
        <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      route: '/dashboard/calendar',
      color: 'bg-green-50 text-green-500',
      buttonColor: 'text-green-600 bg-green-50'
    },
    {
      title: 'Reto',
      description: 'Actividad diaria',
      icon: (
        <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      route: '/dashboard/therapy',
      color: 'bg-amber-50 text-amber-500',
      buttonColor: 'text-amber-600 bg-amber-50'
    },
    {
      title: 'Comunidad',
      description: 'Conecta con usuarios',
      icon: (
        <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      route: '/dashboard/community',
      color: 'bg-purple-50 text-purple-500',
      buttonColor: 'text-purple-600 bg-purple-50'
    }
  ];

  const handleTouchStart = (e: TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!touchStart) return;

    const currentTouch = e.touches[0].clientX;
    const diff = touchStart - currentTouch;

    if (Math.abs(diff) > 30) {
      if (diff > 0) {
        setActiveIndex((prev) => (prev + 1) % actions.length);
      } else {
        setActiveIndex((prev) => (prev - 1 + actions.length) % actions.length);
      }
      setTouchStart(0);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-100">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-slate-100">
        <h2 className="text-sm sm:text-base font-medium text-slate-700 mb-2 sm:mb-3">Acciones Rápidas</h2>
        
        <div className="flex items-center gap-1.5 sm:gap-2">
          {actions.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`h-1 sm:h-1.5 rounded-full transition-all duration-200 ${
                index === activeIndex ? 'w-4 sm:w-6 bg-blue-500' : 'w-1 sm:w-1.5 bg-slate-200 hover:bg-slate-300'
              }`}
              aria-label={`Ir a acción ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Navegación de iconos */}
      <div className="grid grid-cols-4 gap-1 sm:gap-2 p-2 sm:p-3">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            className={`group flex flex-col items-center p-1.5 sm:p-2 rounded-xl transition-all duration-200 ${
              index === activeIndex 
                ? `${action.color} scale-105` 
                : 'hover:bg-slate-50 hover:scale-105'
            }`}
            aria-selected={index === activeIndex}
          >
            <div className={`w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 ${index === activeIndex ? '' : 'text-slate-500'}`}>
              {action.icon}
            </div>
            <span className={`text-[10px] sm:text-xs md:text-sm font-medium mt-1 sm:mt-2 text-center ${
              index === activeIndex ? '' : 'text-slate-600'
            }`}>
              {action.title}
            </span>
          </button>
        ))}
      </div>

      {/* Panel detalle */}
      <div className="p-2 sm:p-4 mt-1 sm:mt-2 bg-slate-50/80 rounded-b-lg">
        {actions.map((action, index) => (
          <div
            key={index}
            className={`transition-all duration-300 transform ${
              index === activeIndex ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8 hidden'
            }`}
          >
            <button
              onClick={() => navigate(action.route)}
              className={`w-full flex items-center justify-between p-2 sm:p-3 rounded-xl ${action.color} hover:opacity-90 transition-all duration-200 group`}
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/90 p-2 sm:p-2.5">
                  {action.icon}
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-semibold">{action.title}</h3>
                  <p className="text-[10px] sm:text-xs opacity-90 hidden sm:block">{action.description}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <span className="text-xs sm:text-sm font-medium opacity-90 mr-1 hidden sm:inline">
                  Acceder
                </span>
                <svg className="w-4 h-4 sm:w-5 sm:h-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};