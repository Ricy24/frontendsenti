// src/pages/Marketplace/types/index.ts

// Tipo para la lista de psicólogos (vista de tarjeta)
export interface PsychologistListItem {
    user_id: number;
    nombre: string;
    profile_pic: string | null;
    bio: string;
    specialties: string[];
  }
  
  // Tipo para la respuesta paginada que viene del backend
  export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
  }
  
  // Tipo para el detalle del perfil del psicólogo
  export interface PsychologistDetail extends PsychologistListItem {
    email: string;
    license_number: string;
    years_of_experience: number;
    languages: string[];
    education: {
      id: number;
      institution: string;
      degree: string;
      field_of_study: string;
      start_year: number;
      end_year: number | null;
    }[];
    recommendations: {
      id: number;
      title: string;
      type: 'book' | 'playlist' | 'video' | 'podcast' | 'article';
      link: string;
      description: string;
      cover_image: string | null;
    }[];
    blog_posts: {
      id: number;
      title: string;
      content: string;
      published_at: string;
    }[];
  }