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

  const handleShareUserPost = async (postId: number) => {
    try {
      const { share_url } = await sharePost(postId);
      await navigator.clipboard.writeText(share_url);
      toast.success('Enlace del post copiado al portapapeles');
    } catch (error: any) {
      console.error('Error compartiendo post:', error);
      toast.error(error.message || 'Error al compartir el post');
    }
  };

  const handleUnsavePost = async (postId: number) => {
    try {
      await unsavePost(postId);
      setProfile((prev) =>
        prev ? { ...prev, saved_posts: prev.saved_posts?.filter((post) => post.id !== postId) } : prev
      );
      toast.success('Publicación eliminada de guardados');
    } catch (error: any) {
      console.error('Error desguardando post:', error);
      toast.error(error.message || 'Error al desguardar la publicación');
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

  const genderLabels: { [key: string]: string } = {
    male: 'Masculino',
    female: 'Femenino',
    other: 'Otro',
    prefer_not_to_say: 'Prefiero no decirlo',
  };
  const avatarUrl =
    profile.profile_pic_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.nombre || 'U')}&background=e0f2fe&color=0284c7&size=128&bold=true&rounded=true`;

  const createdPosts = profile.user_posts?.filter((post) => post.type === 'created' || !post.type) || [];
  const sharedPosts = profile.user_posts?.filter((post) => post.type === 'shared') || [];
  const likedPosts = (isOwnProfile || profile.public_likes)
    ? profile.user_posts?.filter((post) => post.type === 'liked') || []
    : [];
  const savedPostsList = profile.saved_posts || [];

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
          {profile.gender && profile.gender !== 'prefer_not_to_say' && (
            <p>Género: {genderLabels[profile.gender] || 'No especificado'}</p>
          )}
          {profile.birthdate && (
            <p>
              Nacimiento:{' '}
              {new Date(profile.birthdate).toLocaleDateString('es-ES', {
                day: 'numeric',
                month: 'numeric',
                year: 'numeric',
              })}
            </p>
          )}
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
                    {isOwnProfile && therapy.miembros_count !== undefined && (
                      <p className="text-xs sm:text-sm text-gray-600">
                        {therapy.miembros_count}/{therapy.limite_miembros} Miembros
                      </p>
                    )}
                  </div>
                  {isOwnProfile && therapy.es_lider && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleGenerateInvitation(therapy.id)}
                      className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg flex items-center gap-1.5 hover:bg-indigo-700 text-xs sm:text-sm transition-colors"
                    >
                      <LinkIcon className="w-3.5 h-3.5" /> Invitar
                    </motion.button>
                  )}
                </div>
                <PlantCard therapy={therapy} plant={plants[therapy.id]} isOwnProfile={isOwnProfile} onCarePlant={handleCarePlant} onCustomizePlant={() => { setShowCustomizePlant(therapy.id); setNewPlantName(plants[therapy.id]?.name || ''); }} />
                {isOwnProfile && therapy.miembros_nombres && therapy.miembros_nombres.length > 0 && (
                  <div className="mt-5">
                    <h5 className="text-base font-semibold text-gray-700 mb-3">Integrantes</h5>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-2">
                      {therapy.miembros_nombres.map((nombre) => {
                        const memberInfo = therapy.shared_moods?.find((m) => m.nombre === nombre);
                        const moodsForUser = therapy.shared_moods?.filter((m) => m.user_id === memberInfo?.user_id) || [];
                        return (
                          <ParticipantCard
                            key={nombre}
                            nombre={nombre}
                            moods={moodsForUser}
                            participantUserId={memberInfo?.user_id}
                            isOwnProfile={isOwnProfile}
                            currentUserId={profile.user_id}
                            navigate={navigate}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-4">
              {isOwnProfile ? 'No participas en ninguna terapia actualmente.' : 'Este usuario no participa en terapias visibles.'}
            </p>
          )}
        </div>
      </div>

      {/* Posts */}
      <div>
        {isOwnProfile ? (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Publicaciones Guardadas</h2>
            {savedPostsList.length > 0 ? (
              <div className="space-y-3">
                {savedPostsList.map((post) => (
                  <PostCard
                    key={`saved-${post.id}`}
                    post={post}
                    type="saved"
                    isOwnProfile={isOwnProfile}
                    onSharePost={handleShareUserPost}
                    onUnsavePost={handleUnsavePost}
                    profileNombre={profile.nombre}
                  />
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">No tienes publicaciones guardadas.</p>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Actividad Reciente</h2>
            </div>
            {createdPosts.length === 0 && sharedPosts.length === 0 && likedPosts.length === 0 ? (
              <p className="text-center text-gray-500 py-4">Este usuario no tiene actividad pública.</p>
            ) : (
              <div className="space-y-6">
                {createdPosts.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-700 mb-3">Publicaciones</h3>
                    <div className="space-y-3">
                      {createdPosts.map((post) => (
                        <PostCard
                          key={`created-${post.id}`}
                          post={post}
                          type="created"
                          isOwnProfile={isOwnProfile}
                          onSharePost={handleShareUserPost}
                          profileNombre={profile.nombre}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {sharedPosts.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-700 mb-3">Contenido Compartido</h3>
                    <div className="space-y-3">
                      {sharedPosts.map((post) => (
                        <PostCard
                          key={`shared-${post.id}`}
                          post={post}
                          type="shared"
                          isOwnProfile={isOwnProfile}
                          onSharePost={handleShareUserPost}
                          profileNombre={profile.nombre}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {likedPosts.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-700 mb-3">Me Gusta Recientes</h3>
                    <div className="space-y-3">
                      {likedPosts.map((post) => (
                        <PostCard
                          key={`liked-${post.id}`}
                          post={post}
                          type="liked"
                          isOwnProfile={isOwnProfile}
                          onSharePost={handleShareUserPost}
                          profileNombre={profile.nombre}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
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