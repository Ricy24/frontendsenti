import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Video } from 'lucide-react';

interface NavigationItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  rightContent?: React.ReactNode;
}

export const NavigationItem: React.FC<NavigationItemProps> = ({ 
  icon, 
  label, 
  onClick, 
  rightContent 
}) => (
  <div 
    className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
    onClick={onClick}
  >
    <div className="flex items-center gap-3">
      {icon}
      <span>{label}</span>
    </div>
    {rightContent}
  </div>
);

interface CalendarSectionProps {
  eventsCount: number;
  onNavigate?: () => void;
}

export const CalendarSection: React.FC<CalendarSectionProps> = ({ 
  eventsCount,
  onNavigate 
}) => {
  const navigate = useNavigate();
  
  return (
    <NavigationItem
      icon={<Calendar className="w-5 h-5 text-primary" />}
      label="Calendario"
      onClick={onNavigate || (() => navigate('/calendar'))}
      rightContent={
        <span className="text-sm text-primary font-medium">
          {eventsCount} eventos
        </span>
      }
    />
  );
};

export const VideoChatSection: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <NavigationItem
      icon={<Video className="w-5 h-5 text-primary" />}
      label="Videollamada"
      onClick={() => navigate('/video-chat')}
    />
  );
};
