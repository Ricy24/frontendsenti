// src/pages/Marketplace/components/PsychologistCard.tsx

import React from 'react';
import { Link } from 'react-router-dom';
import { PsychologistListItem } from '../types';

interface Props {
  psychologist: any; // Permitir estructura flexible
  profile_pic?: string | null; // Permitir prop directa
}

const PsychologistCard: React.FC<Props> = ({ psychologist, profile_pic }) => {
  const defaultPic = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(psychologist?.nombre || 'P') + '&background=e0f2fe&color=0284c7&size=128&bold=true&rounded=true';

  // Permitir prop directa o fallback a estructura anidada
  let profilePicUrl = profile_pic;
  if (!profilePicUrl) {
    if (psychologist.user && psychologist.user.profile_pic) {
      profilePicUrl = psychologist.user.profile_pic;
    } else if (psychologist.profile_pic) {
      profilePicUrl = psychologist.profile_pic;
    } else {
      profilePicUrl = null;
    }
  }

  // Si la URL no es absoluta, no la muestres rota
  const isValidUrl = profilePicUrl && (profilePicUrl.startsWith('http://') || profilePicUrl.startsWith('https://') || profilePicUrl.startsWith('/'));
  const imgSrc = isValidUrl ? profilePicUrl : defaultPic;

  // Especialidades: soportar ambos formatos
  let specialties: string[] = [];
  if (Array.isArray(psychologist.specialties)) {
    specialties = psychologist.specialties;
  } else if (psychologist.profile && Array.isArray(psychologist.profile.specialties)) {
    specialties = psychologist.profile.specialties.map((s: any) => s.name || s);
  }

  // Nombre: soportar estructura anidada o plana
  const nombre = psychologist.nombre || (psychologist.user && psychologist.user.nombre) || 'Psicólogo';

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 h-full flex flex-col">
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-start">
          <img 
            className="h-20 w-20 rounded-full object-cover flex-shrink-0" 
            src={imgSrc || defaultPic} 
            alt={nombre} 
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = defaultPic;
            }}
          />
          <div className="ml-4 flex-1">
            <h3 className="text-xl font-bold text-gray-800">{nombre}</h3>
            {specialties.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                {specialties.slice(0, 3).map((spec, index) => (
                  <span 
                    key={`${psychologist.id || psychologist.user_id}-${index}-${spec}`} 
                    className="px-2 py-1 text-xs font-semibold bg-indigo-100 text-indigo-800 rounded-full"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        {psychologist.bio && (
          <p className="mt-4 text-gray-600 text-sm line-clamp-3 flex-1">
            {psychologist.bio}
          </p>
        )}
        <div className="mt-4 text-right">
          <Link 
            to={`/marketplace/psychologist/${psychologist.id || psychologist.user_id}`}
            className="inline-flex items-center text-indigo-600 hover:text-indigo-800 font-semibold transition-colors"
          >
            Ver perfil completo <span className="ml-1">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PsychologistCard;