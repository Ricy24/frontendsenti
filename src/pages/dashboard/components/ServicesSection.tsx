import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export const ServicesSection: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const services = [
    {
      title: 'Terapia Individual',
      description: 'Sesiones personalizadas enfocadas en tu desarrollo personal y bienestar emocional',
      priceTag: 'Consultar precio',
      icon: '/SVG/terapias/individual.svg',
      route: '/dashboard/shop?type=individual'
    },
    {
      title: 'Terapia de Pareja',
      description: 'Fortalece tu relación y mejora la comunicación con tu pareja',
      priceTag: 'Consultar precio',
      icon: '/SVG/terapias/pareja.svg',
      route: '/dashboard/shop?type=couples'
    },
    {
      title: 'Terapia Familiar',
      description: 'Mejora la dinámica familiar y construye relaciones más saludables',
      priceTag: 'Consultar precio',
      icon: '/SVG/terapias/familia.svg',
      route: '/dashboard/shop?type=family'
    },
    {
      title: 'Sesiones Personalizadas',
      description: 'Diseña un plan terapéutico adaptado a tus necesidades específicas',
      priceTag: 'Plan personalizado',
      icon: '/SVG/terapias/individual.svg',
      route: '/dashboard/shop?type=custom'
    }
  ];

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 320;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.currentTarget;
    target.style.cursor = 'grabbing';
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const target = e.currentTarget;
    target.style.cursor = 'grab';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-800">Adquiere tus sesiones</h2>
          <div className="hidden md:flex gap-2">
            <button 
              onClick={() => handleScroll('left')}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button 
              onClick={() => handleScroll('right')}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div className="relative">
        <div 
          ref={scrollRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex space-x-3 overflow-x-auto pb-4 px-4 sm:px-6 scrollbar-hide snap-x snap-mandatory touch-pan-x select-none cursor-grab active:cursor-grabbing"
        >
          {services.map((service, index) => (
            <div 
              key={index}
              className="flex-none w-[250px] sm:w-[280px] snap-start bg-white rounded-lg hover:bg-blue-50 transition-all duration-300 cursor-pointer group ring-1 ring-slate-200 hover:ring-blue-200"
              onClick={() => navigate(service.route)}
            >
              <div className="p-3 sm:p-4 flex flex-col h-full">
                <div className="flex items-start space-x-3 mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-800 mb-2 group-hover:text-blue-700 text-base sm:text-lg">
                      {service.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 mb-2">
                      {service.description}
                    </p>
                    <span className="inline-block px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium">
                      {service.priceTag}
                    </span>
                  </div>
                  <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0">
                    <img
                      src={service.icon}
                      alt={service.title}
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                </div>
                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-end">
                  <span className="text-blue-600 text-sm flex items-center group-hover:translate-x-1 transition-transform duration-300">
                    Ver detalles
                    <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-white w-4 sm:w-6 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 bg-gradient-to-l from-white w-4 sm:w-6 pointer-events-none" />
      </div>
    </div>
  );
};
