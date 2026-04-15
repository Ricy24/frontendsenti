// src/pages/Setup/components/types.ts

export interface DiagnosisData {
    support_choice: 'personal';
    therapyType?: string;
    diagnosis?: string;
    severity?: 'low' | 'moderate' | 'high';
    metrics?: { label: string; score: number }[];
    recommendations?: string[];
    sessionsNeeded?: number | string;
    tipoTerapia?: 'individual';
    terapiaId?: number;
    [key: string]: any; // Allow additional properties
}

export interface Therapy {
    id: number;
    tipo: 'individual';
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
    section: 'diagnostic' | 'goals';
}

export interface PlantType {
    name: string;
    image: string;
    description?: string;
}