import axios, { AxiosError } from "axios";
// Import types from therapy module
// Import types with type-only imports to avoid runtime conflicts
import type { Therapy, UserChallenge } from '../types/therapy';
import type { StartAssessmentParams, AssessmentResponse } from '../types/assessment';
import { recommendChallenges } from '../utils/challengeRecommender';
import type { PsychologistListResponse, PsychologistPublic, Option } from '../types/psychologist';

// Local type definitions for types that might conflict with imports
interface LocalChallengeInstance {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  // Add other properties as needed
}

interface LocalUserChallengesResponse {
  challenges: LocalChallengeInstance[];
  total: number;
}

// Configuración base de Axios para el backend principal
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://api.senti.lat", // Usa la variable de entorno o fallback local
  withCredentials: true,
  timeout: 30000,
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
      if (process.env.NODE_ENV === 'development') {
        console.log('URL original pasada a axios:', config.url);
        console.log('Base URL:', config.baseURL);
        console.log('URL completa:', config.baseURL + (config.url || ''));
      }
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Interceptor de respuesta para manejar errores 401 y refresco de token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const currentRefreshToken = localStorage.getItem("refreshToken"); // Nombre corregido
        if (!currentRefreshToken) { // Nombre corregido
          throw new Error("No hay refresh token disponible");
        }
        const response = await axios.post(
          // Asegúrate que esta URL sea la correcta según VITE_API_URL
          `${import.meta.env.VITE_API_URL || "https://api.senti.lat"}/api/token/refresh/`,
          { refresh: currentRefreshToken }, // Nombre corregido
          { withCredentials: true } // Mantenlo si tu backend lo requiere para esta ruta
        );

        // El backend con ROTATE_REFRESH_TOKENS suele devolver 'access' y 'refresh'
        const newAccessToken = response.data.access;
        const newRefreshToken = response.data.refresh; // ¡NUEVO!

        localStorage.setItem("authToken", newAccessToken);
        if (newRefreshToken) { // Si el backend devuelve un nuevo token de refresco
          localStorage.setItem("refreshToken", newRefreshToken); // ¡GUÁRDALO!
          console.log("Token de acceso y de refresco actualizados exitosamente");
        } else {
          console.log("Token de acceso refrescado exitosamente (sin nuevo token de refresco)");
        }

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error("Error refrescando token:", refreshError);
        localStorage.removeItem("authToken");
        localStorage.removeItem("refreshToken"); // Nombre corregido
        // Considera no redirigir automáticamente desde aquí,
        // sino dejar que el componente que hizo la llamada maneje el fallo.
        // O, si rediriges, asegúrate que sea la intención.
        if (window.location.pathname !== "/auth") { // Evitar bucles si ya está en /auth
            window.location.href = "/auth?session_expired=true"; // Añadir un query param puede ser útil
        }
        return Promise.reject(refreshError);
      }
    }
    console.error(
      `Error en ${originalRequest?.url || "desconocido"}:`,
      error.response?.data || error.message
    );
    return Promise.reject(error);
  }
);


// === Funciones de Autenticación ===

interface PsychologistRegisterData {
  nombre: string;
  email: string;
  password: string;
  recaptcha_response: string;
  // Añade otros campos si tu serializer los requiere (ej: confirm_password)
}

/**
 * Registra un nuevo usuario como psicóloga, incluyendo datos de perfil y foto.
 * @param formData - Objeto FormData con todos los datos del formulario, incluida la imagen.
 * @returns La respuesta del backend.
 */
export const registerPsychologist = async (formData: FormData) => { // Aceptar FormData
  console.log("Intentando registrar psicóloga con FormData..."); // No loguear FormData directamente
  try {
    const response = await api.post(
        '/api/psychologist-register/',
        formData // Pasar FormData directamente
        // SIN header 'Content-Type': 'application/json' aquí
    );
    console.log("Registro de psicóloga exitoso, respuesta:", response.data);
    return response.data;
  } catch (error) {
    const errorData = error instanceof AxiosError ? error.response?.data : error.message;
    console.error("Error en registro de psicóloga (API):", errorData);
    throw error;
  }
};

export const login = async (email: string, password: string) => {
  try {
    const response = await api.post("/api/login/", { email, password });
    const { access, refresh } = response.data;
    localStorage.setItem("authToken", access);
    localStorage.setItem("refreshToken", refresh);
    if (process.env.NODE_ENV === 'development') {
      console.log("Login exitoso, tokens guardados");
    }
    return response.data;
  } catch (error) {
    return handleApiError(error, 'login');
  }
};

export const getUserInfo = async () => {
  try {
    const response = await api.get("/api/user-info/");
    console.log("Información del usuario obtenida:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error obteniendo info del usuario:", error.response?.data || error.message);
    throw error;
  }
};

export const enviarTokenAlBackend = async (additionalData = {}) => {
  try {
    const response = await api.post("/api/users/", additionalData);
    return response.data;
  } catch (error) {
    console.error("Error enviando datos adicionales:", error.response?.data || error.message);
    throw error;
  }
};

//CONTEXTO DE TERAPIA
// Define el tipo de retorno explícitamente
// api.ts (versión corregida)
// Helper function to handle API errors with proper typing
const handleApiError = (error: unknown, context: string): never => {
  if (error instanceof AxiosError) {
    const errorMessage = error.response?.data?.error || error.message || 'Error desconocido';
    console.error(`Error en ${context}:`, errorMessage);
    throw new Error(errorMessage);
  }
  if (error instanceof Error) {
    console.error(`Error en ${context}:`, error.message);
    throw error;
  }
  throw new Error(`Error inesperado en ${context}`);
};

export const fetchUserTherapies = async (): Promise<Therapy[]> => {
  try {
    const response = await api.get<Therapy[]>('/api/terapias/');
    return response.data || [];
  } catch (error) {
    return handleApiError(error, 'fetchUserTherapies');
  }
};


// === Funciones de Perfil ===
export const fetchUserProfile = async () => {
  try {
    const response = await api.get("/api/users/");
    console.log("Perfil de usuario obtenido:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error obteniendo perfil:", error.response?.data || error.message);
    throw error;
  }
};

export const updateUserProfile = async (userData: {
  nombre?: string;
  telefono?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  birthdate?: string;
  country?: string;
}) => {
  try {
    // Filtrar campos vacíos para los campos opcionales
    const filteredData: { [key: string]: any } = {};
    if (userData.nombre) filteredData.nombre = userData.nombre;
    if (userData.telefono) filteredData.telefono = userData.telefono;
    if (userData.gender) filteredData.gender = userData.gender;
    if (userData.birthdate) filteredData.birthdate = userData.birthdate;
    if (userData.country) filteredData.country = userData.country;

    // Si no hay datos para enviar, lanzar un error
    if (Object.keys(filteredData).length === 0) {
      throw new Error('No se proporcionaron datos para actualizar');
    }

    const response = await api.post('/api/users/update/', filteredData);
    console.log('Perfil actualizado:', response.data);
    return response.data;
  } catch (error: any) {
    const errorMessage = error.response?.data?.error || error.response?.data?.detail || error.message;
    console.error('Error actualizando perfil:', errorMessage, error.response?.status);
    throw new Error(`Error ${error.response?.status || 'desconocido'} al actualizar perfil: ${errorMessage}`);
  }
};

export const updatePassword = async (password: string) => {
  try {
    const response = await api.post("/api/update-password/", { password });
    return response.data;
  } catch (error) {
    console.error("Error actualizando contraseña:", error.response?.data || error.message);
    throw error;
  }
};

export const updateNotificationPreferences = async (prefs: { emailNotifications: boolean; pushNotifications: boolean }) => {
  try {
    const response = await api.post("/api/update-notifications/", {
      email_notifications: prefs.emailNotifications,
      push_notifications: prefs.pushNotifications,
    });
    return response.data;
  } catch (error) {
    console.error("Error actualizando notificaciones:", error.response?.data || error.message);
    throw error;
  }
};

export const deleteAccount = async () => {
  try {
    const response = await api.delete("/api/delete-account/");
    return response.data;
  } catch (error) {
    console.error("Error eliminando cuenta:", error.response?.data || error.message);
    throw error;
  }
};

// === Funciones del Dashboard ===
export const getDashboardData = async () => {
  try {
    const [resourcesResponse, moodResponse] = await Promise.all([
      api.get("/api/dashboard/"),
      api.get("/dashboard/"),
    ]);

    const resourcesData = resourcesResponse.data;
    const moodData = moodResponse.data;

    const combinedData = {
      resources: resourcesData.resources || resourcesData.recursos || [],
      mood: moodData.mood || moodData.estadoAnimo || null,
      ...resourcesData,
      ...moodData,
    };

    console.log("Datos combinados:", combinedData);
    return combinedData;
  } catch (error) {
    console.error("Error obteniendo datos del dashboard:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    throw error;
  }
};

export const updateMood = async (mood: string, description: string = '') => {
  try {
    const response = await api.post("/dashboard/mood/", { mood, description });
    return response.data;
  } catch (error) {
    console.error("Error actualizando estado de ánimo:", error.response?.data || error.message);
    throw error;
  }
};



export const logSleep = async (hoursSlept: number, date?: string) => {
  try {
    const response = await api.post("/dashboard/sleep/", { hours_slept: hoursSlept, date });
    return response.data;
  } catch (error) {
    console.error("Error registrando sueño:", error.response?.data || error.message);
    throw error;
  }
};

interface DiaryEntriesResponse {
  entries: DayEntries[];
  calendar: CalendarDay[];
  current_streak: number;
}

interface CreateDiaryEntryResponse {
  id: string | number;
  title?: string;
  content: string;
  day_name: string;
  is_empty: boolean;
  emotion: string;
  date: string;
  current_streak: number;
  message: string;
}

interface TalkAboutEntryResponse {
  message: string;
}

interface TranscriptionResponse {
  transcript: string;
}

// ... configuración de axios (interceptors, etc.) ...

export const transcribeAudio = async (audioBlob: Blob): Promise<TranscriptionResponse> => {
  const formData = new FormData();
  // El nombre 'audio' debe coincidir con request.FILES['audio'] en Django
  // El tercer argumento es el nombre del archivo que verá el backend
  formData.append('audio', audioBlob, 'diary_recording.webm'); // .webm es común desde MediaRecorder

  try {
    console.log("Enviando audio para transcripción...");
    const response = await api.post<TranscriptionResponse>('/dashboard/diary/transcribe/', formData, {
      headers: {
        // Axios usualmente setea 'Content-Type': 'multipart/form-data' automáticamente con FormData,
        // pero si tienes problemas, puedes descomentar la siguiente línea:
        // 'Content-Type': 'multipart/form-data',
      },
      // Puedes añadir un timeout más largo si las transcripciones tardan
      // timeout: 60000, // 60 segundos
    });
    console.log("Transcripción recibida:", response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error transcribiendo audio:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.error || 'No se pudo transcribir el audio. Inténtalo de nuevo.';
    throw new Error(errorMessage);
  }
};

export const getDiaryEntries = async (): Promise<DiaryEntriesResponse> => {
  try {
    const response = await api.get('/dashboard/diary-entries/');
    const data = response.data;

    // Validar y transformar la respuesta
    if (!data || typeof data !== 'object') {
      throw new Error('Respuesta inválida del servidor');
    }

    const entries: DayEntries[] = Array.isArray(data.entries)
      ? data.entries.map((entry: any) => ({
          date: entry.date || new Date().toISOString().split('T')[0],
          dominant_emotion: entry.dominant_emotion || null,
          entries: Array.isArray(entry.entries)
            ? entry.entries.map((e: any) => ({
                id: e.id,
                title: e.title,
                content: e.content || '',
                day_name: e.day_name || '',
                is_empty: e.is_empty ?? false,
                emotion: e.emotion,
                conversations: Array.isArray(e.conversations) ? e.conversations : [],
              }))
            : [],
        }))
      : [];

    const calendar: CalendarDay[] = Array.isArray(data.calendar)
      ? data.calendar.map((day: any) => ({
          date: day.date || new Date().toISOString().split('T')[0],
          has_entry: day.has_entry ?? false,
          is_empty: day.is_empty ?? false,
        }))
      : [];

    const current_streak: number = typeof data.current_streak === 'number' ? data.current_streak : 0;

    return { entries, calendar, current_streak };
  } catch (error: any) {
    console.error('Error obteniendo entradas de diario:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'No se pudieron cargar las entradas del diario');
  }
};

// --- *** ESTA ES LA FUNCIÓN IMPORTANTE A CORREGIR/REEMPLAZAR *** ---
export const createDiaryEntry = async (
  title: string,
  content: string,
  emotion: string,
  terapiaId: number // <-- PARÁMETRO AÑADIDO
 ): Promise<CreateDiaryEntryResponse> => {
  try {
    // Validar terapiaId
    if (typeof terapiaId !== 'number' || terapiaId <= 0) {
      throw new Error('ID de terapia inválido o no proporcionado.'); // <--- El error que ves
    }
    console.log(`API: Creando entrada de diario para Terapia ID: ${terapiaId}`);
    // Endpoint y payload correctos
    const response = await api.post<CreateDiaryEntryResponse>('/dashboard/diary/', {
      title: title || "Sin título",
      content: content,
      emotion: emotion,
      terapia_id: terapiaId,
    });
    // ... lógica correcta ...
    return response.data;
  } catch (error: any) {
   // ...
  }
};

export const talkAboutEntry = async (
  entryId: number,
  message?: string
): Promise<TalkAboutEntryResponse> => {
  try {
    const response = await api.post('/dashboard/diary/talk/', { entry_id: entryId, message });
    const data = response.data;

    if (!data || typeof data.message !== 'string') {
      throw new Error('Respuesta inválida del servidor');
    }

    return { message: data.message };
  } catch (error: any) {
    console.error('Error hablando sobre la entrada:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'No se pudo iniciar la conversación');
  }
};

export const exportDayPDF = async (date: string): Promise<void> => {
  try {
    const response = await api.get(`/dashboard/diary/export-day/${date}`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `diario-${date}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error: any) {
    console.error('Error exportando PDF del día:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'No se pudo exportar el día a PDF');
  }
};

export const scheduleAppointment = async (appointmentData: any) => {
  try {
    const response = await api.post("/dashboard/appointments/", appointmentData);
    return response.data;
  } catch (error) {
    console.error("Error agendando consulta:", error.response?.data || error.message);
    throw error;
  }
};

export const joinSupportGroup = async (groupData: any) => {
  try {
    const response = await api.post("/dashboard/support-groups/", groupData);
    return response.data;
  } catch (error) {
    console.error("Error uniéndose al grupo:", error.response?.data || error.message);
    throw error;
  }
};

export const submitPsychologicalTest = async (testData: any) => {
  try {
    const response = await api.post("/dashboard/psychological-test/", testData);
    return response.data;
  } catch (error) {
    console.error("Error enviando test psicológico:", error.response?.data || error.message);
    throw error;
  }
};



// === Funciones trasladadas desde Dashboard a API ===
//INTERFACES 

// --- Interfaces ---
export interface Therapy {
  id: number;
  tipo: 'individual' | 'pareja' | 'familiar';
  nombre_familia?: string | null;
  miembros?: { id: number; nombre: string; es_lider: boolean }[]; // Ajusta según los datos reales de ListarTerapiasView
  limite_miembros?: number;
  // Podrías necesitar otros campos aquí dependiendo de ListarTerapiasView
}

export interface TherapyDetails {
  id: number;
  tipo: 'individual' | 'pareja' | 'familiar';
  nombre_familia?: string;
  combined_diagnosis?: string;
  miembros: {
    id: number;
    email: string;
  }[];
  limite_miembros: number;
  completed_assessments_count: number;
  herramientas?: {
    diario?: boolean;
    progreso_personal?: boolean;
    ejercicios_pareja?: boolean;
    actividades_familiares?: boolean;
    mood_compartido?: boolean;
  };
  chat_habilitado: boolean; // Nueva propiedad, requerida
}
export interface TherapyMember {
  id: number;
  email: string;
  nombre?: string;
  es_lider?: boolean;
}

// Common types used across the application
export interface DayEntries {
  date: string;
  dominant_emotion: string | null;
  entries: Array<{
    id: number;
    title: string;
    content: string;
    day_name: string;
    is_empty: boolean;
    emotion?: string;
    conversations?: any[];
  }>;
}

interface CalendarDay {
  date: string;
  has_entry: boolean;
  is_empty: boolean;
}

interface DiagnosisData {
  support_choice: 'personal';
  therapyType?: string;
  diagnosis?: string;
  severity?: 'low' | 'moderate' | 'high';
  metrics?: { label: string; score: number }[];
  recommendations?: string[];
  sessionsNeeded?: number | string;
  tipoTerapia?: 'individual';
  terapiaId?: number;
  [key: string]: any;
}

interface AssessmentPayload {
  responses: {
    support_choice?: 'personal' | 'couple' | 'family';
    [key: string]: any;
  };
  [key: string]: any;
}

export const submitInitialAssessment = async (data: AssessmentPayload): Promise<DiagnosisData> => {
  console.group('submitInitialAssessment - Request');
  console.log('Payload:', JSON.stringify(data, null, 2));
  
  try {
    const response = await api.post<DiagnosisData>('/api/initial-assessment/', data);
    
    console.group('submitInitialAssessment - Response');
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    console.log('Response data:', response.data);
    
    // Extract therapy ID from various possible fields
    const responseData = response.data || {};
    const possibleIdFields = [
      'terapiaId', 'terapia_id', 'id', 'therapyId', 'therapy_id',
      'data.terapiaId', 'data.terapia_id', 'data.id', 'data.therapyId', 'data.therapy_id'
    ];
    
    let terapiaId: number | undefined;
    for (const field of possibleIdFields) {
      const value = field.split('.').reduce((obj, key) => obj?.[key], responseData);
      if (value && !isNaN(Number(value))) {
        terapiaId = Number(value);
        console.log(`Found terapiaId in ${field}:`, terapiaId);
        break;
      }
    }
    
    // Create enhanced response with the found ID
    const enhancedResponse: DiagnosisData = {
      ...responseData,
      terapiaId: terapiaId || responseData.terapiaId
    };
    
    if (!enhancedResponse.terapiaId) {
      console.warn('No therapy ID found in response. Available fields:', Object.keys(responseData).join(', '));
    } else {
      console.log('Using terapiaId:', enhancedResponse.terapiaId);
    }
    
    console.groupEnd(); // End response group
    console.groupEnd(); // End request group
    
    return enhancedResponse;
  } catch (error: any) {
    console.error('Error in submitInitialAssessment:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data
      }
    });
    
    // Re-throw with more context
    const errorMessage = error.response?.data?.error || error.message || 'Error submitting assessment';
    const statusCode = error.response?.status;
    const errorWithContext = new Error(`Assessment submission failed: ${errorMessage} (${statusCode || 'no status'})`);
    errorWithContext.name = 'AssessmentError';
    throw errorWithContext;
  }
};

export const getCombinedDiagnosis = async (): Promise<{ combined_diagnosis: string; therapy_type: string }> => {
  try {
    const response = await api.get('/api/combined-diagnosis/');
    console.log('Diagnóstico combinado obtenido:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error obteniendo diagnóstico combinado:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.error || 'No se pudo cargar el diagnóstico combinado.';
    throw new Error(errorMessage);
  }
};


export const getRecommendedChallenges = async (
  therapyId: number
): Promise<ChallengeInstance[]> => {
  try {
    // Primero obtenemos los detalles de la terapia y las respuestas de la evaluación
    const [therapyDetails, assessmentData] = await Promise.all([
      fetchTherapyDetails(therapyId),
      api.get(`/api/assessment/${therapyId}/responses/`).then(res => res.data)
    ]);

    // Obtener recomendaciones basadas en las respuestas
    const recommendations = recommendChallenges(
      assessmentData.responses as AssessmentResponse[],
      therapyDetails.tipo
    );

    // Convertir las recomendaciones al formato de ChallengeInstance
    return recommendations.map((rec, index) => ({
      id: -1 * (index + 1), // IDs negativos para distinguir de los retos reales
      challenge: {
        id: rec.category.id,
        title: rec.title,
        description: rec.description,
        tool_type: rec.tool_type,
        is_collaborative: rec.is_collaborative,
        category: rec.category
      },
      assigned_date: new Date().toISOString(),
      completed_by_all: false,
      users: [],
      terapia: therapyDetails
    }));
  } catch (error: any) {
    console.error('Error obteniendo retos recomendados:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al obtener recomendaciones');
  }
};

export const startAssessment = async (params: StartAssessmentParams): Promise<any> => {
  try {
    console.log('Enviando evaluación:', JSON.stringify(params, null, 2));
    const response = await api.post('/api/initial-assessment/', params);
    console.log('Respuesta del servidor:', response.data);
    return response.data;
  } catch (error: any) {
    return handleApiError(error, 'startAssessment');
  }
};

interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export const register = async (userData: RegisterData) => {
  try {
    const response = await api.post("/api/register/", userData);
    if (process.env.NODE_ENV === 'development') {
      console.log("Registro exitoso");
    }
    return response.data;
  } catch (error) {
    return handleApiError(error, 'register');
  }
};

export const updateGoalProgress = async (goalData: { title: string; progress: number }) => {
  try {
    const response = await api.put("/api/goals/", goalData);
    return response.data;
  } catch (error) {
    console.error("Error actualizando progreso de objetivo:", error.response?.data || error.message);
    throw error;
  }
};

export const getPersonalizedResources = async () => {
  try {
    const response = await api.get("/api/personalized-resources/");
    return response.data;
  } catch (error) {
    console.error("Error obteniendo recursos personalizados:", error.response?.data || error.message);
    throw error;
  }
};

export const getAllResources = async () => {
  try {
    const response = await api.get("/api/all-resources/");
    return response.data;
  } catch (error) {
    console.error("Error obteniendo todos los recursos:", error.response?.data || error.message);
    throw error;
  }
};

// === Funciones para Programar Sesión Gratuita ===
export const getPsychologistAvailability = async (date: string, params = {}) => {
  const query = new URLSearchParams({ date, ...(params.detailed && { detailed: 'true' }) }).toString();
  const response = await api.get(`/api/psychologist-availability/?${query}`);
  return response.data;
};

export const scheduleFreeSession = async (sessionData: {
  date: string;
  time: string;
  terapia_id?: number | null;
}): Promise<{
  message: string;
  session: { id: string; title: string; start_time: string; end_time: string; type: string; terapia_id: number };
}> => {
  const response = await api.post('/api/schedule-free-session/', sessionData);
  return response.data;
};


export interface PsychologistInfo {
  id: number;
  nombre: string;
  profile_pic: string | null;
  // Puedes añadir más campos si los necesitas (bio, specialties, etc.)
  // bio?: string;
  // specialties?: { id: number; name: string }[];
}

// === Calendar ===

interface CalendarEvent {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  type: string;
  description: string;
  psychologist?: { id: number; nombre: string; email: string; profile_pic: string | null };
  terapia_id?: number;
  jitsi_meet_link?: string | null; // Añadido aquí
}



export const fetchCalendarEvents = async () => {
  try {
    const response = await api.get('/calendar/events/');
    return response.data;
  } catch (error) {
    console.error('Error obteniendo eventos del calendario:', error.response?.data || error.message);
    throw error;
  }
};

export const createCalendarEvent = async (data) => {
  try {
    const response = await api.post('/calendar/events/create/', data);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    const errorMessage = err.response?.data?.error || err.message || 'Error desconocido';
    console.error('Error creando evento:', errorMessage);
    throw new Error(errorMessage);
  }
};

export const updateCalendarEvent = async (eventId: string, data: any) => {
  try {
    const response = await api.put(`/calendar/events/${eventId}/update/`, data);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    const errorMessage = err.response?.data?.error || err.message || 'Error desconocido';
    console.error('Error actualizando evento:', errorMessage);
    throw new Error(errorMessage);
  }
};

export const deleteCalendarEvent = async (eventId: string) => {
  try {
    const response = await api.delete(`/calendar/events/${eventId}/delete/`);
    return response.data;
  } catch (error) {
    console.error('Error eliminando evento:', error.response?.data || error.message);
    throw error;
  }
};

export const getJitsiMeetLink = async (eventId: string) => {
  try {
    const response = await api.get(`/calendar/events/${eventId}/jitsi-link/`);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    const errorMessage = err.response?.data?.error || err.message || 'Error desconocido';
    console.error('Error obteniendo enlace de Jitsi Meet:', errorMessage);
    throw new Error(errorMessage);
  }
};

// Eliminamos startVideoSession porque usaremos Jitsi Meet directamente




// === Funciones para Meet Integration ===



export const sendChatMessage = async (eventId: string, message: string, recipientId?: number) => {
  try {
    // Obtener información del usuario actual para asegurar que el nombre aparezca
    const userName = localStorage.getItem('userName') || 'Usuario';
    const userId = parseInt(localStorage.getItem('userId') || '0');
    
    const data: { content: string; recipient?: number; sender_name?: string } = { 
      content: message,
      sender_name: userName // Añadir el nombre del remitente explícitamente
    };
    
    if (recipientId) data.recipient = recipientId;
    
    const response = await api.post(`/meet/chat/send/${eventId}/`, data);
    console.log("Mensaje de chat enviado:", response.data);
    return response.data;
  } catch (error: unknown) {
    // Manejar cualquier error del servidor
    const err = error as { response?: { data?: any }; message?: string };
    console.error("Error enviando mensaje de chat:", err.response?.data || err.message);
    
    // Obtener información del usuario para el mensaje simulado
    const userName = localStorage.getItem('userName') || 'Usuario';
    const userId = parseInt(localStorage.getItem('userId') || '0');
    
    // Crear una respuesta simulada para que la aplicación pueda continuar
    return {
      chat_message: {
        id: Date.now(),
        sender: userId,
        sender_name: userName,
        content: message,
        timestamp: new Date().toISOString(),
        is_deleted: false
      },
      success: true
    };
  }
};

interface ChatMessage {
  id: number;
  sender: number;
  sender_name: string;
  content: string;
  timestamp: string;
  is_deleted: boolean;
}

export const getChatMessages = async (eventId: string): Promise<{ messages: ChatMessage[] }> => {
  try {
    const response = await api.get(`/meet/chat/get/${eventId}/`);
    if (process.env.NODE_ENV === 'development') {
      console.log("Mensajes de chat obtenidos:", response.data);
    }
    return response.data;
  } catch (error) {
    return handleApiError(error, 'getChatMessages');
  }
};

interface DeleteMessageResponse {
  success: boolean;
  message: string;
}

export const deleteChatMessage = async (eventId: string, messageId: number): Promise<DeleteMessageResponse> => {
  try {
    const response = await api.post(`/meet/chat/delete/${eventId}/${messageId}/`);
    if (process.env.NODE_ENV === 'development') {
      console.log("Mensaje eliminado:", response.data);
    }
    return response.data;
  } catch (error) {
    return handleApiError(error, 'deleteChatMessage');
  }
};

export const getTherapyDetails = async (eventId: string) => {
  try {
    const response = await api.get(`/meet/therapy/detail/${eventId}/`);
    console.log("Detalles de terapia obtenidos:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error obteniendo detalles de la terapia:", error.response?.data || error.message);
    throw error;
  }
};



// === Funciones de Comunidad ===
interface Author { id: number; username: string; }
interface Comment { id: number; author: Author; content: string; created_at: string; }
interface Group { id: number; name: string; }
interface Post {
  id: number;
  author: Author | null;
  content: string;
  created_at: string;
  likes: number;
  liked_by_user: boolean;
  comments_count: number;
  comments: Comment[];
  group: Group | null;
  is_saved?: boolean;
  shared_from?: number | null;
}
interface LikeResponse { id: number; likes: number; liked_by_user: boolean; }
interface ShareResponse { share_url: string; }
interface CommentResponse extends Comment { post_comments_count: number; }
interface GroupData { id: number; name: string; icon: string; members_count: number; is_member: boolean; }
interface Member { id: number; username: string; }
interface BlogData { id: number; title: string; excerpt: string; image: string; date: string; read_time: string; }
interface FeaturedContentData { id: number; title: string; type: string; icon: string; downloads: number; }
interface SaveResponse { id: number; is_saved: boolean; }
interface JoinGroupResponse { message: string; members_count: number; }
interface CreateGroupRequest { name: string; icon?: string; }
interface CreatePostRequest { content: string; group_id?: number; shared_from?: number; }

export const getPosts = async (): Promise<Post[]> => {
  try {
    const response = await api.get("/api/comunidad/posts/");
    return response.data;
  } catch (error: any) {
    console.error("Error obteniendo posts:", error.response?.data || error.message);
    throw error;
  }
};

export const getPostById = async (postId: string | number): Promise<Post> => {
  try {
    const response = await api.get(`/api/comunidad/posts/${postId}/`);
    return response.data;
  } catch (error: any) {
    console.error(`Error obteniendo post ${postId}:`, error.response?.data || error.message);
    throw error;
  }
};

export const createPost = async (postData: CreatePostRequest): Promise<Post> => {
  try {
    const response = await api.post("/api/comunidad/posts/", postData);
    return response.data;
  } catch (error: any) {
    console.error("Error creando post:", error.response?.data || error.message);
    throw error;
  }
};

export const likePost = async (postId: number): Promise<LikeResponse> => {
  try {
    const response = await api.post(`/api/comunidad/posts/${postId}/like/`);
    return response.data;
  } catch (error: any) {
    console.error("Error dando like al post:", error.response?.data || error.message);
    throw error;
  }
};

export const sharePost = async (postId: number): Promise<ShareResponse> => {
  try {
    const response = await api.post(`/api/comunidad/posts/${postId}/share/`);
    return response.data;
  } catch (error: any) {
    console.error("Error compartiendo post:", error.response?.data || error.message);
    throw error;
  }
};

export const commentPost = async (postId: number, content: string): Promise<CommentResponse> => {
  try {
    const response = await api.post(`/api/comunidad/posts/${postId}/comment/`, { content });
    return response.data;
  } catch (error: any) {
    console.error("Error comentando post:", error.response?.data || error.message);
    throw error;
  }
};

export const savePost = async (postId: number): Promise<SaveResponse> => {
  try {
    const response = await api.post(`/api/comunidad/posts/${postId}/save/`);
    return response.data;
  } catch (error: any) {
    console.error("Error guardando post:", error.response?.data || error.message);
    throw error;
  }
};

export const deletePost = async (postId: number): Promise<void> => {
  try {
    await api.delete(`/api/comunidad/posts/${postId}/`);
    console.log(`Post ${postId} eliminado exitosamente`);
  } catch (error: any) {
    const status = error.response?.status;
    const message = error.response?.data?.error || error.message || 'Error desconocido';
    console.error(`Error eliminando post ${postId} (Status: ${status}):`, message);
    if (status === 403) {
      throw new Error('No tienes permiso para eliminar este post.');
    } else if (status === 404) {
      throw new Error('El post no fue encontrado.');
    } else {
      throw new Error(`Error al eliminar el post: ${message}`);
    }
  }
};

export const getGroups = async (): Promise<GroupData[]> => {
  try {
    const response = await api.get("/api/comunidad/groups/");
    return response.data;
  } catch (error: any) {
    console.error("Error obteniendo grupos:", error.response?.data || error.message);
    throw error;
  }
};

export const createGroup = async (groupData: CreateGroupRequest): Promise<GroupData> => {
  try {
    const response = await api.post("/api/comunidad/groups/", groupData);
    return response.data;
  } catch (error: any) {
    console.error("Error creando grupo:", error.response?.data || error.message);
    throw error;
  }
};

export const joinGroup = async (groupId: string | number): Promise<JoinGroupResponse> => {
  try {
    const response = await api.post(`/api/comunidad/groups/${groupId}/join/`);
    return response.data;
  } catch (error: any) {
    console.error("Error uniéndose al grupo:", error.response?.data || error.message);
    throw error;
  }
};

export const getActiveMembers = async (): Promise<Member[]> => {
  try {
    const response = await api.get("/api/comunidad/active-members/");
    return response.data;
  } catch (error: any) {
    console.error("Error obteniendo miembros activos:", error.response?.data || error.message);
    throw error;
  }
};

export const getBlogs = async (): Promise<BlogData[]> => {
  try {
    const response = await api.get("/api/comunidad/blogs/");
    return response.data;
  } catch (error: any) {
    console.error("Error obteniendo blogs:", error.response?.data || error.message);
    throw error;
  }
};

export const getFeaturedContent = async (): Promise<FeaturedContentData[]> => {
  try {
    const response = await api.get("/api/comunidad/featured-content/");
    return response.data;
  } catch (error: any) {
    console.error("Error obteniendo contenido destacado:", error.response?.data || error.message);
    throw error;
  }
};




// === Funciones de Evaluación Inicial ===
export const getInitialAssessment = async () => {
  try {
    const response = await api.get("/api/initial-assessment/");
    console.log("Evaluación inicial obtenida:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error obteniendo evaluación inicial:", error.response?.data || error.message);
    throw error;
  }
};

export const createTherapy = async (data: { tipo: string, nombre_familia?: string, rol?: string }) => {
  try {
    console.log("Datos enviados a /api/terapia/crear/: ", data);
    const response = await api.post("/api/terapia/crear/", data);
    console.log("Terapia creada:", response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message || 'Error desconocido al crear la terapia';
    console.error("Error creando terapia:", errorMessage);
    throw new Error(errorMessage);
  }
};
export const generateInvitation = async (terapiaId: number) => {
  try {
    const response = await api.post(`/api/terapia/${terapiaId}/invitacion/`);
    console.log("Invitación generada:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error generando invitación:", error.response?.data || error.message);
    throw error;
  }
};
// Exportación adicional para compatibilidad con PublicProfile.tsx
export const generateInvitationLink = generateInvitation;

export const joinTherapy = async (data: { token: string, rol?: string }) => {
  try {
    console.log("Datos enviados a /api/terapia/unirse/: ", data);
    const response = await api.post("/api/terapia/unirse/", data);
    console.log("Unido a terapia:", response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message || 'Error desconocido al unirse a la terapia';
    console.error("Error uniéndose a terapia:", errorMessage);
    throw new Error(errorMessage);
  }
};

// ... resto del código de api.ts ...

export const fetchTherapies = async (): Promise<Therapy[]> => {
  try {
    console.log('Haciendo solicitud a /api/terapias/');
    const response = await api.get<Therapy[]>('/api/terapias/');
    console.log('Terapias recibidas:', response.data);
    return response.data || [];
  } catch (error: any) {
    console.error('Error al obtener terapias:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      url: error.config?.url,
    });
    const errorMessage = error.response?.data?.error || 'No se pudieron cargar las terapias';
    throw new Error(errorMessage);
  }
};

export const fetchTherapyDetails = async (therapyId: number): Promise<TherapyDetails> => {
  try {
    const correctUrl = `/api/terapia/${therapyId}/`;
    console.log(`Fetching details for therapy ID: ${therapyId} at ${correctUrl}`);
    const response = await api.get<TherapyDetails>(correctUrl);

    // Validar o transformar datos
    if (typeof response.data.completed_assessments_count !== 'number') {
      console.warn('completed_assessments_count no recibido o no es número, asumiendo 0');
      response.data.completed_assessments_count = 0;
    }
    if (typeof response.data.chat_habilitado !== 'boolean') {
      console.warn('chat_habilitado no recibido o no es booleano, asumiendo false');
      response.data.chat_habilitado = false;
    }
    return response.data;
  } catch (error: any) {
    console.error(`Error fetching therapy details for ID ${therapyId} at /api/terapia/${therapyId}/:`, error);
    let errorMessage = `No se pudieron cargar los detalles de la terapia ${therapyId}.`;
    if (error.response) {
      console.error('Error response data:', error.response.data);
      console.error('Error response status:', error.response.status);
      console.error('Error response headers:', error.response.headers);
      if (
        error.response.headers['content-type']?.includes('application/json') &&
        error.response.data?.error
      ) {
        errorMessage = error.response.data.error;
      } else if (error.response.status === 404) {
        errorMessage = `Error 404: La ruta /api/terapia/${therapyId}/ no fue encontrada en el servidor.`;
      } else {
        errorMessage = `Error ${error.response.status} al contactar el servidor.`;
      }
    } else if (error.request) {
      console.error('Error request:', error.request);
      errorMessage = 'No se recibió respuesta del servidor.';
    } else {
      console.error('Error message:', error.message);
      errorMessage = `Error al configurar la solicitud: ${error.message}`;
    }
    throw new Error(errorMessage);
  }
};

// Planta
export const fetchPlant = async (terapiaId: number) => {
  try {
    const response = await api.get(`/api/terapia/${terapiaId}/plant/`);
    console.log('Planta obtenida:', response.data);
    return response.data;
  } catch (error) {
    console.warn(`No se pudo obtener la planta para la terapia ${terapiaId}:`, error.response?.data || error.message);
    if (error.response?.status === 404) {
      return null; // Devolvemos null si no hay planta, para que el frontend lo maneje
    }
    throw error;
  }
};

export const carePlant = async (terapiaId: number) => {
  try {
    const response = await api.post(`/api/terapia/${terapiaId}/plant/care/`);
    console.log('Planta cuidada:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error cuidando planta:', error.response?.data || error.message);
    throw error;
  }
};

export const customizePlant = async (terapiaId: number, name: string) => {
  try {
    const response = await api.post(`/api/terapia/${terapiaId}/plant/customize/`, { name });
    console.log('Planta personalizada:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error personalizando planta:', error.response?.data || error.message);
    throw error;
  }
};


export const fetchPublicPlant = async (terapiaId: number) => {
  try {
    const response = await api.get(`/api/terapia/${terapiaId}/plant/public/`);
    console.log('Planta pública obtenida:', response.data);
    return response.data;
  } catch (error) {
    console.warn(`No se pudo obtener la planta pública para la terapia ${terapiaId}:`, error.response?.data || error.message);
    throw error;
  }
};


// --- Añade esta nueva función ---
export const selectPlant = async (terapiaId: number, plantType: string) => {
  try {
    if (!terapiaId || !plantType) {
      const error = new Error('Faltan parámetros requeridos: terapiaId y plantType son obligatorios');
      console.error('Error en selectPlant:', error.message, { terapiaId, plantType });
      throw error;
    }

    console.log('Enviando selección de planta:', { terapiaId, plantType });
    const response = await api.post(`/api/terapia/${terapiaId}/plant/`, { 
      plant_type: plantType 
    });
    
    console.log('Respuesta de selección de planta exitosa:', response.data);
    return response.data;
    
  } catch (error: any) {
    const errorDetails = {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data,
      },
    };
    
    console.error('Error detallado al seleccionar planta:', errorDetails);
    
    // Lanzar un error más descriptivo
    const errorMessage = error.response?.data?.message || 
                        error.response?.data?.detail || 
                        'Error al seleccionar la planta. Por favor, inténtalo de nuevo.';
    
    const customError = new Error(errorMessage);
    (customError as any).response = error.response;
    throw customError;
  }
};








/**
 * Sale de una terapia grupal (no individual).
 * @param terapiaId - ID de la terapia grupal.
 * @returns Promesa con el mensaje de éxito.
 */
export const leaveTherapy = async (terapiaId: number): Promise<{ message: string }> => {
  try {
    const response = await api.post(`/api/terapias/${terapiaId}/salir/`);
    return response.data;
  } catch (error) {
    throw error;
  }
};












// ... resto del código de api.ts ...
// *** NUEVO: Tipo para la respuesta de /meditation-step ***
export interface MeditationStepResponse {
  audioBlob: Blob;
  sessionId: string;
  isFinished: boolean;
}
// -------------------------------------------------------

// --- Instancia Axios para el servicio ML ---
const assistantApi = axios.create({
    baseURL: import.meta.env.VITE_ASSISTANT_API_URL || 'https://api.senti.lat',
    withCredentials: true, // O false si no necesita credenciales/cookies
    timeout: 180000, // Timeout largo por si acaso
});

// --- Instancia Axios para tu API principal de Django (Ejemplo, como la tenías) ---
// Nota: Las funciones de esta sección usan 'assistantApi', no 'apiClient'.
// 'apiClient' sería para llamar a tu backend Django principal.
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api', // Asumiendo que tienes VITE_API_BASE_URL para Django
    withCredentials: true,
});


// --- Función del Asistente General ---
export const sendAssistantAudio = async (
    audioBlob: Blob,
    userId: string,
): Promise<Blob> => {
    const formData = new FormData();
    formData.append('audio', audioBlob, `recording_${Date.now()}.wav`);
    formData.append('user_id', String(userId));
    try {
        // *** Usa assistantApi ***
        const response = await assistantApi.post('/ml/assistant', formData, {
            responseType: 'blob',
        });
        // Validaciones
        if (!(response.data instanceof Blob)) { throw new Error("Respuesta inválida del asistente (no es Blob)."); }
        if (!response.data.type.includes('audio')) { throw new Error(`Respuesta inválida del asistente (no es audio, tipo: ${response.data.type}).`); }
        if (response.data.size < 100) { console.warn("Blob de asistente pequeño:", response.data.size); }
        return response.data;
    } catch (error: unknown) {
        // Manejo de errores básico (puedes añadir el manejador genérico si prefieres)
        console.error('Error en sendAssistantAudio:', error);
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError;
            // Intentar leer error JSON del Blob si la API devuelve errores así
            if (axiosError.response?.data instanceof Blob && axiosError.response.data.type.includes('application/json')) {
                 try {
                     const errorJson = JSON.parse(await axiosError.response.data.text());
                     throw new Error(errorJson.detail || errorJson.error || `Error ${axiosError.response?.status || ''}`);
                 } catch (e) { /* Ignorar error de parseo */ }
            }
            throw new Error(axiosError.response?.data?.detail || axiosError.message || `Error ${axiosError.response?.status || ''} al contactar al asistente.`);
        }
        throw new Error(`Error inesperado enviando audio al asistente: ${error instanceof Error ? error.message : String(error)}`);
    }
};


// --- *** NUEVA FUNCIÓN PARA MEDITACIÓN CONVERSACIONAL *** ---
export const startOrContinueMeditation = async (
    userId: string,
    therapyId: number, // Se mantiene por si se usa en el futuro, pero no se envía a assistantApi ahora
    payload: { theme: string } | { sessionId: string; audioBlob?: Blob }
): Promise<MeditationStepResponse> => {

    const formData = new FormData();
    formData.append('user_id', String(userId));

    let endpoint = '/ml/meditation-step';

    if ('theme' in payload) {
        // --- INICIAR MEDITACIÓN ---
        console.log(`API: Iniciando meditación - User: ${userId}, Tema: ${payload.theme}`);
        formData.append('theme', payload.theme);
    } else if ('sessionId' in payload) {
        // --- CONTINUAR MEDITACIÓN ---
        console.log(`API: Continuando meditación - User: ${userId}, Sesión: ${payload.sessionId}`);
        formData.append('session_id', payload.sessionId);
        if (payload.audioBlob) {
            formData.append('audio', payload.audioBlob, `meditation_response_${Date.now()}.wav`);
            console.log("API: Enviando audioBlob para continuar.");
        } else {
            console.log("API: Continuando sin audioBlob (ej. 'listo').");
        }
    } else {
        // Error si el payload no coincide con ninguna de las formas esperadas
        return Promise.reject(new Error("Payload inválido para startOrContinueMeditation."));
    }

    try {
        // *** Usa assistantApi ***
        const response = await assistantApi.post(endpoint, formData, {
            responseType: 'blob',
        });

        // --- Procesar Respuesta ---
        const audioBlob = response.data;
        // *** LEER CABECERAS EN MINÚSCULAS ***
        const sessionId = response.headers['x-meditation-session-id'] as string;
        const isFinishedHeader = response.headers['x-meditation-finished'] as string;
        const isFinished = isFinishedHeader === 'true';

        console.log(`API: Respuesta meditación - Sesión Recibida: ${sessionId}, Finalizado: ${isFinished}, Blob size: ${audioBlob?.size}`);

        // --- VALIDACIONES ---
        if (!(audioBlob instanceof Blob)) { throw new Error("Respuesta inválida, no es Blob."); }
        if (!audioBlob.type.includes('audio')) {
            if (audioBlob.type.includes('application/json')) {
                 try {
                     const errorJson = JSON.parse(await audioBlob.text());
                     throw new Error(errorJson.detail || errorJson.error || "Error del servidor (respuesta JSON).");
                 } catch (e) { /* Ignorar */ }
            }
            throw new Error(`Respuesta inválida, no es audio (tipo: ${audioBlob.type}).`);
        }
        if (audioBlob.size < 100) { console.warn(`API Meditación: Blob sospechosamente pequeño: ${audioBlob.size} bytes.`); }

        // *** VALIDACIÓN CRÍTICA DEL SESSION ID ***
        if (!sessionId) {
            console.error("API Meditación: No se recibió 'x-meditation-session-id' en las cabeceras. Headers recibidos:", response.headers);
            // Devuelve un error claro indicando el problema de comunicación/configuración CORS
            throw new Error("Error: No se recibió el ID de sesión del servidor. Verifica la configuración CORS del backend (expose_headers).");
        }

        return { audioBlob, sessionId, isFinished };

    } catch (error: unknown) {
        // Manejo de errores básico (puedes añadir el manejador genérico si prefieres)
        console.error('API: Error en startOrContinueMeditation:', error);
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError;
            if (axiosError.code === 'ECONNABORTED' || axiosError.message.includes('timeout')) {
                 throw new Error(`El guía de meditación tardó demasiado en responder (límite: ${assistantApi.defaults.timeout}ms).`);
            }
            // Intentar leer error desde el cuerpo (si no es blob) o desde blob (si es json)
            let detail = `Error del servidor (${axiosError.response?.status || 'desconocido'}) al procesar meditación.`;
            if (axiosError.response?.data instanceof Blob && axiosError.response.data.type.includes('application/json')){
                 try { detail = JSON.parse(await axiosError.response.data.text()).detail || detail; } catch(e){}
            } else if (axiosError.response?.data) {
                 // Intenta acceder a detail o error si existen en la respuesta
                 detail = axiosError.response.data.detail || axiosError.response.data.error || detail;
            }
            // Si el error original ya indicaba el problema de CORS/ID, mantener ese mensaje
            if (error instanceof Error && error.message.includes("Falta el ID de sesión")) {
                throw error;
            }
            throw new Error(detail);
        }
        // Error no Axios
        throw new Error(`Error inesperado durante la meditación: ${error instanceof Error ? error.message : String(error)}`);
    }
};

//FUNCION PARA EXTRAER PSICOLOGAS 

// --- NUEVA FUNCIÓN ---
/**
 * Obtiene la lista pública de psicólogas.
 * No requiere autenticación.
 * @param {number} page - Número de página a solicitar.
 * @param {number} size - Tamaño de la página.
 * @param {string} [specialty] - Filtro opcional por especialidad (nombre).
 * @returns {Promise<PsychologistListResponse>} La respuesta con la lista de psicólogas y paginación.
 */
export const fetchPublicPsychologists = async (page = 1, size = 10, specialty?: string): Promise<PsychologistListResponse> => {
  try {
    const params: { page: number; size: number; specialty?: string } = { page, size };
    if (specialty) {
      params.specialty = specialty;
    }

    // Usamos la instancia 'api' configurada, pero este endpoint
    // debería funcionar sin token en el backend.
    // Si tienes problemas, podrías usar axios.get directamente sin el interceptor.
    const response = await api.get<PsychologistListResponse>('/api/psychologist/list/', { params });

    console.log("Public psychologist list fetched:", response.data);

    // Validación básica de la respuesta
    if (!response.data || !Array.isArray(response.data.psychologists)) {
         throw new Error("Respuesta inválida del servidor al obtener psicólogas.");
    }

    return response.data;
  } catch (error: any) {
    console.error("Error fetching public psychologists:", error.response?.data || error.message);
    // Devuelve un mensaje de error más genérico o el específico si existe
    const errorMessage = error.response?.data?.error || "No se pudo cargar la lista de psicólogas.";
    throw new Error(errorMessage);
  }
};

// (Opcional, si quieres añadir filtros)
// export const getPublicSpecialties = async (): Promise<Option[]> => { ... }
// Llama a '/api/options/specialties/' (similar a la versión autenticada pero sin auth)
// Asegúrate que SpecialtyListView en Django tenga permission_classes = [AllowAny]




/**
 * Obtiene los detalles públicos de una psicóloga específica por ID.
 * No requiere autenticación.
 * @param {number} psychologistId - El ID de la psicóloga.
 * @returns {Promise<PsychologistPublic>} Los detalles públicos de la psicóloga.
 */
export const fetchPsychologistPublicDetails = async (psychologistId: number): Promise<PsychologistPublic> => {
  try {
    // Asume un endpoint como /api/psychologist/{id}/public-details/
    // O reutiliza el de la lista si devuelve un solo objeto al filtrar por ID,
    // o un endpoint de perfil público si existe. ¡AJUSTA ESTE ENDPOINT!
    const response = await api.get<PsychologistPublic>(`/api/psychologist/${psychologistId}/public-details/`); // <-- AJUSTA ESTE ENDPOINT
    console.log(`Public details fetched for psychologist ${psychologistId}:`, response.data);

    if (!response.data || typeof response.data !== 'object') {
         throw new Error("Respuesta inválida del servidor al obtener detalles de la psicóloga.");
    }
    return response.data;
  } catch (error: any) {
    console.error(`Error fetching public details for psychologist ${psychologistId}:`, error.response?.data || error.message);
    const errorMessage = error.response?.data?.error || "No se pudo cargar la información de la psicóloga.";
    throw new Error(errorMessage);
  }
};

// === Funciones específicas para Psicóloga ===
export const fetchPsychologistDashboard = async () => {
  try {
    const response = await api.get('/api/psychologist/dashboard/');
    return response.data;
  } catch (error) {
    // Mostrar más detalles del error
    if (axios.isAxiosError(error)) {
      console.error('Error obteniendo dashboard de psicóloga:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
      });
    } else {
      console.error('Error inesperado en fetchPsychologistDashboard:', error);
    }
    throw error;
  }
};

/** // <--- Debe empezar con DOBLE asterisco
 * Obtiene los datos del perfil profesional (PsychologistProfile) de la psicóloga autenticada.
 * Asume un endpoint /api/psychologist/profile/me/ o similar. ¡AJUSTA EL ENDPOINT!
 * @returns {Promise<PsychologistProfileData>} Los datos del perfil profesional.
 */ // <--- Debe terminar así, y ser el ÚNICO cierre para este bloque
 export const getPsychologistProfile = async (): Promise<PsychologistProfileData> => {
  try {
    const response = await api.get<PsychologistProfileData>('/api/psychologist/profile/me/');
    console.log("Datos del perfil de psicóloga obtenidos:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("Error obteniendo perfil de psicóloga:", error.response?.data || error.message);
    const errorMessage = error.response?.data?.error || "No se pudo cargar el perfil profesional.";
    throw new Error(errorMessage);
  }
};




/**
 * Actualiza el perfil del usuario (Usuario) y del profesional (PsychologistProfile).
 * Acepta FormData para poder incluir la foto de perfil.
 * Asume un endpoint /api/psychologist/profile/update/ o similar que maneje PATCH/PUT con FormData. ¡AJUSTA EL ENDPOINT!
 * @param {FormData} formData - Los datos del formulario a actualizar.
 * @returns {Promise<{ updatedUser: PsychologistUserData, updatedProfile: PsychologistProfileData }>} Los datos actualizados.
 */
export const updatePsychologistProfile = async (formData: FormData): Promise<{ updatedUser: PsychologistUserData, updatedProfile: PsychologistProfileData }> => {
  try {
    // ¡IMPORTANTE! Ajusta este endpoint y el método (PATCH es común para actualizaciones parciales)
    const response = await api.patch<{ updatedUser: PsychologistUserData, updatedProfile: PsychologistProfileData }>(
        '/api/psychologist/profile/update/', // Endpoint de ejemplo
        formData
        // No es necesario 'Content-Type' header, axios lo hace con FormData
    );
    console.log("Perfil de psicóloga actualizado:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("Error actualizando perfil de psicóloga:", error.response?.data || error.message);
    // Intenta devolver errores específicos del backend
    const errorData = error.response?.data;
    let errorMessage = 'No se pudo actualizar el perfil.';
    if (typeof errorData === 'object' && errorData !== null) {
       errorMessage = errorData.error || errorData.detail || Object.values(errorData).flat().join(' ') || JSON.stringify(errorData);
    } else if (typeof errorData === 'string') {
       errorMessage = errorData;
    }
    throw new Error(errorMessage);
  }
};

/**
 * Obtiene la lista de especialidades disponibles.
 * Asume un endpoint /api/options/specialties/. ¡AJUSTA EL ENDPOINT!
 * @returns {Promise<Option[]>} Un array de objetos { id: number, name: string }.
 */
export const getSpecialties = async (): Promise<Option[]> => {
    try {
      // ¡IMPORTANTE! Ajusta este endpoint según tu configuración de urls.py
      const response = await api.get<Option[]>('/api/options/specialties/'); // Endpoint de ejemplo
      console.log("Especialidades obtenidas:", response.data);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Error obteniendo especialidades:", error.response?.data || error.message);
      // No lanzar error, devolver array vacío para que el UI no rompa
      return [];
    }
};

/**
 * Obtiene la lista de idiomas disponibles.
 * Asume un endpoint /api/options/languages/. ¡AJUSTA EL ENDPOINT!
 * @returns {Promise<Option[]>} Un array de objetos { id: number, name: string }.
 */
export const getLanguages = async (): Promise<Option[]> => {
    try {
      // ¡IMPORTANTE! Ajusta este endpoint según tu configuración de urls.py
      const response = await api.get<Option[]>('/api/options/languages/'); // Endpoint de ejemplo
      console.log("Idiomas obtenidos:", response.data);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Error obteniendo idiomas:", error.response?.data || error.message);
      // No lanzar error, devolver array vacío
      return [];
    }
};

/**
 * Obtiene la lista de pacientes asignados a la psicóloga autenticada y sus próximas citas.
 * Asume un endpoint /api/psychologist/patients/. ¡AJUSTA EL ENDPOINT Y LA ESTRUCTURA DE RESPUESTA!
 * @returns {Promise<{patients: Patient[]}>} Un objeto con la lista de pacientes.
 */
export const getPsychologistPatients = async (): Promise<{patients: Patient[]}> => {
  try {
    // ¡IMPORTANTE! Ajusta este endpoint según tu configuración de urls.py
    const response = await api.get<{patients: Patient[]}>('/api/psychologist/my-patients/'); // Endpoint de ejemplo
    console.log("Pacientes de la psicóloga obtenidos:", response.data);
    // Validar que la respuesta tenga la estructura esperada
    if (!response.data || !Array.isArray(response.data.patients)) {
        console.warn("Respuesta inesperada para pacientes, devolviendo array vacío.");
        return { patients: [] };
    }
    return response.data;
  } catch (error: any) {
    console.error("Error obteniendo pacientes de la psicóloga:", error.response?.data || error.message);
    const errorMessage = error.response?.data?.error || "No se pudieron cargar los pacientes.";
    throw new Error(errorMessage);
  }
};



// Resto de las funciones sin cambios...
export const completeMeetSession = async (eventId: string) => {
  try {
    const response = await api.post('/api/psychologist/complete-session/', { eventId });
    return response.data;
  } catch (error) {
    console.error('Error completando sesión de Meet:', error.response?.data || error.message);
    throw error;
  }
};

export const authorizeRejoin = async (eventId: string) => {
  try {
    const response = await api.post('/api/psychologist/authorize-rejoin/', { eventId });
    return response.data;
  } catch (error) {
    console.error('Error autorizando reingreso:', error.response?.data || error.message);
    throw error;
  }
};


// ...

/**
 * Obtiene los retos completados por un paciente durante una sesión específica.
 * Requiere autenticación como la psicóloga que condujo la sesión.
 * @param eventId - El ID (string) del evento de calendario (sesión).
 * @returns {Promise<UserChallenge[]>} Una lista de retos completados durante la sesión.
 */
export const fetchSessionCompletedChallenges = async (eventId: string): Promise<UserChallenge[]> => {
  if (!eventId) {
    console.error("fetchSessionCompletedChallenges: eventId es requerido.");
    // Lanza un error o devuelve array vacío según prefieras
    throw new Error("Se requiere el ID de la sesión.");
    // return [];
  }
  try {
    // Ajusta la URL para que coincida con la definida en Django (incluyendo el prefijo)
    const response = await api.get<UserChallenge[]>(`/api/psychologist/session/${eventId}/completed-challenges/`);
    console.log(`Retos completados para sesión ${eventId}:`, response.data);
    // Devuelve el array o uno vacío si no hay datos
    return Array.isArray(response.data) ? response.data : [];
  } catch (error: any) {
    console.error(`Error obteniendo retos completados para sesión ${eventId}:`, error.response?.data || error.message);
    const errorMessage = error.response?.data?.error || `No se pudieron cargar los retos completados para esta sesión.`;
    toast.error(errorMessage); // Muestra error al usuario
    // Lanza el error para que el componente pueda manejar el estado de carga/error
    throw new Error(errorMessage);
    // O devuelve array vacío: return [];
  }
};



// --- Disponibilidad ---
// --- Disponibilidad ---

export const getAvailability = async (): Promise<Availability[]> => { // <-- Abre función getAvailability
  try {
      // LLAMA A: /api/psychologist/availability/list/ (Debe coincidir con MyAvailabilityListView)
      const response = await api.get<Availability[]>('/api/psychologist/availability/list/');
      console.log("Disponibilidad obtenida:", response.data); // Log para depuración
      // Devuelve el array o uno vacío si la respuesta no es un array
      return Array.isArray(response.data) ? response.data : [];
  } catch (error: any) {
      console.error('Error obteniendo disponibilidad:', error.response?.data || error.message);
      // Lanza un error para que el componente lo maneje o muestra un toast
      const message = error.response?.data?.error || error.message || 'Error al cargar disponibilidad.';
      toast.error(`Error: ${message}`);
      return []; // Devuelve array vacío para evitar que la UI rompa
  } // <-- Cierra bloque catch
}; // <--- **¡AÑADIDA LLAVE DE CIERRE PARA getAvailability!**

export const createAvailability = async (availabilityData: { day_of_week: string; start_time: string; end_time: string }): Promise<Availability> => { // <-- Abre función createAvailability
  try {
      // LLAMA A: /api/psychologist/availability/create/ (Debe coincidir con create_psychologist_availability)
      const response = await api.post<Availability>('/api/psychologist/availability/create/', availabilityData);
      console.log("Disponibilidad creada:", response.data); // Log para depuración
      // Devuelve la nueva disponibilidad creada (asume que el backend la devuelve)
      return response.data;
  } catch (error: any) {
      console.error('Error creando disponibilidad:', error.response?.data || error.message);
      // Lanza un error con un mensaje útil
      const errorData = error.response?.data;
      let errorMessage = 'No se pudo agregar el horario.';
      if (typeof errorData === 'object' && errorData !== null) {
          // Intenta extraer errores específicos del serializer/modelo
          errorMessage = errorData.error || errorData.detail || Object.values(errorData).flat().join(' ') || JSON.stringify(errorData);
      } else if (typeof errorData === 'string') {
          errorMessage = errorData;
      }
      // Es importante RELANZAR el error para que el componente sepa que falló
      throw new Error(errorMessage);
  } // <-- Cierra bloque catch
}; // <--- **¡AÑADIDA LLAVE DE CIERRE PARA createAvailability!**

export const updateAvailability = async (
  availabilityId: number,
  data: { start_time: string; end_time: string }
): Promise<Availability> => { // <-- Abre función updateAvailability
  try {
      // LLAMA A: /api/psychologist/availability/<id>/update/ (Debe coincidir con update_psychologist_availability)
      const response = await api.put<Availability>(`/api/psychologist/availability/${availabilityId}/update/`, data);
      console.log(`Disponibilidad ${availabilityId} actualizada:`, response.data); // Log
      // Devuelve la disponibilidad actualizada
      return response.data;
  } catch (error: any) {
      console.error(`Error actualizando disponibilidad ${availabilityId}:`, error.response?.data || error.message);
      // Lanza un error con un mensaje útil
      const errorData = error.response?.data;
      let errorMessage = 'Error al actualizar el horario.';
      if (typeof errorData === 'object' && errorData !== null) {
           errorMessage = errorData.error || errorData.detail || Object.values(errorData).flat().join(' ') || JSON.stringify(errorData);
      } else if (typeof errorData === 'string') {
           errorMessage = errorData;
      }
      throw new Error(errorMessage);
  } // <-- Cierra bloque catch
}; // <--- **¡AÑADIDA LLAVE DE CIERRE PARA updateAvailability!**

export const deleteAvailability = async (availabilityId: number): Promise<void> => { // <-- Abre función deleteAvailability
  try {
      // LLAMA A: /api/psychologist/availability/<id>/delete/ (Debe coincidir con delete_psychologist_availability)
      await api.delete(`/api/psychologist/availability/${availabilityId}/delete/`);
      console.log(`Disponibilidad ${availabilityId} eliminada.`); // Log
      // No devuelve nada en caso de éxito
  } catch (error: any) {
      console.error(`Error eliminando disponibilidad ${availabilityId}:`, error.response?.data || error.message);
      // Lanza un error con un mensaje útil
      const errorData = error.response?.data;
      let errorMessage = 'Error al eliminar el horario.';
      if (typeof errorData === 'object' && errorData !== null) {
           errorMessage = errorData.error || errorData.detail || JSON.stringify(errorData);
      } else if (typeof errorData === 'string') {
           errorMessage = errorData;
      }
      throw new Error(errorMessage);
  } // <-- Cierra bloque catch
}; // 


// Interfaz Availability (asegúrate que esté definida en api.ts o en types)
export interface Availability {
id?: number; // ID es crucial para update/delete
day_of_week: string; // 'Monday', 'Tuesday', etc.
start_time: string; // 'HH:MM' o 'HH:MM:SS'
end_time: string; // 'HH:MM' o 'HH:MM:SS'
}


/// === Funciones para Chat (Actualizadas para ChatPage.tsx) ===

// Interfaz para los Mensajes del Chat (asegúrate que coincida con tu MessageSerializer)
export interface Message {
  id: number;
  terapia: number;
  usuario: string; // Cambiado de usuario_email a usuario (asumiendo que necesitas el email aquí para comparar)
  nombre_usuario: string;     // Nombre del remitente
  recipient_email?: string | null; // Email del destinatario (si es privado)
  nombre_recipient?: string | null; // Nombre del destinatario (si es privado)
  contenido: string;
  timestamp: string; // Formato ISO 8601
}
/**
 * Obtiene los mensajes (probablemente grupales) de una terapia específica.
 * Renombrada desde fetchGroupMessages para coincidir con la importación en ChatPage.tsx.
 * @param therapyId - ID de la terapia.
 * @returns Promesa con un array de mensajes.
 */
export const fetchMessages = async (therapyId: number): Promise<Message[]> => {
  try {
    // VERIFICA ESTA URL: Debe apuntar al endpoint que lista los mensajes que quieres mostrar en ChatPage.tsx (probablemente los grupales).
    const response = await api.get(`/chat/terapia/${therapyId}/mensajes/grupales/`);
    console.log(`Mensajes para Terapia ${therapyId}:`, response.data);

    // Mapeo para asegurar que los campos coincidan con la interfaz Message
    // ¡¡IMPORTANTE!! Ajusta los nombres 'usuario', 'nombre_usuario' etc.,
    // según los campos EXACTOS que devuelve tu MessageSerializer en Django.
    const messages = (Array.isArray(response.data) ? response.data : []).map((msg: any) => ({
        id: msg.id,
        terapia: msg.terapia,
        // Asume que el backend devuelve 'usuario' (con email) y 'nombre_usuario' directamente
        // Si devuelve un objeto usuario anidado, sería msg.usuario.email, msg.usuario.nombre
        usuario: msg.usuario_email || msg.usuario?.email || 'error@desconocido.com', // Necesitas el email para comparar en ChatPage.tsx
        nombre_usuario: msg.nombre_usuario || msg.usuario?.nombre || 'Usuario Desconocido',
        recipient_email: msg.recipient_email || msg.recipient?.email || null,
        nombre_recipient: msg.nombre_recipient || msg.recipient?.nombre || null,
        contenido: msg.contenido,
        timestamp: msg.timestamp,
    }));
    return messages;
  } catch (error: any) {
    const axiosError = error as AxiosError;
    console.error(`Error al cargar mensajes Terapia ${therapyId}:`, {
      message: axiosError.message,
      response: axiosError.response?.data,
      status: axiosError.response?.status,
    });
    const errorMessage = (axiosError.response?.data as any)?.error || `Error al cargar los mensajes para la terapia ${therapyId}`;
    throw new Error(errorMessage);
  }
};

/**
 * Envía un mensaje a una terapia. La lógica del backend determinará si es grupal o privado
 * basado en si se proporciona recipientId.
 * @param therapyId - ID de la terapia.
 * @param contenido - Texto del mensaje.
 * @param recipientId - (Opcional) ID del usuario destinatario para mensaje privado.
 * @returns Promesa con el mensaje recién creado.
 */
export const sendMessage = async (
    therapyId: number,
    contenido: string,
    recipientId?: number | null // ID opcional del destinatario
    ): Promise<Message> => {
  const payload: { contenido: string; recipient_id?: number | null } = { contenido };
  if (recipientId != null) {
    payload.recipient_id = recipientId;
  }

  try {
    // VERIFICA ESTA URL: Debe apuntar al endpoint que crea un nuevo mensaje.
    const response = await api.post<any>(`/chat/terapia/${therapyId}/enviar/`, payload); // Usar 'any' temporalmente para ver la respuesta real
    console.log('Mensaje enviado, respuesta:', response.data);

    // Validación y Mapeo de la respuesta para asegurar estructura de Message
    if (!response.data || typeof response.data.id !== 'number') {
         console.error("Respuesta inválida del servidor al enviar mensaje:", response.data);
         throw new Error('Respuesta inesperada del servidor al enviar mensaje.');
    }
    // ¡¡IMPORTANTE!! Ajusta los nombres según la respuesta REAL del serializer al crear.
    const sentMessage: Message = {
        id: response.data.id,
        terapia: response.data.terapia,
        usuario: response.data.usuario_email || response.data.usuario?.email || 'error@desconocido.com', // Ajusta según la respuesta real
        nombre_usuario: response.data.nombre_usuario || response.data.usuario?.nombre || 'Tú', // Ajusta según la respuesta real
        recipient_email: response.data.recipient_email || response.data.recipient?.email || null,
        nombre_recipient: response.data.nombre_recipient || response.data.recipient?.nombre || null,
        contenido: response.data.contenido,
        timestamp: response.data.timestamp,
    };
    return sentMessage;

  } catch (error: any) {
    const axiosError = error as AxiosError;
    console.error('Error al enviar mensaje:', {
      message: axiosError.message,
      response: axiosError.response?.data,
      status: axiosError.response?.status,
      payloadSent: payload,
    });
    const errorData = axiosError.response?.data as any;
    let errorMessage = 'Error al enviar el mensaje.';
    if (typeof errorData === 'object' && errorData !== null) {
       errorMessage = errorData.error || errorData.detail || Object.values(errorData).flat().join(' ') || JSON.stringify(errorData);
    } else if (typeof errorData === 'string') {
       errorMessage = errorData;
    }
    throw new Error(errorMessage);
  }
};

/**
 * Elimina un mensaje específico en una terapia.
 * @param therapyId - ID de la terapia.
 * @param messageId - ID del mensaje a eliminar.
 * @returns Promesa vacía (void).
 */
export const deleteMessage = async (therapyId: number, messageId: number): Promise<void> => {
  try {
    // VERIFICA ESTA URL: Debe apuntar al endpoint que elimina un mensaje.
    const response = await api.delete(`/chat/terapia/${therapyId}/mensajes/${messageId}/eliminar/`);
    if (response.status !== 204) {
        console.warn(`Respuesta inesperada (${response.status}) al eliminar mensaje ${messageId}`);
        if (response.status < 200 || response.status >= 300) {
            // Intenta obtener el error del cuerpo si existe (aunque sea un DELETE)
            const errorText = response.data ? JSON.stringify(response.data) : `Código ${response.status}`;
            throw new Error(`Error del servidor al eliminar: ${errorText}`);
        }
    }
    console.log(`Mensaje ${messageId} eliminado en terapia ${therapyId}`);
  } catch (error: any) {
    const axiosError = error as AxiosError;
    console.error(`Error al eliminar mensaje ${messageId} en Terapia ${therapyId}:`, {
      message: axiosError.message,
      response: axiosError.response?.data,
      status: axiosError.response?.status,
    });
    // Intenta obtener el error específico del backend
    const errorData = axiosError.response?.data as any;
    let errorMessage = 'Error al eliminar el mensaje.';
     if (axiosError.response?.status === 403) {
        errorMessage = 'No tienes permiso para eliminar este mensaje.';
     } else if (axiosError.response?.status === 404) {
        errorMessage = 'El mensaje no fue encontrado.';
     } else if (typeof errorData === 'object' && errorData !== null) {
        errorMessage = errorData.error || errorData.detail || JSON.stringify(errorData);
     } else if (typeof errorData === 'string') {
        errorMessage = errorData;
     }
    throw new Error(errorMessage);
  }
};

// --- Función necesaria para obtener detalles de la terapia (incluyendo chat_habilitado y es_lider) ---
/**
 * Obtiene los detalles completos de una terapia específica.
 * @param therapyId - ID de la terapia.
 * @returns Promesa con los detalles de la terapia.
 */


// --- (Opcional) Función para Mensajes Privados (si la necesitas en otro lugar) ---
/**
 * Obtiene los mensajes PRIVADOS entre el usuario actual y otro usuario dentro de una terapia.
 * @param therapyId - ID de la terapia.
 * @param otherUserId - ID del OTRO usuario en la conversación privada.
 * @returns Promesa con un array de mensajes privados.
 */
export const fetchPrivateMessages = async (therapyId: number, otherUserId: number): Promise<Message[]> => {
  try {
    // VERIFICA ESTA URL: Debe apuntar al endpoint de mensajes privados.
    const response = await api.get(`/chat/terapia/${therapyId}/mensajes/privados/${otherUserId}/`);
    console.log(`Mensajes privados Terapia ${therapyId} con Usuario ${otherUserId}:`, response.data);
    // Aplicar mapeo similar a fetchMessages si es necesario
    const messages = (Array.isArray(response.data) ? response.data : []).map((msg: any) => ({
        id: msg.id,
        terapia: msg.terapia,
        usuario: msg.usuario_email || msg.usuario?.email || 'error@desconocido.com',
        nombre_usuario: msg.nombre_usuario || msg.usuario?.nombre || 'Usuario Desconocido',
        recipient_email: msg.recipient_email || msg.recipient?.email || null,
        nombre_recipient: msg.nombre_recipient || msg.recipient?.nombre || null,
        contenido: msg.contenido,
        timestamp: msg.timestamp,
    }));
    return messages;
  } catch (error: any) {
    const axiosError = error as AxiosError;
    console.error(`Error al cargar mensajes privados Terapia ${therapyId} con Usuario ${otherUserId}:`, {
      message: axiosError.message,
      response: axiosError.response?.data,
      status: axiosError.response?.status,
    });
    const errorMessage = (axiosError.response?.data as any)?.error || `Error al cargar mensajes privados con usuario ${otherUserId}`;
    throw new Error(errorMessage);
  }
};


//INVITACIONES


export const fetchUserRewards = () => api.get('/api/invitations/rewards/');
export const fetchInvitedUsers = () => api.get('/api/invitations/invited-users/');
export const inviteFriend = () => api.post('/api/invitations/invite/', {});
export const acceptInvitation = (inviteCode: string) => api.post('/api/invitations/accept-invitation/', { invite_code: inviteCode });
// Exportar la instancia de api como default

// === Obtener perfil público ===
export const fetchPublicProfile = async (userId: string) => {
  try {
    const response = await api.get(`/api/profile/public/${userId}/`);
    console.log('Public profile response:', response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.detail || error.message;
    console.error('Error obteniendo perfil público:', errorMessage, error.response?.status);
    throw new Error(`Error ${error.response?.status || 'desconocido'} al obtener perfil público: ${errorMessage}`);
  }
};

// === Obtener perfil privado ===
export const fetchPrivateProfile = async () => {
  try {
    const response = await api.get('/api/profile/private/');
    console.log('Private profile response:', response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.detail || error.message;
    console.error('Error obteniendo perfil privado:', errorMessage, error.response?.status);
    throw new Error(`Error ${error.response?.status || 'desconocido'} al obtener perfil privado: ${errorMessage}`);
  }
};

// === Actualizar configuración de privacidad del perfil ===
export const updateProfileSettings = async (settings: { public_likes: boolean }) => {
  try {
    const response = await api.patch('/api/profile/settings/', settings);
    console.log('Configuración de perfil actualizada:', response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.detail || error.message;
    console.error('Error al actualizar configuración de perfil:', errorMessage, error.response?.status);
    throw new Error(`Error ${error.response?.status || 'desconocido'} al actualizar configuración: ${errorMessage}`);
  }
};

// === Eliminar un post guardado ===
export const unsavePost = async (postId: number) => {
  try {
    const response = await api.delete(`/api/comunidad/posts/${postId}/unsave/`);
    console.log('Post eliminado de guardados:', response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.detail || error.message;
    console.error('Error al eliminar post guardado:', errorMessage, error.response?.status);
    throw new Error(`Error ${error.response?.status || 'desconocido'} al eliminar post guardado: ${errorMessage}`);
  }
};

// === Actualizar datos del perfil ===


// === Subir foto de perfil ===
export const uploadProfilePic = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append('profile_pic', file);
    const response = await api.post('/api/profile/update-pic/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('Foto de perfil actualizada:', response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.detail || error.message;
    console.error('Error subiendo foto de perfil:', errorMessage, error.response?.status);
    throw new Error(`Error ${error.response?.status || 'desconocido'} al subir foto de perfil: ${errorMessage}`);
  }
};

const handleProfilePicChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  setProfilePicFile(null);
  setPreviewPic(null);

  if (!file) {
      console.log('No se seleccionó ningún archivo');
      return;
  }

  console.log('Archivo seleccionado:', file.name, file.size, file.type);

  if (file.size > 5 * 1024 * 1024) {
      toast.error('Imagen muy grande (máx 5MB).');
      e.target.value = '';
      return;
  }

  if (!file.type.startsWith('image/')) {
      toast.error('El archivo no es una imagen.');
      e.target.value = '';
      return;
  }

  console.log('Iniciando moderación de imagen');
  const isSafe = await moderateImage(file);
  if (!isSafe) {
      console.log('Moderación falló');
      e.target.value = '';
      return;
  }

  console.log('Iniciando compresión de imagen');
  try {
      const compressedFile = await compressImage(file);
      console.log('Imagen comprimida:', compressedFile.name, compressedFile.size);
      setProfilePicFile(compressedFile);
      setPreviewPic(URL.createObjectURL(compressedFile));
  } catch (error: any) {
      console.error('Error al comprimir imagen:', error);
      toast.error('Error al procesar la imagen.');
      e.target.value = '';
  }
};


// === Funciones de Notificaciones ===
export const getNotifications = async () => {
  try {
    const response = await api.get("/api/notifications/notifications/");
    console.log("Notificaciones obtenidas:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error obteniendo notificaciones:", error.response?.data || error.message);
    throw error;
  }
};

export const markNotificationAsRead = async (notificationId: number) => {
  try {
    const response = await api.post(`/api/notifications/notifications/${notificationId}/read/`);
    console.log("Notificación marcada como leída:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error marcando notificación como leída:", error.response?.data || error.message);
    throw error;
  }
};


// --- Interfaces Actualizadas ---

// Interfaz para los Tiers de Precios de Sesión
export interface SessionPricingTier {
  id: number;
  therapy_type: string;
  min_sessions: number;
  max_sessions: number | null; // Puede ser null si no hay límite superior
  price_per_session: string; // Viene como string desde el backend (Decimal)
  is_active: boolean;
}

// Interfaz para la respuesta de /pricing-options
export interface PricingOptionsResponse {
  pricing_tiers: SessionPricingTier[];
  predefined_packages: any[]; // Vacío según tu backend
  user_therapy_types: string[];
}

// Interfaz para la entrada de /calculate-price
export interface CalculatePriceInput {
  therapy_type: string;
  session_count: number;
  discount_code?: string; // Opcional
}

// Interfaz para la respuesta de /calculate-price
export interface CalculatedPrice {
  therapy_type: string;
  session_count: number;
  price_per_session: string; // Decimal como string
  base_price: string; // Decimal como string
  discount_code_provided?: string;
  discount_code_applied?: string;
  discount_percentage: string; // Decimal como string
  discount_applied_amount: string; // Decimal como string
  final_price: string; // Decimal como string
  calculation_message: string;
  discount_error_message?: string; // Mensaje si el cupón falló
}

// Interfaz para la entrada de /initiate-purchase (basado en PurchaseCreateSerializer)
export interface InitiatePurchaseInput {
  therapy_type: string;
  session_count: number;
  terapia_id?: number; // Opcional
  discount_code?: string; // Opcional
}

// Interfaz para la respuesta de /initiate-purchase (basado en InitiatePurchaseResponseSerializer)
export interface InitiatePurchaseResponse {
  purchase_id: number;
  reference_code: string;
  final_price: string; // Decimal como string
  message: string;
  base_price: string; // Decimal como string
  discount_applied: string; // Decimal como string (source='discount_applied_amount')
  discount_code_used?: string;
}

// Interfaz para representar una compra existente (basado en PurchaseReadSerializer)
export interface Purchase {
  id: number;
  user: string; // StringRelatedField
  terapia: string | null; // StringRelatedField (puede ser null)
  therapy_type_purchased: string;
  purchased_session_count: number;
  price_per_session_applied: string; // Decimal como string
  base_price: string; // Decimal como string
  discount_code: string | null; // StringRelatedField (puede ser null)
  discount_applied_amount: string; // Decimal como string
  final_price: string; // Decimal como string
  purchase_date: string; // Formato ISO Date
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled'; // Estados posibles
  get_payment_status_display: string; // Descripción legible del estado
  remaining_sessions: number;
  reference_code: string;
  transaction_id: string | null;
  payment_provider: string | null;
  error_message: string | null;
  // Añade aquí cualquier otro campo de base_fields que necesites mostrar
}


// Interfaz para Terapia (si getUserTherapies la devuelve así)
export interface Therapy {
  id: number;
  tipo: 'individual' | 'pareja' | 'familiar';
  nombre_familia?: string;
  herramientas: {
    diario?: boolean;
    progreso_personal?: boolean;
    ejercicios_pareja?: boolean;
    actividades_familiares?: boolean;
    mood_compartido?: boolean;
    // Nota: 'chat' ya no está aquí
  };
  fecha_creacion: string;
  miembros_count: number;
  limite_miembros: number;
  miembros: {
    id: number;
    nombre: string;
  }[];
  chat_habilitado?: boolean; // Opcional, para compatibilidad con fetchTherapies
}

// Interfaces para Checkout (PayU y MercadoPago) - Sin cambios aparentes
interface PayUCheckoutData {
  [key: string]: string;
}
interface PayUCheckoutInfo {
  provider: 'PAYU';
  payu_checkout_url: string;
  payu_checkout_data: PayUCheckoutData;
}
interface MercadoPagoCheckoutInfo {
  provider: 'MERCADOPAGO';
  preference_id: string;
  public_key: string;
  checkout_url: string; // Añadido basado en tu backend
}
export type CheckoutInfo = PayUCheckoutInfo | MercadoPagoCheckoutInfo;


// --- Funciones API Actualizadas ---

// 1. Obtener opciones de precios (Tiers y tipos de terapia del usuario)
export const getPricingOptions = async (): Promise<PricingOptionsResponse> => {
  try {
    const response = await api.get<PricingOptionsResponse>('/api/packages/pricing-options/');
    console.log("Pricing Options Received:", response.data); // DEBUG
    return response.data;
  } catch (error: any) {
    console.error('Error obteniendo opciones de precios:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al cargar opciones de compra.');
  }
};

// 2. Calcular precio preliminar
export const calculatePrice = async (input: CalculatePriceInput): Promise<CalculatedPrice> => {
  try {
    const response = await api.post<CalculatedPrice>('/api/packages/calculate-price/', input);
    console.log("Calculated Price:", response.data); // DEBUG
    return response.data;
  } catch (error: any) {
    console.error('Error calculando precio:', error.response?.data || error.message);
    // Intenta devolver el mensaje de error específico del backend si existe
    const backendError = error.response?.data?.error || error.response?.data?.detail;
    throw new Error(backendError || 'Error al calcular el precio.');
  }
};

// 3. Iniciar la compra (crear el registro Purchase pendiente)
export const initiatePurchase = async (input: InitiatePurchaseInput): Promise<InitiatePurchaseResponse> => {
  try {
    // Asegúrate de no enviar 'undefined' como valor, sino omitir el campo si no aplica
    const payload: any = {
        therapy_type: input.therapy_type,
        session_count: input.session_count,
    };
    if (input.terapia_id !== undefined && input.terapia_id !== null) {
        payload.terapia_id = input.terapia_id;
    }
    if (input.discount_code) {
        payload.discount_code = input.discount_code;
    }

    console.log("Initiating Purchase with payload:", payload); // DEBUG
    const response = await api.post<InitiatePurchaseResponse>('/api/packages/initiate-purchase/', payload);
    console.log("Initiate Purchase Response:", response.data); // DEBUG
    return response.data;
  } catch (error: any) {
    console.error('Error iniciando compra:', error.response?.data || error.message);
    // Intenta devolver errores específicos del serializer si existen
    const errorData = error.response?.data;
    let errorMessage = 'No se pudo iniciar la compra.';
    if (typeof errorData === 'object' && errorData !== null) {
       // Intenta extraer mensajes de error comunes
       errorMessage = errorData.error || errorData.detail || Object.values(errorData).flat().join(' ') || JSON.stringify(errorData);
    } else if (typeof errorData === 'string') {
       errorMessage = errorData;
    }
    throw new Error(errorMessage);
  }
};

// 4. Iniciar el checkout (obtener datos para la pasarela) - Sin cambios en parámetros
export const initiateCheckout = async (purchaseId: number): Promise<CheckoutInfo> => {
  try {
    console.log("Initiating Checkout for purchase ID:", purchaseId); // DEBUG
    const response = await api.post<CheckoutInfo>('/api/pagos/initiate-checkout/', {
      purchase_id: purchaseId,
    });
    console.log("Initiate Checkout Response:", response.data); // DEBUG
    // Validar que la respuesta tenga la estructura esperada
     if (!response.data || !response.data.provider ||
         (response.data.provider === 'PAYU' && (!response.data.payu_checkout_url || !response.data.payu_checkout_data)) ||
         (response.data.provider === 'MERCADOPAGO' && (!response.data.preference_id || !response.data.public_key || !response.data.checkout_url)))
      {
        console.error("Respuesta de initiateCheckout inválida:", response.data);
        throw new Error("Respuesta inesperada del servidor al iniciar el checkout.");
      }
    return response.data;
  } catch (error: any) {
    console.error('Error iniciando checkout:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.error || 'No se pudo iniciar el proceso de pago.';
    throw new Error(errorMessage);
  }
};

// 5. Obtener compras del usuario - Endpoint sin cambios, interfaz actualizada
export const getUserPurchases = async (): Promise<Purchase[]> => {
  try {
    const response = await api.get<Purchase[]>('/api/packages/my-purchases/');
    // Asegúrate de que la respuesta sea un array
    return Array.isArray(response.data) ? response.data : [];
  } catch (error: any) {
    console.error('Error obteniendo compras del usuario:', error.response?.data || error.message);
    // No lanzar error necesariamente, podría devolver array vacío si falla
    return [];
    // throw new Error(error.response?.data?.error || 'Error al obtener compras del usuario.');
  }
};

// 6. Obtener terapias del usuario - Asumiendo que este endpoint sigue siendo válido
export const getUserTherapies = async (): Promise<Therapy[]> => {
  try {
    const response = await api.get<Therapy[]>('/api/terapias/'); // Verifica este endpoint
    return Array.isArray(response.data) ? response.data : [];
  } catch (error: any) {
    console.error('Error obteniendo terapias:', error.response?.data || error.message);
    return [];
    // throw new Error(error.response?.data?.error || 'Error al obtener terapias.');
  }
};


// --- Funciones de Pago Adicionales (Sin cambios aparentes en su firma) ---

// Añadir método de pago (si aún se usa, parece menos relevante con PayU/MP checkout)
export const addPaymentMethod = async (provider: string, token: string, extraData: any = {}) => {
  try {
    const response = await api.post('/api/pagos/add-payment-method/', { provider, token, ...extraData });
    return response.data;
  } catch (error: any) {
    console.error('Error adding payment method:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al añadir método de pago.');
  }
};

// Obtener historial de pagos (modelo Payment, si aún se usa)
export const getPaymentHistory = async () => {
  try {
    const response = await api.get('/api/pagos/payment-history/');
    return response.data;
  } catch (error: any) {
    console.error('Error fetching payment history:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al obtener historial de pagos.');
  }
};

// Reembolso automático
export const refundPayment = async (transactionId: string): Promise<{ message: string }> => {
  try {
    const response = await api.post<{ message: string }>('/api/pagos/refund/', { transaction_id: transactionId });
    return response.data;
  } catch (error: any) {
    console.error('Error procesando reembolso:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al procesar el reembolso.');
  }
};

// Solicitar soporte para reembolso
export const requestRefundSupport = async (transactionId: string, message: string): Promise<{ message: string }> => {
  try {
    const response = await api.post<{ message: string }>('/api/pagos/request-refund-support/', {
      transaction_id: transactionId,
      message,
    });
    return response.data;
  } catch (error: any) {
    console.error('Error enviando solicitud de soporte:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al enviar solicitud de soporte.');
  }
};

//

// src/services/api.ts

// --- Tipos ---

export interface UserPathProgress {
  id: number;
  user: number;
  terapia: number | null;
  current_level: number;
  completed_challenges: number;
  last_level_up?: string | null;
  updated_at: string;
}


// Información básica de una terapia (ajusta según tu modelo Terapia)
export interface UserTherapy {
  id: number;
  nombre: string; // o el campo relevante
  tipo: 'individual' | 'pareja' | 'familiar';
  // otros campos si son necesarios
}

// Pregunta del Test Inicial
export interface ScreeningQuestion {
  question_id: number;
  text: string;
  categories: string[]; // Solo los nombres de las categorías
}

// Respuesta individual a una pregunta
export interface ScreeningResponse {
  question_id: number;
  score: number;
}

// Parámetros para enviar la evaluación
export interface ScreeningAssessmentParams {
  terapia: number; // ID de la terapia
  therapy_type: 'individual' | 'couple' | 'family';
  responses: ScreeningResponse[];
}

// Perfil emocional devuelto por el backend
export interface EmotionalProfileData {
   high_priority: string[];
   moderate_priority: string[];
   low_priority: string[];
}

// Resultado después de enviar la evaluación inicial
export interface ScreeningSubmitResult {
  message: string;
  assessment_id: number;
  profile: EmotionalProfileData; // El perfil calculado
}

// Categoría
export interface Category {
  id: number;
  name: string;
  description?: string;
}

// Reto
export interface Challenge {
  id: number;
  category: Category;
  title: string;
  description: string;
  instructions?: string;
  level: number;
  type: string; // 'text', 'audio', etc.
  component_frontend?: string;
  mode_collaborative: boolean;
  duration_minutes: number;
  created_at: string;
  tools: string; // 'text', 'drawing', 'photo', 'video', 'reflection', 'letter'
  reveal_after_days?: number;
}

// Ruta Emocional
export interface EmotionalPath {
  id: number;
  user: number; // ID del usuario
  terapia: number | null;
  category: Category;
  level: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Resultado de activar rutas (y asignar reto)
export interface ActivatePathsResult {
    message: string;
    paths: EmotionalPath[];
    current_level: number;
    challenge_assigned_today: boolean;
}

// Reto asignado a un usuario
export interface UserChallenge {
  id: number;
  user: number; // ID del usuario
  terapia: number | null;
  challenge: Challenge; // Objeto Challenge completo
  assigned_at: string;
  completed_at?: string | null;
  is_completed: boolean;
  collaborative_recipient?: number | null; // ID del usuario destinatario
  available_date: string; // YYYY-MM-DD
  reveal_date?: string | null; // YYYY-MM-DD
  content?: { [key: string]: any } | null; // Contenido enviado por el usuario
}

// Respuesta al obtener retos pendientes/completados
export interface UserChallengesResponse {
  // Campos para retos pendientes (igual que antes)
  daily_challenge?: UserChallenge | null;
  missed_challenges?: UserChallenge[];

  // Campos para retos completados o 'all' (AHORA paginados)
  completed_challenges?: UserChallenge[]; // Esta es la lista de resultados (antes 'results')
  count?: number;                   // Total de ítems (para 'completed' o 'all')
  next?: string | null;             // URL de la página siguiente
  previous?: string | null;         // URL de la página anterior
  total_pages?: number;             // Número total de páginas (añadido en la vista)
}

// Resultado al completar un reto
export interface CompleteChallengeResult {
  message: string;
  challenge: UserChallenge; // El UserChallenge actualizado
  level_up: boolean; // Indica si se subió de nivel
}

// Componente diario individual
export interface DailyComponent {
    id: number;
    user: number;
    terapia: number | null;
    component_type: 'diary' | 'meditation';
    completed_at: string;
    date: string; // YYYY-MM-DD
}

// Estado de los componentes diarios para hoy
export interface DailyComponentStatus {
  completed: {
    diary: boolean;
    meditation: boolean;
  };
  components: DailyComponent[];
}

// Parámetros para asignar reto colaborativo
export interface CollaborativeChallengeParams {
  terapia_id: number;
  challenge_id: number;
  recipient_email: string;
}

// Interfaz para los parámetros de la petición GET
interface FetchChallengesParams {
  terapia_id: number;
  status: 'pending' | 'completed' | 'all';
  page?: number;
  page_size?: number; // Coincide con page_size_query_param de DRF
}

// Obtener preguntas del test inicial
export const fetchScreeningQuestions = async (
  terapiaId: number,
  therapyType: 'individual' | 'couple' | 'family'
): Promise<{ questions: ScreeningQuestion[] }> => {
  try {
    const response = await api.get('/therapy/screening/assessment/', {
      params: { terapia_id: terapiaId, therapy_type: therapyType },
    });
    console.log('Preguntas obtenidas:', response.data);
    if (!response.data || !Array.isArray(response.data.questions)) {
        throw new Error('Formato de respuesta inesperado para las preguntas.');
    }
    return response.data;
  } catch (error: any) {
    console.error('Error obteniendo preguntas:', error.response?.data || error.message);
    // Manejar caso específico de "Ya completaste"
    if (error.response?.status === 400 && error.response?.data?.error?.includes('Ya completaste')) {
        throw new Error('assessment_completed'); // Lanza un error específico
    }
    throw new Error(error.response?.data?.error || 'No se pudieron cargar las preguntas.');
  }
};


// **** ¡¡AÑADE ESTA FUNCIÓN!! ****
export const fetchDailyComponentStatus = async (terapiaId: number): Promise<DailyComponentStatus> => {
  const url = '/therapy/daily-components/'; // URL del GET que DEBE existir en Django
  console.log(`API: Fetching daily component STATUS from: ${url} with terapia_id=${terapiaId}`);
  try {
    // Asume que 'api' es tu instancia de axios configurada
    const response = await api.get<DailyComponentStatus>(url, {
      params: { terapia_id: terapiaId },
    });
    console.log('API: Raw response for daily component STATUS:', response);

    // Validación de la estructura esperada
    if (
        response.data &&
        typeof response.data.completed === 'object' &&
        response.data.completed !== null &&
        typeof response.data.completed.diary === 'boolean' &&
        typeof response.data.completed.meditation === 'boolean' &&
        Array.isArray(response.data.components)
       ) {
      console.log('API: Valid daily component STATUS data received:', response.data);
      return response.data; // Devuelve los datos si la estructura es correcta
    } else {
      // Si la estructura no coincide, lanza un error
      console.error("API: Invalid response structure for daily component STATUS:", response.data);
      throw new Error('Respuesta inválida del servidor al obtener estado de componentes diarios.');
    }
  } catch (error: any) {
    // Loguea y lanza el error
    console.error('API Error fetching daily component STATUS:', error.response?.data || error.message, error);
    const errorMessage = error.response?.data?.error || error.message || 'No se pudo cargar el estado de los componentes diarios.';
    throw new Error(errorMessage);
  }
};
// **** FIN DE LA FUNCIÓN A AÑADIR ****

// Enviar el test inicial
export const submitScreeningAssessment = async (
  params: ScreeningAssessmentParams
): Promise<ScreeningSubmitResult> => { // Tipo de retorno actualizado
  try {
    if (!params.responses || params.responses.length !== 15) {
      // Esta validación también está en el componente, pero es bueno tenerla aquí
      throw new Error('Se requieren exactamente 15 respuestas.');
    }
    console.log('Enviando evaluación:', JSON.stringify(params, null, 2));
    // Asegúrate que el endpoint es correcto
    const response = await api.post('/therapy/screening/assessment/', params);
    console.log('Respuesta del servidor (submitScreeningAssessment):', response.data);
    if (!response.data || !response.data.assessment_id || !response.data.profile) {
         throw new Error('Respuesta inválida del servidor al enviar la evaluación.');
    }
    return response.data;
  } catch (error: any) {
    console.error('Error enviando evaluación:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al enviar la evaluación.');
  }
};

// NO USAR checkAssessmentStatus - Manejarlo en el fetchScreeningQuestions

// Obtener rutas emocionales activas
export const fetchEmotionalPaths = async (terapiaId?: number): Promise<EmotionalPath[]> => {
  try {
    const response = await api.get('/therapy/emotional-paths/', {
      params: terapiaId ? { terapia_id: terapiaId } : {},
    });
    console.log('Rutas emocionales obtenidas:', response.data);
    return response.data; // El backend devuelve directamente la lista
  } catch (error: any) {
    console.error('Error obteniendo rutas emocionales:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'No se pudieron cargar las rutas emocionales.');
  }
};

// Activar rutas emocionales Y ASIGNAR RETO DIARIO
export const activateEmotionalPaths = async (terapiaId: number): Promise<ActivatePathsResult> => { // Tipo de retorno actualizado
  try {
    // El backend espera terapia_id en el cuerpo para POST
    const response = await api.post('/therapy/emotional-paths/', { terapia_id: terapiaId });
    console.log('Respuesta del servidor (activateEmotionalPaths):', response.data);
     if (!response.data || typeof response.data.challenge_assigned_today === 'undefined') {
         throw new Error('Respuesta inválida del servidor al activar rutas.');
    }
    return response.data;
  } catch (error: any) {
    console.error('Error activando rutas/asignando reto:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al activar rutas emocionales.');
  }
};

// ****************************************************************
// OBTENER RETOS DEL USUARIO (MODIFICADO PARA PAGINACIÓN)
// ****************************************************************
export const fetchUserChallenges = async (
  terapiaId: number,
  status: 'pending' | 'completed' | 'all' = 'pending',
  page?: number,
  pageSize?: number
): Promise<UserChallengesResponse> => {
  // **Mejora Opcional: Validación de entrada**
  if (!terapiaId || typeof terapiaId !== 'number' || terapiaId <= 0) {
      const errorMsg = `fetchUserChallenges: terapiaId inválido o no proporcionado: ${terapiaId}`;
      console.error(errorMsg);
      throw new Error("Se requiere un ID de terapia válido.");
  }

  try {
    // Construir los parámetros con tipo
    const params: FetchChallengesParams = {
      terapia_id: terapiaId,
      status: status,
    };

    // Añadir paginación si aplica
    if (page !== undefined && (status === 'completed' || status === 'all')) {
      params.page = page;
    }
    if (pageSize !== undefined && (status === 'completed' || status === 'all')) {
      params.page_size = pageSize;
    }

    console.log(`API: Fetching challenges - Params:`, params);

    // Realizar la petición GET
    const response = await api.get<UserChallengesResponse>('/therapy/user-challenges/', { params });

    console.log(`API: Challenges received - Status: ${status}, Page: ${page ?? 'N/A'}`, response.data);

    // Validación básica de respuesta (igual que antes, es útil)
    if (status === 'pending' && (response.data.daily_challenge === undefined || response.data.missed_challenges === undefined)) {
        console.warn("API: Respuesta para status='pending' incompleta.");
    } else if ((status === 'completed' || status === 'all') && response.data.completed_challenges === undefined && response.data.results === undefined) {
        // Si el backend *definitivamente* devuelve 'completed_challenges' ahora, esta advertencia puede ser menos necesaria.
        console.warn(`API: Respuesta para status='${status}' no contiene 'completed_challenges' ni 'results'.`);
    }

    // Devolver datos
    return response.data;

  } catch (error: any) {
    // Mejorar ligeramente el mensaje de error
    const backendError = error.response?.data?.error;
    const errorMessage = backendError || error.message || `No se pudieron cargar los retos (${status}).`;
    console.error(`API Error: fetchUserChallenges (t:${terapiaId}, s:${status}, p:${page}):`, errorMessage, error.response?.data);
    throw new Error(errorMessage);
  }
};



// Completar un reto
export const completeChallenge = async (
  formData: FormData // AHORA ACEPTA FormData directamente
): Promise<CompleteChallengeResult> => {
  try {
    console.log('Completando reto con FormData:');
    // Log para depuración (no muestra contenido de archivos)
    for (let key of formData.keys()) {
        console.log(`  ${key}:`, formData.get(key));
    }

    // Enviar FormData. Axios configurará Content-Type: multipart/form-data
    const response = await api.post<CompleteChallengeResult>('/therapy/user-challenges/', formData);

    console.log('Respuesta del servidor (completeChallenge):', response.data);
    if (!response.data || !response.data.challenge || typeof response.data.level_up === 'undefined') {
        throw new Error('Respuesta inválida del servidor al completar el reto.');
    }
    return response.data;
  } catch (error: any) {
    console.error('Error en completeChallenge:', error.response?.data || error.message);
    // Intenta devolver el mensaje de error específico del backend si está disponible
    throw new Error(error.response?.data?.error || 'Error al completar el reto.');
  }
};


// src/services/api.ts

// Interfaz esperada (ajusta según tu Serializer de Django DailyComponentStatus)
export interface DailyComponentStatus {
  completed: {
    diary: boolean;
    meditation: boolean;
    // ...otros componentes si los tienes
  };
  components: any[]; // O un tipo más específico si tienes el serializador del componente individual
}


// Obtener estado de componentes diarios
export const fetchPendingUserChallenges = async (terapiaId: number): Promise<UserChallengesResponse> => { // terapiaId obligatorio
  // Cambiar URL y añadir parámetro status=pending
  const url = '/therapy/user-challenges/';
  console.log(`API: Fetching PENDING challenges from: ${url} with terapia_id=${terapiaId}`);
  try {
    const response = await api.get<UserChallengesResponse>(url, {
      params: {
          terapia_id: terapiaId,
          status: 'pending' // ¡Importante!
      },
    });
    console.log('API: Raw response for PENDING challenges:', response);

    // --- Validación AJUSTADA ---
    // Verifica que exista 'data', 'daily_challenge' (puede ser null) y 'missed_challenges' (array)
    if (
        response.data &&
        response.data.daily_challenge !== undefined && // Verificar que la clave exista (puede ser null)
        Array.isArray(response.data.missed_challenges) // Verificar que missed_challenges sea un array
       ) {
      console.log('API: Valid PENDING challenges data received:', response.data);
      return response.data; // Devuelve los datos si la estructura es correcta
    } else {
      // Si la estructura no coincide, lanza un error
      console.error("API: Invalid response structure for PENDING challenges:", response.data);
      // Aquí puedes refinar el mensaje de error si quieres
      const expectedStructure = "{ daily_challenge: UserChallenge | null, missed_challenges: UserChallenge[] }";
      throw new Error(`Respuesta inválida del servidor. Se esperaba: ${expectedStructure}, pero se recibió algo diferente.`);
    }
  } catch (error: any) {
    console.error('API Error fetching PENDING challenges:', error.response?.data || error.message, error);
    const errorMessage = error.response?.data?.error || error.message || 'No se pudieron cargar los retos pendientes.';
    throw new Error(errorMessage);
  }
};

// Completar un componente diario
export const completeDailyComponent = async (
  componentType: 'diary' | 'meditation',
  terapiaId: number // terapiaId obligatorio
): Promise<DailyComponent> => { // Devuelve solo el componente creado/actualizado
  try {
    const response = await api.post('/therapy/daily-components/', {
      component_type: componentType,
      terapia_id: terapiaId,
    });
    console.log(`Componente ${componentType} completado:`, response.data);
    if (!response.data || !response.data.component) {
         throw new Error('Respuesta inválida del servidor al completar componente.');
    }
    return response.data.component;
  } catch (error: any) {
    console.error('Error completando componente diario:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al registrar el componente diario.');
  }
};

// Asignar un reto colaborativo
export const assignCollaborativeChallenge = async (
  params: CollaborativeChallengeParams
): Promise<UserChallenge> => { // Devuelve el UserChallenge creado
  try {
    const response = await api.post('/therapy/collaborative-challenge/', params);
    console.log('Reto colaborativo asignado:', response.data);
    if (!response.data || !response.data.challenge) {
         throw new Error('Respuesta inválida del servidor al asignar reto colaborativo.');
    }
    return response.data.challenge;
  } catch (error: any) {
    console.error('Error asignando reto colaborativo:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Error al asignar reto colaborativo.');
  }
};

export const fetchUserPathProgress = async (terapiaId: number): Promise<UserPathProgress> => {
  try {
    // Asume que tienes un endpoint en el backend para esto.
    // ¡¡¡NECESITAS CREAR ESTE ENDPOINT EN DJANGO!!! (Ver ejemplo abajo)
    const response = await api.get(`/therapy/user-progress/`, {
        params: { terapia_id: terapiaId }
    });
    console.log(`Progreso obtenido para terapia ${terapiaId}:`, response.data);
    if (!response.data || typeof response.data.current_level === 'undefined') {
        throw new Error('Respuesta inválida del servidor al obtener el progreso.');
    }
    // Si el backend devuelve una lista (aunque solo sea un elemento), toma el primero.
    // Si devuelve directamente el objeto, usa response.data.
    // Ajusta según lo que devuelva tu backend.
    const progressData = Array.isArray(response.data) ? response.data[0] : response.data;
    if (!progressData) {
         throw new Error('No se encontró información de progreso para esta terapia.');
    }
    return progressData;
  } catch (error: any) {
    console.error(`Error obteniendo progreso para terapia ${terapiaId}:`, error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'No se pudo cargar la información de progreso.');
  }
};


// Tipo para la respuesta del reemplazo (devuelve el nuevo UserChallenge)
export type ReplaceChallengeResult = UserChallenge;

// ... (tus funciones API existentes: fetchUserChallenges, completeChallenge, etc.) ...

// --- Nueva función para reemplazar el reto diario ---
export const replaceDailyChallenge = async (
    terapiaId: number
): Promise<ReplaceChallengeResult> => {
    try {
        console.log(`Intentando reemplazar reto diario para Terapia ID: ${terapiaId}`);
        // El backend espera terapia_id en el cuerpo del POST
        const payload = { terapia_id: terapiaId };
        const response = await api.post<ReplaceChallengeResult>('/therapy/user-challenges/replace-daily/', payload);
        console.log('Respuesta del servidor (replaceDailyChallenge):', response.data);
        // Asumimos que el backend devuelve directamente el objeto UserChallenge si tiene éxito (status 201)
        if (!response.data || !response.data.id || !response.data.challenge) {
            throw new Error('Respuesta inválida del servidor al reemplazar el reto.');
        }
        return response.data;
    } catch (error: any) {
        console.error('Error en replaceDailyChallenge:', error.response?.data || error.message);
        // Pasar el mensaje de error específico del backend si existe
        throw new Error(error.response?.data?.error || 'Error al intentar reemplazar el reto diario.');
    }
};


// src/services/api.ts
// ... (importaciones de axios y otros tipos que ya tienes) ...

// src/services/api.ts

// ... (tu configuración de 'api' Axios y otros imports/funciones) ...

// ==========================================
// === Funciones para Spotify Wrapped ===
// ==========================================

export interface SpotifyOAuthStateResponse {
  state: string;
}

export const getSpotifyOAuthState = async (): Promise<SpotifyOAuthStateResponse> => {
  try {
    const targetPath = '/api/spotify/get-oauth-state/';
    // console.log(`API: Llamando a getSpotifyOAuthState con path: ${targetPath}`);
    const response = await api.get<SpotifyOAuthStateResponse>(targetPath); 
    
    if (!response.data || typeof response.data.state !== 'string' || response.data.state.trim() === '') {
      console.error("API: Respuesta inválida para getSpotifyOAuthState, 'state' falta o es inválido:", response.data);
      throw new Error("No se recibió un 'state' válido del servidor.");
    }
    // console.log("API: Estado OAuth de Spotify obtenido:", response.data.state);
    return response.data;
  } catch (error: any) {
    const errorMessage = error.response?.data?.error || error.message || "Error desconocido";
    console.error("API: Error obteniendo Spotify OAuth state:", { 
      message: errorMessage, status: error.response?.status,
      response: error.response?.data, requestPath: error.config?.url 
    });
    throw new Error(`No se pudo iniciar la conexión con Spotify (state): ${errorMessage}`);
  }
};

export interface AssociateSpotifyTokenPayload {
  state: string;
}

export const associateSpotifyToken = async (payload: AssociateSpotifyTokenPayload): Promise<{ message: string }> => {
  try {
    const targetPath = '/api/spotify/associate-token/';
    // console.log(`API: Llamando a associateSpotifyToken con path: ${targetPath} y payload:`, payload);
    const response = await api.post<{ message: string }>(targetPath, payload);
    // console.log("API: Token de Spotify asociado:", response.data.message);
    return response.data;
  } catch (error: any) {
    const errorMessage = error.response?.data?.error || error.message || "Error desconocido";
    console.error("API: Error asociando token de Spotify:", { 
      message: errorMessage, payloadSent: payload, status: error.response?.status,
      response: error.response?.data, requestPath: error.config?.url
    });
    throw new Error(`No se pudo completar la conexión con Spotify (asociación): ${errorMessage}`);
  }
};

// --- Interfaces para los Datos del Wrapped (Coinciden con el backend Python) ---

export interface StoryArtistData { // Para el array dentro de 'top_artists_showcase'
    name: string;                 // Nombre del artista
    image: string | null;         // URL de la imagen del artista (puede ser null si no hay)
    genres: string;               // Géneros como string unidos por coma (ej. "Pop, Rock")
}

export interface StoryGenreData {  // Para el array dentro de 'genre_spectrum'
    name: string;                 // Nombre del género (ej. "Pop Rock")
    percentage: number;           // Porcentaje de este género
}

/**
 * Representa una única "historia" en el Spotify Wrapped.
 * La estructura de esta interfaz debe coincidir exactamente con los diccionarios
 * que se añaden a la lista 'generated_stories' en la vista 'generate_wrapped_view' del backend.
 */
export interface WrappedStory {
  type: string;                 // Identificador del tipo de historia. Obligatorio.
  title: string;                // Título principal de la historia. Obligatorio.
  text: string;                 // Insight principal o texto descriptivo. Obligatorio.
  icon: string;                 // Nombre del icono (de lucide-react) para mostrar. Obligatorio.
  
  // Campos específicos para 'emotional_landscape'
  mood_description?: string;    // Descripción textual del mood general.
  
  // Campos específicos para 'top_artists_showcase'
  artists_data?: StoryArtistData[]; // Array de los artistas principales.

  // Campos para historias de canciones (ej: 'anchor_song', 'introspective_song')
  song_name?: string;
  song_artist?: string;
  song_image?: string | null;   // Puede ser null si no hay imagen.
  
  // Usado por varios tipos de historias para mostrar datos adicionales formateados
  // como un string (posiblemente con saltos de línea \n).
  // Ej: 'emotional_landscape' (stats), 'anchor_song' (mood context), 
  // 'introspective_song' (stats), 'time_machine_music' (año mediano).
  data_summary?: string; 

  // Campos específicos para 'time_machine_music'
  era_description?: string;     // Descripción textual de la época musical.

  // Campos específicos para 'genre_spectrum'
  top_genres_data?: StoryGenreData[]; // Array de los géneros principales.

  // Campos específicos para 'journey_summary_highlights'
  highlights_list?: string[];   // Lista de puntos destacados.

  // Campos específicos para 'emotional_profile'
  // 'title' de esta historia será el nombre del arquetipo.
  // 'text' de esta historia será la descripción del arquetipo.
  recommendation?: string;      // Sugerencia de Senti.

  // 'intro', 'user_reflection', 'outro', 'error_fallback' usan los campos base:
  // type, title, text, icon.
}

export interface SpotifyWrappedDataResponse {
  stories: WrappedStory[];
  // Podrías añadir un timestamp de generación si el backend lo proporcionara, ej:
  // generated_at?: string; 
}

export const fetchSpotifyWrappedData = async (): Promise<SpotifyWrappedDataResponse> => {
  try {
    const targetPath = '/api/spotify/generate-wrapped/';
    // console.log(`API: Llamando a fetchSpotifyWrappedData con path: ${targetPath}`);
    const response = await api.get<SpotifyWrappedDataResponse>(targetPath, { timeout: 120000 }); // 120 segundos de timeout
    
    if (!response.data || !Array.isArray(response.data.stories)) {
      console.error("API: Respuesta inválida para Spotify Wrapped. 'stories' no es array o falta.", response.data);
      throw new Error("Respuesta inválida al obtener tu Wrapped Psicológico.");
    }
    if (response.data.stories.length === 0) {
        // Considerar si una respuesta vacía pero válida es un error o un caso a manejar.
        // Por ahora, si el backend envía una lista vacía, se considera válido aquí,
        // el frontend podría mostrar un mensaje de "No hay datos suficientes".
        // Si el backend SIEMPRE debe devolver al menos la story de error_fallback, entonces
        // esto no debería ocurrir a menos que el error_fallback falle.
        console.warn("API: Wrapped recibido con una lista de historias vacía.");
    } else {
        // console.log("API: Wrapped recibido, número de historias:", response.data.stories.length);
    }
    return response.data;
  } catch (error: any) {
    const errorMessage = error.response?.data?.error || 
                         error.response?.data?.detail || 
                         error.message || 
                         "Error desconocido al cargar tu Wrapped.";
    console.error("API: Error obteniendo datos del Spotify Wrapped:", {
      message: errorMessage, 
      status: error.response?.status,
      response_data: error.response?.data, 
      requestPath: error.config?.url
    });

    if (error.response?.status === 401 || error.response?.status === 403) {
        throw new Error(`No tienes permiso para acceder a esta función. Por favor, verifica tu sesión e intenta de nuevo.`);
    }
    if (error.response?.status === 400 && errorMessage.includes("Token de Spotify no válido")) { // Específico para tu error de token
        throw new Error(`Tu conexión con Spotify no es válida o ha expirado. Por favor, (re)conecta tu cuenta de Spotify.`);
    }
    if (error.code === 'ECONNABORTED' || (error.response?.status && error.response.status >= 500)) { 
        throw new Error(`La generación de tu Wrapped está tardando más de lo esperado o hubo un problema en el servidor. Inténtalo de nuevo en unos momentos.`);
    }
    throw new Error(`No se pudo cargar tu Wrapped Psicológico. Razón: ${errorMessage}`);
  }
};

// ==========================================
// === Fin de Funciones para Spotify Wrapped ===
// ==========================================

export default api;