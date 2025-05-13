export interface TherapistProfile {
  id: number;
  user: number;
  specialization: string;
  description: string;
  schedule: Record<string, any>;
  is_active: boolean;
  full_name: string;
}

export interface Appointment {
  id: number;
  date: string;
  type: string;
  status: 'pending' | 'approved' | 'completed' | 'cancelled';
  notes?: string;
  created_at: string;
}

export interface PsychTest {
  id: number;
  title: string;
  description: string;
  questions: Record<string, any>;
}
