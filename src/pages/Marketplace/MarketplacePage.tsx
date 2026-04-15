// src/pages/Marketplace/MarketplacePage.tsx

import React, { useState, useEffect } from 'react';
import { fetchPsychologists } from './api'; // <-- NUEVA RUTA
import { PsychologistListItem } from './types'; // <-- NUEVA RUTA
import PsychologistCard from './components/PsychologistCard';

const MarketplacePage: React.FC = () => {
  const [psychologists, setPsychologists] = useState<PsychologistListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Puedes añadir estados para paginación y búsqueda aquí
  // const [currentPage, setCurrentPage] = useState(1);
  // const [searchTerm, setSearchTerm] = useState('');

  const baseApiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
  const getFullImageUrl = (path: string | null | undefined): string | null => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/')) {
      const cleanBase = baseApiUrl.endsWith('/') ? baseApiUrl.slice(0, -1) : baseApiUrl;
      return `${cleanBase}${path}`;
    }
    return null;
  };

  useEffect(() => {
    const loadPsychologists = async () => {
      try {
        setLoading(true);
        setError(null);
        // Podrías pasar currentPage y searchTerm aquí
        const response = await fetchPsychologists();
        // Aseguramos que siempre sea un array, incluso si la respuesta es undefined o null
        const psychologistsData = response?.results || response || [];
        setPsychologists(Array.isArray(psychologistsData) ? psychologistsData : []);
      } catch (err: any) {
        console.error('Error loading psychologists:', err);
        setError(err.message || 'Ocurrió un error al cargar los psicólogos.');
      } finally {
        setLoading(false);
      }
    };

    loadPsychologists();
  }, []); // El efecto se re-ejecuta si cambian las dependencias

  if (loading) {
    return <div className="text-center p-10">Cargando profesionales...</div>;
  }

  if (error) {
    return <div className="text-center p-10 text-red-600">Error: {error}</div>;
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Encuentra a tu especialista</h1>
      {/* Podrías añadir un campo de búsqueda aquí */}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.isArray(psychologists) && psychologists.length > 0 ? (
          psychologists.map((psy, index) => {
            // Soporte para ambos formatos: con o sin campo 'user'
            let profilePic = undefined;
            let key = index;
            if ('user' in psy && psy.user) {
              profilePic = getFullImageUrl((psy as any).user.profile_pic);
              key = (psy as any).user.id || index;
            } else if ('profile_pic' in psy) {
              profilePic = getFullImageUrl((psy as any).profile_pic);
              key = (psy as any).id || index;
            }
            // Se pasa como prop extra para que PsychologistCard lo use si lo soporta
            return (
              <div key={`psychologist-${key}`}>
                <PsychologistCard psychologist={psy} profile_pic={profilePic} />
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-10">
            <p className="text-gray-600">No se encontraron psicólogos disponibles en este momento.</p>
          </div>
        )}
      </div>
      
      {/* Podrías añadir botones de paginación aquí */}
    </div>
  );
};

export default MarketplacePage;