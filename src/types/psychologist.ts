// src/types/psychologist.ts (o donde prefieras)

export interface Specialty {
    name: string;
    // Si el serializer devuelve 'id', añádelo: id?: number;
  }
  
  export interface Language {
    name: string;
     // Si el serializer devuelve 'id', añádelo: id?: number;
  }
  
  // Coincide con PsychologistProfileSerializer
  export interface PsychologistProfileDataPublic {
    specialties: Specialty[];
    bio: string | null;
    languages: Language[];
    years_experience: number | null;
    therapeutic_approach: string | null;
    offers_free_30min_session: boolean;
    // No incluimos certifications aquí para la vista pública simplificada,
    // pero podrías añadirlo si lo necesitas
    // certifications?: { name: string }[];
  }
  
  // Coincide con PsychologistSerializer
  export interface PsychologistPublic {
    id: number;
    nombre: string;
    email: string; // Considera si quieres mostrar el email públicamente
    profile_pic: string | null;
    gender?: string; // Opcional
    country?: string; // Opcional
    profile: PsychologistProfileDataPublic | null;
    // availability no suele ser necesario en la lista general
  }
  
  // Estructura de la respuesta de /api/psychologist/list/
  export interface PsychologistListResponse {
    psychologists: PsychologistPublic[];
    total: number;
    page: number;
    total_pages: number;
    single_psychologist?: boolean; // Si aplica
  }
  
  // Tipo para las opciones (si necesitas filtros en el futuro)
  export interface Option {
      id: number; // O string si usas nombres como ID
      name: string;
  }