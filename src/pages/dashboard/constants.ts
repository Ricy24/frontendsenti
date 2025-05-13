import React from 'react';
import { Sun, ThumbsUp, Cloud, CloudRain } from 'lucide-react';

export interface MoodEmotionData {
  icon: React.ElementType;
  label: string;
  color: string;
  description: string;
  action?: 'select' | 'navigate';
  path?: string;
}

export const moodEmotions: MoodEmotionData[] = [
  { icon: Sun, label: 'Excelente', color: 'amber', description: 'Me siento genial hoy' },
  { icon: ThumbsUp, label: 'Bien', color: 'green', description: 'Estoy tranquilo/a' },
  { icon: Cloud, label: 'Regular', color: 'blue', description: 'Podría estar mejor' },
  { icon: CloudRain, label: 'Necesito Ayuda', color: 'red', description: 'No me siento bien', action: 'navigate', path: '/dashboard/help' },
  // Puedes añadir más si es necesario
];

// Podrías añadir otras constantes aquí, como moodActivities si quieres centralizarlas también. 