// API específico para la sección de Settings extraído de api.ts
import { apiClient } from '@/services/api/client';

// ===================== Tipos =====================

// Tipo de perfil de usuario (ajusta según tu backend real)
export interface UserProfile {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  birthdate?: string;
  country?: string;
  // Agrega otros campos relevantes
}

export interface Purchase {
  id: number;
  user: string;
  terapia: string | null;
  therapy_type_purchased: string;
  purchased_session_count: number;
  price_per_session_applied: string;
  base_price: string;
  discount_code: string | null;
  discount_applied_amount: string;
  final_price: string;
  purchase_date: string;
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  get_payment_status_display: string;
  remaining_sessions: number;
  reference_code: string;
  transaction_id: string | null;
  payment_provider: string | null;
  error_message: string | null;
}

// === Tipos para recompensas e invitaciones ===
export interface RewardRecord {
  id: number;
  description: string;
  awarded_at: string;
  points: number;
}

export interface InvitedUserRecord {
  id: number;
  email: string;
  invited_at: string;
  accepted: boolean;
}

// === Tipo para historial de pagos ===
export interface PaymentRecord {
  transaction_id: string;
  created_at: string;
  description?: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  cardLastFour?: string;
  provider?: string;
  user?: string;
}

// ===================== API Perfil y Seguridad =====================

export const fetchUserProfile = async (): Promise<UserProfile> => {
  const response = await apiClient.get('/api/users/');
  return response.data;
};

export const updateUserProfile = async (userData: Partial<UserProfile>) => {
  const filteredData: { [key: string]: any } = {};
  if (userData.nombre) filteredData.nombre = userData.nombre;
  if (userData.telefono) filteredData.telefono = userData.telefono;
  if (userData.gender) filteredData.gender = userData.gender;
  if (userData.birthdate) filteredData.birthdate = userData.birthdate;
  if (userData.country) filteredData.country = userData.country;
  if (Object.keys(filteredData).length === 0) {
    throw new Error('No se proporcionaron datos para actualizar');
  }
  const response = await apiClient.post('/api/users/update/', filteredData);
  return response.data;
};

export const updatePassword = async (password: string) => {
  const response = await apiClient.post('/api/update-password/', { password });
  return response.data;
};

export const deleteAccount = async () => {
  const response = await apiClient.delete('/api/delete-account/');
  return response.data;
};

// ===================== API Notificaciones =====================

export const getNotifications = async () => {
  const response = await apiClient.get('/api/notifications/notifications/');
  return response.data;
};

export const markNotificationAsRead = async (notificationId: number) => {
  const response = await apiClient.post(`/api/notifications/notifications/${notificationId}/read/`);
  return response.data;
};

export const updateNotificationPreferences = async (prefs: { emailNotifications: boolean; pushNotifications: boolean }) => {
  const response = await apiClient.post('/api/update-notifications/', {
    email_notifications: prefs.emailNotifications,
    push_notifications: prefs.pushNotifications,
  });
  return response.data;
};

// ===================== API Recompensas e Invitaciones =====================

export const fetchUserRewards = async () => {
  const response = await apiClient.get('/api/invitations/rewards/');
  return response.data;
};

export const fetchInvitedUsers = async () => {
  const response = await apiClient.get('/api/invitations/invited-users/');
  return response.data;
};

export const inviteFriend = async () => {
  const response = await apiClient.post('/api/invitations/invite/', {});
  return response.data;
};

export const acceptInvitation = async (inviteCode: string) => {
  const response = await apiClient.post('/api/invitations/accept-invitation/', { invite_code: inviteCode });
  return response.data;
};

// ===================== API Historial de Pagos =====================

export const getPaymentHistory = async (): Promise<Purchase[]> => {
  const response = await apiClient.get('/api/pagos/payment-history/');
  return response.data;
};

// ===================== API Perfil Público/Privado y Configuración =====================

export const fetchPublicProfile = async (userId: string) => {
  const response = await apiClient.get(`/api/profile/public/${userId}/`);
  return response.data;
};

export const fetchPrivateProfile = async () => {
  const response = await apiClient.get('/api/profile/private/');
  return response.data;
};

export const updateProfileSettings = async (settings: { public_likes: boolean }) => {
  const response = await apiClient.patch('/api/profile/settings/', settings);
  return response.data;
};

export const uploadProfilePic = async (file: File) => {
  const formData = new FormData();
  formData.append('profile_pic', file);
  const response = await apiClient.post('/api/profile/update-pic/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}; 