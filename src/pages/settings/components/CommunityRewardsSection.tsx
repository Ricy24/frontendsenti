// frontend/src/pages/settings/components/CommunityRewardsSection.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Clipboard, Star } from 'lucide-react';
import { inviteFriend, InvitedUserRecord, RewardRecord } from '@/services/api';
import toast from 'react-hot-toast';

interface CommunityRewardsSectionProps {
  invitedUsers: InvitedUserRecord[];
  rewards: RewardRecord[];
  loading: boolean;
  setInviteLink: (link: string) => void;
}

const CommunityRewardsSection: React.FC<CommunityRewardsSectionProps> = ({ invitedUsers, rewards, loading, setInviteLink }) => {
  const [inviteLink, setLocalInviteLink] = useState('');

  const handleGenerateInviteLink = async () => {
    try {
      const response = await inviteFriend();
      const link = response?.data?.invite_link || response?.invite_link;
      if (link) {
        setLocalInviteLink(link);
        setInviteLink(link);
        toast.success('Enlace de invitación generado.');
      } else {
        throw new Error('No se recibió el enlace de invitación.');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al generar el enlace.');
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success('Enlace copiado al portapapeles.'))
      .catch((err) => {
        console.error('Error al copiar:', err);
        toast.error('No se pudo copiar el enlace.');
      });
  };

  return (
    <div className="mb-8 md:mb-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-blue-50 rounded-xl">
              <Users className="w-6 h-6 text-blue-700" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Comunidad y Recompensas</h2>
              <p className="text-gray-500">Invita amigos y revisa tus logros.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100">
              <p className="text-sm font-medium text-blue-800">Usuarios Invitados</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">{invitedUsers.length}</p>
            </div>
            <div className="bg-green-50/50 rounded-xl p-4 border border-green-100">
              <p className="text-sm font-medium text-green-800">Recompensas Obtenidas</p>
              <p className="text-2xl font-bold text-green-900 mt-1">{rewards.length}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: '#e0f2fe' }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerateInviteLink}
            className="w-full bg-blue-50 text-blue-700 rounded-xl py-3 font-medium transition-colors flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-300"
            disabled={loading}
          >
            <Users className="w-5 h-5" />
            {inviteLink ? 'Generar Nuevo Enlace' : 'Obtener Enlace de Invitación'}
          </motion.button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          {inviteLink && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Tu Enlace de Invitación</h3>
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={inviteLink}
                  readOnly
                  className="flex-1 p-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-600 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                />
                <motion.button
                  whileHover={{ scale: 1.05, rotate: 3 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => copyToClipboard(inviteLink)}
                  className="p-3 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-colors"
                  title="Copiar enlace"
                >
                  <Clipboard className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          )}

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Recompensas Recientes</h3>
            {loading && !rewards.length ? (
              <p className="text-sm text-gray-500">Cargando recompensas...</p>
            ) : !rewards.length ? (
              <p className="text-sm text-gray-500">Aún no tienes recompensas.</p>
            ) : (
              <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                {rewards.slice(0, 5).map((reward) => (
                  <div
                    key={reward.id}
                    className="flex items-center justify-between p-3 bg-green-50/60 rounded-xl border border-green-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Star className="w-4 h-4 text-green-700" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-green-900">{reward.description}</p>
                        <p className="text-xs text-green-700">{new Date(reward.awarded_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-green-800 whitespace-nowrap ml-2">{reward.points} pts</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityRewardsSection;