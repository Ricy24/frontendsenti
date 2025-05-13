export interface CalendarEvent {
    id: string;
    title: string;
    start_time: string;
    end_time: string;
    type: string;
    description: string;
    psychologist?: {
      id: number;
      nombre: string;
      email: string;
      profile_pic: string | null;
    };
    terapia_id?: number;
    jitsi_meet_link?: string | null;
  }
  
  export interface FullCalendarEvent {
    id: string;
    title: string;
    start: Date;
    end: Date;
    backgroundColor: string;
    borderColor: string;
    textColor: string;
    extendedProps: {
      type: string;
      description: string;
      terapia_id?: number;
      psychologist?: CalendarEvent['psychologist'];
      jitsi_meet_link?: string | null;
    };
  }
  
  export interface AvailabilitySlot {
    psychologist: {
      id: number;
      nombre: string;
      email: string;
      profile_pic: string | null;
      offers_free_30min_session: boolean;
    };
    slots: string[];
  }
  
  export interface FormData {
    title: string;
    start_time: string;
    end_time: string;
    type: string;
    description: string;
    terapia_id: string;
    psychologist_id: string;
  }

  // Nueva interfaz para moodHistory
export interface MoodHistoryEntry {
    mood: string;
    date: string;
  }