import React, { useState, Dispatch, SetStateAction } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  carePlant,
  customizePlant,
  generateInvitation,
  sharePost,
  unsavePost,
  updateProfileSettings,
} from '../../../services/api';
import toast from 'react-hot-toast';
import ParticipantCard from './ParticipantCard';
import PlantCard from './PlantCard';
import PostCard from './PostCard';
import CustomizePlantModal from './CustomizePlantModal';
import { ProfileData, Therapy, Plant } from '../types/profile';

interface ProfileContentProps {
  profile: ProfileData;
  therapies: Therapy[];
  plants: { [key: number]: Plant };
  isOwnProfile: boolean;
  setPlants: Dispatch<SetStateAction<{ [key: number]: Plant }>>;
  setProfile: Dispatch<SetStateAction<ProfileData | null>>;
}

const ProfileContent: React.FC<ProfileContentProps> = ({
  profile,
  therapies,
  plants,
  isOwnProfile,
  setPlants,
  setProfile,
}) => {
  const navigate = useNavigate();
  const [showCustomizePlant, setShowCustomizePlant] = useState<number | null>(null);
  const [newPlantName, setNewPlantName] = useState('');

  const handleCarePlant = async (terapiaId: number) => {
    try {
      const response = await carePlant(terapiaId);
      setPlants((prev) => ({
        ...prev,
        [terapiaId]: { ...prev[terapiaId], level: response.level, current_streak: response.streak },
      }));
      toast.success('¡Planta cuidada!');
    } catch (error: any) {
      console.error('Error cuidando planta:', error);
      toast.error(error.message || 'Error al cuidar la planta');
    }
  };

  const handleCustomizePlant = async (terapiaId: number) => {
    if (!newPlantName.trim()) {
      toast.error('El nombre no puede estar vacío');
      return;
    }
    try {
      const response = await customizePlant(terapiaId, newPlantName);
      setPlants((prev) => ({
        ...prev,
        [terapiaId]: { ...prev[terapiaId], name: response.name },
      }));
      setShowCustomizePlant(null);
      setNewPlantName('');
      toast.success('¡Planta renombrada!');
    } catch (error: any) {
      console.error('Error personalizando planta:', error);
      toast.error(error.message || 'Error al personalizar la planta');
    }
  };

  const handleGenerateInvitation = async (terapiaId: number) => {
    try {
      const { enlace } = await generateInvitation(terapiaId);
      await navigator.clipboard.writeText(enlace);
      toast.success('Enlace de invitación copiado');
    } catch (error: any) {
      console.error('Error generando invitación:', error);
      toast.error(error.message || 'Error al generar la invitación');
    }
  };

  const handleTogglePublicLikes = async () => {
    if (!profile || !isOwnProfile) return;
    const originalValue = !!profile.public_likes;
    setProfile((prev) => (prev ? { ...prev, public_likes: !prev.public_likes } : null));
    try {
      await updateProfileSettings({ public_likes: !originalValue });
      toast.success('Visibilidad de likes actualizada');
    } catch (error: any) {
      console.error('Error actualizando visibilidad de likes:', error);
      setProfile((prev) => (prev ? { ...prev, public_likes: originalValue } : null));
      toast.error(error.message || 'Error al actualizar la visibilidad');
    }
  };

  const avatarUrl =
    profile.profile_pic_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.nombre || 'U')}&background=e0f2fe&color=0284c7&size=128&bold=true&rounded=true`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 lg:p-10"
    >
      {/* User Info */}
      <div className="flex flex-col items-center mb-8 lg:mb-12">
        <div className="w-28 h-28 sm:w-32 sm:h-32 mb-4 rounded-full border-4 border-indigo-100 shadow-md overflow-hidden">
          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate max-w-full px-2">
          {profile.nombre || 'Usuario'}
        </h1>
        <div className="mt-2 text-sm text-gray-500 space-y-1 text-center">
          <p>
            Miembro desde{' '}
            {profile.fecha_registro
              ? new Date(profile.fecha_registro).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'numeric',
                  year: 'numeric',
                })
              : 'Fecha desconocida'}
          </p>
        </div>
      </div>

      {/* Therapies */}
      <div className="mb-8 lg:mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Terapias Activas</h2>
        </div>
        <div className="space-y-6">
          {therapies.length > 0 ? (
            therapies.map((therapy) => (
              <motion.div
                key={therapy.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gray-50 rounded-xl p-5 sm:p-6 border border-gray-100"
              >
                <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
                  <div>
                    <h4 className="text-base sm:text-lg font-semibold text-gray-800 capitalize">
                      Terapia {therapy.tipo || 'Desconocida'}
                    </h4>
                  </div>
                </div>
                <PlantCard therapy={therapy} plant={plants[therapy.id]} isOwnProfile={isOwnProfile} onCarePlant={handleCarePlant} onCustomizePlant={() => { setShowCustomizePlant(therapy.id); setNewPlantName(plants[therapy.id]?.name || ''); }} />
              </motion.div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-4">
              {isOwnProfile ? 'No participas en ninguna terapia actualmente.' : 'Este usuario no participa en terapias visibles.'}
            </p>
          )}
        </div>
      </div>

      {/* Activity Section */}
      <div className="mt-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Actividad</h2>
        <p className="text-center text-gray-500 py-4">
          {isOwnProfile
            ? 'Tu actividad en la plataforma aparecerá aquí.'
            : 'La actividad de este usuario aparecerá aquí.'}
        </p>
      </div>

      {/* Modal */}
      <CustomizePlantModal
        showCustomizePlant={showCustomizePlant}
        setShowCustomizePlant={setShowCustomizePlant}
        newPlantName={newPlantName}
        setNewPlantName={setNewPlantName}
        onCustomizePlant={handleCustomizePlant}
      />
    </motion.div>
  );
};

export default ProfileContent;