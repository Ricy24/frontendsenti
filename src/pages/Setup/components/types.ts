// src/pages/Setup/components/types.ts

export interface DiagnosisData {
    support_choice: 'personal' | 'couple' | 'family';
    therapyType?: string;
    diagnosis?: string;
    severity?: 'low' | 'moderate' | 'high';
    metrics?: { label: string; score: number }[];
    recommendations?: string[];
    sessionsNeeded?: number | string;
  }
  
  export interface Therapy {
    id: number;
    tipo: 'individual' | 'pareja' | 'familiar';
    // Otros campos según tu API
  }
  
  export interface AvailabilityResponse {
    start: string;
    end: string;
  }
  
  export interface ScheduleResponse {
    session: {
      terapia_id: number | null;
      // Otros campos de la sesión
    };
  }
  
  export interface Question {
    id: string;
    text: string;
    options?: { value: string; label: string }[];
    max?: number;
    section: 'support_choice' | 'diagnostic' | 'goals';
  }
  
  export interface PlantType {
    name: string;
    image: string;
  }
  
  export interface FamilyRole {
    value: string;
    label: string;
  }