export interface UserPost {
    id: number;
    content_excerpt: string;
    created_at: string;
    likes: number;
    comments_count: number;
    group_name?: string;
    type?: 'created' | 'shared' | 'liked';
    original_author?: string;
    author_name?: string;
  }
  
  export interface SavedPost {
    id: number;
    author_username: string;
    content_excerpt: string;
    created_at: string;
    group_name?: string;
    likes: number;
  }
  
  export interface Therapy {
    id: number;
    tipo: string;
    herramientas: any;
    miembros_count?: number;
    limite_miembros?: number;
    es_lider?: boolean;
    shared_moods?: any[];
    miembros_nombres?: string[];
    user_id?: number;
  }
  
  export interface Plant {
    id: number;
    name: string;
    level: number;
    design: string;
    type: string;
    current_streak: number;
  }
  
  export interface ProfileData {
    nombre: string;
    email?: string;
    fecha_registro: string;
    therapies: Therapy[];
    saved_posts?: SavedPost[];
    user_posts?: UserPost[];
    is_own_profile?: boolean;
    public_likes?: boolean;
    gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
    birthdate?: string | null;
    profile_pic_url?: string | null;
  }