import api from '../../services/api';

// Types
export interface UserData {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  country?: string;
  gender?: string;
  profile_pic: string | null;
  remove_profile_pic?: boolean;  // Special flag for profile picture removal
}

// Base interface for specialty/language items
export interface IdNameItem {
  id: number;
  name: string;
}

// For form submission - accepts partial data
export interface ProfileFormData {
  bio?: string;
  years_experience?: number;
  therapeutic_approach?: string;
  offers_free_30min_session?: boolean;
  specialties?: { id: number }[];
  languages?: { id: number }[];
}

// For API responses - includes full data
export interface ProfileData {
  id: number;
  bio: string;
  years_experience: number;
  therapeutic_approach: string;
  offers_free_30min_session: boolean;
  specialties: IdNameItem[];
  languages: IdNameItem[];
}

// Get psychologist profile
export const getPsychologistProfile = async (): Promise<{
  user: UserData;
  profile: ProfileData;
}> => {
  const response = await api.get('/api/psychologist/profile/me/');
  return response.data;
};

// Update psychologist profile
export const updatePsychologistProfile = async (
  userData: Partial<UserData>,
  profileData: FormData | Partial<ProfileData>,
  profilePic?: File | null
): Promise<{
  user: UserData;
  profile: ProfileData;
}> => {
  const formData = new FormData();

  // Si profileData es FormData, copiar sus entradas
  if (profileData instanceof FormData) {
    for (const [key, value] of (profileData as any).entries()) {
      formData.append(key, value);
    }
  } else {
    Object.entries(profileData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (typeof value === 'object') {
          formData.append(`profile.${key}`, JSON.stringify(value));
        } else {
          formData.append(`profile.${key}`, value.toString());
        }
      }
    });
  }

  // Agregar datos de usuario
  Object.entries(userData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(`user.${key}`, value.toString());
    }
  });

  // Agregar foto de perfil si existe
  if (profilePic) {
    formData.append('profile_pic', profilePic);
  }

  const response = await api.patch('/api/psychologist/profile/update/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  // Si la respuesta solo tiene 'profile', usarlo para ambos
  if (response.data && !response.data.user && response.data.profile) {
    return {
      user: response.data.profile,
      profile: response.data.profile
    };
  }
  // Si la respuesta tiene ambos, devolverlos
  return response.data;
};

// Delete profile picture
export const deleteProfilePicture = async (): Promise<void> => {
  await api.delete('/api/psychologist/profile/update/', {
    data: { delete_profile_pic: true }
  });
};

// Get available specialties
export const getSpecialties = async (): Promise<{ id: number; name: string }[]> => {
  const response = await api.get('/api/psychologist/specialties/');
  return response.data;
};

// Get available languages
export const getLanguages = async (): Promise<{ id: number; name: string }[]> => {
  const response = await api.get('/api/psychologist/languages/');
  return response.data;
};
