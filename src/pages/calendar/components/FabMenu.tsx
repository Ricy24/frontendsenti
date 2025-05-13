import React, { useRef, useEffect } from 'react';
import { Users, Edit2, Star } from 'lucide-react';

interface FabMenuProps {
  showFabMenu: boolean;
  setShowFabMenu: (value: boolean) => void;
  canScheduleFreeSession: boolean;
  openModal: (type: 'therapy' | 'personal' | 'free') => void;
}

const FabMenu: React.FC<FabMenuProps> = ({ showFabMenu, setShowFabMenu, canScheduleFreeSession, openModal }) => {
  const fabMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (fabMenuRef.current && !fabMenuRef.current.contains(event.target as Node)) {
        setShowFabMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (!showFabMenu) return null;

  return (
    <div
      ref={fabMenuRef}
      className="fixed top-16 right-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-[99999] md:hidden backdrop-blur-lg"
      style={{ minWidth: '180px', maxWidth: '90vw' }}
    >
      <button
        onClick={() => {
          openModal('therapy');
          setShowFabMenu(false);
        }}
        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-3 border-b border-gray-100"
      >
        <Users className="w-4 h-4 text-indigo-500" /> Agendar Terapia
      </button>
      <button
        onClick={() => {
          openModal('personal');
          setShowFabMenu(false);
        }}
        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-3 border-b border-gray-100"
      >
        <Edit2 className="w-4 h-4 text-sky-500" /> Evento Personal
      </button>
      {canScheduleFreeSession && (
        <button
          onClick={() => {
            openModal('free');
            setShowFabMenu(false);
          }}
          className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-3"
        >
          <Star className="w-4 h-4 text-emerald-500" /> Sesión Gratuita
        </button>
      )}
    </div>
  );
};

export default FabMenu;