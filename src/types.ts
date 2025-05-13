// src/types.ts
export interface Appointment {
    date: string;
    type: string;
    title: string;
    description: string;
    meet_url: string | null;
    is_completed: boolean;
    allow_rejoin: boolean;
  }
  
  export interface Patient {
    id: number;
    name: string;
    email: string;
    stats: {
      next_appointments: Appointment[];
      wellness_days: number;
      completed_sessions: number;
      mood: string;
    };
  }
  
  export interface Availability {
    id?: number;
    day_of_week: string;
    start_time: string;
    end_time: string;
  }
  
  export interface DashboardData {
    patients: Patient[];
    total_patients: number;
    availability: Availability[];
  }