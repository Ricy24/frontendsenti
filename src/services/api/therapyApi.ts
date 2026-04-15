import axios from 'axios';

// Función para obtener el token de autenticación del localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken') || '';
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Configuración de axios para incluir el token de autenticación
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para añadir el token de autenticación a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Unirse a una terapia usando un token de invitación
 * @param token Token de invitación
 * @returns Respuesta de la API
 */
export const joinTherapyByToken = async (token: string) => {
  try {
    const response = await api.post('/terapias/unirse/', { token });
    return response.data;
  } catch (error: any) {
    if (error.response) {
      // El servidor respondió con un código de estado fuera del rango 2xx
      throw new Error(error.response.data.error || 'Error al unirse a la terapia');
    } else if (error.request) {
      // La petición fue hecha pero no se recibió respuesta
      throw new Error('No se recibió respuesta del servidor');
    } else {
      // Algo pasó al configurar la petición que provocó un error
      throw new Error('Error al configurar la petición');
    }
  }
};

/**
 * Obtener los detalles de una terapia usando un token de invitación
 * @param token Token de invitación
 * @returns Detalles de la terapia
 */
export const getTherapyByToken = async (token: string) => {
  try {
    const response = await api.get(`/terapias/obtener-por-token/${token}/`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Error al obtener los detalles de la terapia con el token proporcionado');
  }
};

/**
 * Obtener los detalles de una terapia
 * @param therapyId ID de la terapia
 * @returns Detalles de la terapia
 */
export const getTherapyDetails = async (therapyId: string) => {
  try {
    const response = await api.get(`/terapias/${therapyId}/`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Error al obtener los detalles de la terapia');
  }
};

/**
 * Crear una nueva terapia
 * @param therapyData Datos de la terapia a crear
 * @returns Respuesta de la API con la terapia creada
 */
export const createTherapy = async (therapyData: any) => {
  try {
    const response = await api.post('/terapias/crear/', therapyData);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Error al crear la terapia');
  }
};

/**
 * Generar un enlace de invitación para una terapia
 * @param therapyId ID de la terapia
 * @returns Respuesta de la API con el enlace de invitación
 */
export const generateInvitationLink = async (therapyId: string) => {
  try {
    const response = await api.post(`/terapias/${therapyId}/generar-invitacion/`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Error al generar el enlace de invitación');
  }
};
