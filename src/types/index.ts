export interface UserData {
  id: number;
  username: string;
  email: string;
}

export interface Session {
  id: number;
  scheduled_date: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  meeting_link?: string;
}

export interface MoodData {
  mood: number;
  note?: string;
  created_at: string;
  streak: {
    current: number;
    longest: number;
  };
}

export interface ProgressStats {
  total_tests: number;
  completed_objectives: number;
  therapy_hours: number;
  overall_wellbeing: number;
}

export interface PsychTest {
  id: number;
  title: string;
  description: string;
  estimated_time: number;
}

export interface Appointment {
  id: number;
  date: string;
  type: string;
  status: string;
  notes?: string;
}

export interface CalendarEvent {
  id: number;
  title: string;
  description?: string;
  start: string;
  end: string;
  type: 'appointment' | 'session' | 'task';
}

export * from './auth';
export * from './notifications';



// src/types/index.ts
export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface Challenge {
  id: number;
  category: Category;
  title: string;
  description: string;
  tool_type: 'write' | 'draw' | 'audio' | 'video' | 'photo' | 'chat' | 'reflect';
  level: number;
  day_number: number;
  is_collaborative: boolean;
}

export interface ChallengeInstance {
  id: number;
  challenge: Challenge;
  terapia?: number | null;
  users: string[];
  completed_by_all: boolean;
  assigned_date: string;
}

export interface Progress {
  id: number;
  category: Category;
  score: number;
  updated_at: string;
}

export interface AssessmentResponse {
  [key: string]: number | string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
}

export interface Therapy {
  id: number;
  nombre_familia: string;
  // Añade otros campos según tu modelo Terapia
}





export interface Therapy {
  id: number;
  tipo: 'individual' | 'pareja' | 'familiar';
  nombre_familia?: string;
  herramientas: {
    diario?: boolean;
    progreso_personal?: boolean;
    ejercicios_pareja?: boolean;
    actividades_familiares?: boolean;
    mood_compartido?: boolean;
    // Nota: 'chat' ya no está aquí
  };
  fecha_creacion: string;
  miembros_count: number;
  limite_miembros: number;
  es_lider: boolean;
  miembros: {
    id: number;
    nombre: string;
    es_lider: boolean;
  }[];
  chat_habilitado?: boolean; // Opcional, para compatibilidad con fetchTherapies
}