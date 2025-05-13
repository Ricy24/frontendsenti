// src/types/therapy.ts

// Interfaz para un miembro individual de la terapia
export interface Member {
    id: string | number; // ID del usuario (puede ser string UUID o number int)
    nombre: string;
    es_lider: boolean;
    rol?: string | null; // Rol específico para terapia familiar (ej. 'Padre', 'Hijo'), puede ser null si no aplica
  }
  
  // Interfaz principal para una Terapia
  export interface Therapy {
    id: number; // ID numérico de la terapia
    tipo: 'individual' | 'pareja' | 'familiar'; // Tipo de terapia
    nombre_familia?: string | null; // Nombre de la familia (solo si tipo es 'familiar')
    herramientas: Record<string, boolean>; // Objeto { diario: true, chat: false, ... }
    fecha_creacion: string; // Fecha en formato ISO string (YYYY-MM-DDTHH:mm:ss.sssZ)
    miembros_count: number; // Cantidad actual de miembros
    limite_miembros: number; // Límite máximo de miembros
    es_lider: boolean; // Indica si el *usuario actual del contexto* es el líder de esta terapia específica
    miembros: Member[]; // Array de todos los miembros en esta terapia
    // Puedes añadir más campos si tu API los devuelve (ej. psicologo_asignado, proxima_sesion, etc.)
  }
  
  // Interfaz para el valor del Contexto de Terapia
  export interface TherapyContextType {
    therapies: Therapy[] | null; // Lista de terapias o null si aún no se cargaron
    loading: boolean; // Estado de carga
    error: string | null; // Mensaje de error
    fetchTherapies: () => Promise<void>; // Función para recargar datos
    // Funciones adicionales que podrías añadir (opcional):
    // findTherapyById: (id: number) => Therapy | undefined;
    // getCurrentUserRoleInTherapy: (therapyId: number) => string | null;
  }
  
  // Constante para el valor inicial por defecto del contexto (opcional pero útil)
  export const defaultTherapyContextValue: TherapyContextType = {
    therapies: null,
    loading: true,
    error: null,
    fetchTherapies: async () => {}, // Implementación vacía por defecto
  };

  

  
  
  // src/types/therapy.ts
export interface ScreeningQuestion {
  question_id: number;
  text: string;
  categories: string[];
}

export interface ScreeningResponse {
  question_id: number;
  score: number; // 0-4
}

export interface ScreeningAssessmentParams {
  terapia: number;
  therapy_type: 'individual' | 'couple' | 'family';
  responses: ScreeningResponse[];
}

export interface ScreeningResult {
  message: string;
  assessment_id: number;
  profile: {
    high_priority: string[];
    moderate_priority: string[];
    low_priority: string[];
  };
}

export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface EmotionalPath {
  id: number;
  user: number;
  terapia: number | null;
  category: Category;
  level: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Challenge {
  id: number;
  category: Category;
  title: string;
  description: string;
  instructions: string;
  level: number;
  type: 'text' | 'audio' | 'drawing' | 'letter';
  component_frontend: string;
  mode_collaborative: boolean;
  duration_minutes: number;
  created_at: string;
}

export interface UserChallenge {
  id: number;
  user: number;
  terapia: number | null;
  challenge: Challenge;
  assigned_at: string;
  completed_at: string | null;
  is_completed: boolean;
  collaborative_recipient: number | null;
}

export interface UserPathProgress {
  id: number;
  user: number;
  terapia: number | null;
  current_level: number;
  completed_challenges: number;
  last_level_up: string | null;
  updated_at: string;
}

export interface DailyComponent {
  id: number;
  user: number;
  terapia: number | null;
  component_type: 'diary' | 'meditation';
  completed_at: string;
  date: string;
}

export interface DailyComponentStatus {
  completed: {
    diary: boolean;
    meditation: boolean;
  };
  components: DailyComponent[];
}

export interface CollaborativeChallengeParams {
  terapia_id: number;
  challenge_id: number;
  recipient_email: string;
}