// src/pages/dashboard/types.ts

// Interfaz para el objeto de próxima cita
export interface NextAppointment {
  date: string | null;
  time: string | null;
  type: string;
}

// Interfaz para las estadísticas del usuario
export interface UserStats {
  wellnessDays: number;
  averageSleep: number;
  nextAppointment: NextAppointment;
  // Puedes añadir más campos si existen
}

// --- ¡¡AÑADIR ESTAS INTERFACES!! ---

// Interfaz para la Planta (ajusta si tu API devuelve campos diferentes)
export interface Plant {
  id: number;
  name: string;
  level: number;
  design: string; // Ejemplo: 'Cactus', 'Roble'
  type: string;   // Ejemplo: 'Normal', 'Tree'
  current_streak?: number;
}

// Interfaz para la Terapia (simplificada, ajusta según necesites)
export interface Therapy {
    id: number;
    tipo: 'individual' | 'pareja' | 'familiar'; // O los tipos que uses
    nombre_familia?: string | null;
    // Añade otros campos si fetchUserTherapies los devuelve y los necesitas
    // Ejemplo: miembros_count?: number;
}

// --- FIN DE INTERFACES AÑADIDAS ---


// Puedes definir y exportar otras interfaces aquí si son necesarias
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
    id: number; // O string si es necesario
    title: string;
    progress: number;
    target?: number; // Opcional
    icon?: string;   // Opcional
    color?: string;  // Opcional
}