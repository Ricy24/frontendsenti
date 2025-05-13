import React from 'react';
import { Calendar, ShoppingCart } from 'lucide-react';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';
import { Purchase } from '../types/therapy.types';

interface CalendarHeaderProps {
  totalSessions: number;
  canScheduleFreeSession: boolean;
  openModal: (type: 'therapy' | 'personal' | 'free') => void;
  error: string | null;
  successMessage: string | null;
  isMobile: boolean;
  showFabMenu: boolean;
  setShowFabMenu: (value: boolean) => void;
}

const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  totalSessions,
  canScheduleFreeSession,
  openModal,
  error,
  successMessage,
  isMobile,
  showFabMenu,
  setShowFabMenu,
}) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white/70 backdrop-blur-lg rounded-xl shadow-md mb-3 md:mb-8 border border-white/20">
      <div className="max-w-full mx-auto px-2 py-2 sm:px-6 sm:py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
          <div className="flex items-center justify-between w-full md:w-auto relative">
            <div className="flex items-center gap-2 md:gap-3">
              <Calendar className="w-5 h-5 md:w-7 md:h-7 text-indigo-600 flex-shrink-0" />
              <div>
                <h1 className="text-lg sm:text-2xl font-bold text-gray-800">Mi Calendario</h1>
                <p className="text-indigo-700 text-xs md:text-sm font-medium">
                  {moment().format('dddd, D MMM YYYY')}
                </p>
              </div>
            </div>
            {isMobile && (
              <button
                onClick={() => setShowFabMenu(!showFabMenu)}
                className={`p-2 rounded-lg text-white shadow-md transition-all duration-200 ease-out ${
                  showFabMenu ? 'bg-indigo-700 rotate-45' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            )}
          </div>
          {/* Aquí iría el FabMenu para móviles, que se implementará en FabMenu.tsx */}
          <div className="md:hidden flex flex-col gap-2 w-full">
            <div className="flex items-center justify-between gap-3 px-3 py-2 bg-indigo-50/70 rounded-lg">
              <span className="text-indigo-800 font-medium text-sm">Sesiones:</span>
              <span className="text-xl font-bold text-indigo-600">{totalSessions}</span>
            </div>
            <button
              onClick={() => navigate('/dashboard/shop')}
              className="w-full py-2 px-3 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-lg hover:opacity-90 text-sm font-medium shadow flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" /> Comprar Más Sesiones
            </button>
          </div>
          <div className="hidden lg:flex flex-wrap items-center gap-3">
            <button
              onClick={() => openModal('therapy')}
              className="inline-flex items-center px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Agendar Terapia
            </button>
            <button
              onClick={() => openModal('personal')}
              className="inline-flex items-center px-4 py-2 bg-white text-indigo-600 rounded-lg border border-indigo-200 hover:bg-indigo-50"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Evento Personal
            </button>
            {canScheduleFreeSession && (
              <button
                onClick={() => openModal('free')}
                className="inline-flex items-center px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600"
              >
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.915a1 1 0 00.95-.69l1.519-4.674z" />
                </svg>
                Sesión Gratuita
              </button>
            )}
          </div>
          <div className="w-full lg:w-auto mt-2 lg:mt-0 flex flex-col gap-1 text-xs text-center lg:text-left max-w-xs lg:max-w-sm">
            {error && (
              <p className="text-red-700 bg-red-100/80 p-2 rounded-md border border-red-200/90">{error}</p>
            )}
            {successMessage && (
              <p className="text-green-700 bg-green-100/80 p-2 rounded-md border border-green-200/90">{successMessage}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarHeader;