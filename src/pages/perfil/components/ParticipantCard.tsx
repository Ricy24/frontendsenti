import React from 'react';
import { motion } from 'framer-motion';
import { Smile, Frown, Meh, Heart, Zap } from 'lucide-react';
import { NavigateFunction } from 'react-router-dom';

interface ParticipantCardProps {
  nombre: string;
  moods: any[];
  participantUserId?: number | string;
  isOwnProfile: boolean;
  currentUserId?: number;
  navigate: NavigateFunction;
}

const ParticipantCard: React.FC<ParticipantCardProps> = ({
  nombre,
  moods,
  participantUserId,
  isOwnProfile,
  currentUserId,
  navigate,
}) => {
  const moodIcons: { [key: string]: JSX.Element } = {
    feliz: <Smile className="w-5 h-5 text-yellow-500" />,
    triste: <Frown className="w-5 h-5 text-blue-500" />,
    neutral: <Meh className="w-5 h-5 text-gray-500" />,
    enamorado: <Heart className="w-5 h-5 text-red-500" />,
    energico: <Zap className="w-5 h-5 text-orange-500" />,
  };

  const latestMood = moods?.[0];
  const moodKey = latestMood?.mood?.toLowerCase();
  const moodIcon = moodKey ? moodIcons[moodKey] || <Meh className="w-5 h-5 text-gray-500" /> : null;
  const participantAvatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    nombre || '?'
  )}&background=ede9fe&color=6d28d9&size=48&bold=true&rounded=true`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100"
    >
      <img src={participantAvatarUrl} alt={nombre} className="w-12 h-12 rounded-full flex-shrink-0" />
      <div className="flex-grow overflow-hidden">
        <h5 className="font-semibold text-gray-900 truncate">{nombre}</h5>
        {isOwnProfile && latestMood && (
          <div className="flex items-center gap-2 mt-1">
            {moodIcon}
            <span className="text-sm text-gray-600 capitalize truncate">
              {latestMood.mood} •{' '}
              {new Date(latestMood.date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}
            </span>
          </div>
        )}
        {!isOwnProfile && !latestMood && <div className="h-5 mt-1"></div>}
      </div>
      {participantUserId && String(participantUserId) !== String(currentUserId) && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(`/public-profile/${participantUserId}`)}
          className="ml-auto px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors font-medium text-xs flex-shrink-0"
        >
          Ver
        </motion.button>
      )}
    </motion.div>
  );
};

export default ParticipantCard;