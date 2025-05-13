import React from 'react';

interface ParticipantCardProps {
  nombre: string;
  moods: any[];
  participantUserId: number | undefined;
  userId: number | undefined;
}

export const ParticipantCard: React.FC<ParticipantCardProps> = ({
  nombre,
  moods = [],
  participantUserId,
  userId,
}) => {
  return (
    <div className="p-4 bg-gray-50 rounded-lg">
      <p className="font-medium">{nombre}</p>
      {moods.length > 0 ? (
        <p className="text-sm text-gray-600">Último estado: {moods[moods.length - 1].mood}</p>
      ) : (
        <p className="text-sm text-gray-600">Sin estados recientes</p>
      )}
    </div>
  );
};