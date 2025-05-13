// src/types/dashboard.ts
export interface UserStats {
    nextAppointment: { date: string; type: string };
    wellnessDays: number;
    averageSleep: number;
  }
  
  export interface MoodEntry {
    mood: string;
    date: string;
    description?: string;
  }
  
  export interface SleepLog {
    hours_slept: number;
    date: string;
    sleep_quality?: string;
    color?: string;
  }
  
  export interface WellnessGoal {
    id: string;
    title: string;
    description?: string;
    progress?: number;
  }