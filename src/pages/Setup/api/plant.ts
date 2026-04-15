// src/pages/Setup/api/plant.ts
import { apiClient } from '../../../services/api/client';

/**
 * Selecciona un tipo de planta para una terapia
 * @param terapiaId ID de la terapia
 * @param plantType Tipo de planta seleccionada
 * @param plantName Nombre personalizado para la planta (opcional)
 * @returns Datos de la planta creada
 */
export const selectPlant = async (terapiaId: number, plantType: string, plantName?: string) => {
  try {
    if (!terapiaId || !plantType) {
      const error = new Error('Faltan parámetros requeridos: terapiaId y plantType son obligatorios');
      console.error('Error en selectPlant:', error.message, { terapiaId, plantType });
      throw error;
    }

    console.log('Enviando selección de planta:', { terapiaId, plantType, plantName });
    
    // Preparar el payload con o sin nombre personalizado
    const payload: { plant_type: string; name?: string } = { plant_type: plantType };
    
    // Si se proporciona un nombre, añadirlo al payload
    if (plantName) {
      payload.name = plantName;
    }
    
    const response = await apiClient.post(`/api/terapia/${terapiaId}/plant/`, payload);
    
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
 * Obtiene los datos de la planta para una terapia
 * @param terapiaId ID de la terapia
 * @returns Datos de la planta o null si no existe
 */
export const fetchPlant = async (terapiaId: number) => {
  try {
    const response = await apiClient.get(`/api/terapia/${terapiaId}/plant/`);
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

/**
 * Personaliza el nombre de una planta existente
 * @param terapiaId ID de la terapia
 * @param name Nuevo nombre para la planta
 * @returns Datos actualizados de la planta
 */
export const customizePlant = async (terapiaId: number, name: string) => {
  try {
    const response = await apiClient.post(`/api/terapia/${terapiaId}/plant/customize/`, { name });
    console.log('Planta personalizada:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error personalizando planta:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Registra el cuidado diario de la planta
 * @param terapiaId ID de la terapia
 * @returns Datos actualizados de la planta
 */
export const carePlant = async (terapiaId: number) => {
  try {
    const response = await apiClient.post(`/api/terapia/${terapiaId}/plant/care/`);
    console.log('Planta cuidada:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error cuidando planta:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Obtiene los datos públicos de la planta para compartir
 * @param terapiaId ID de la terapia
 * @returns Datos públicos de la planta
 */
export const fetchPublicPlant = async (terapiaId: number) => {
  try {
    const response = await apiClient.get(`/api/terapia/${terapiaId}/plant/public/`);
    console.log('Planta pública obtenida:', response.data);
    return response.data;
  } catch (error) {
    console.warn(`No se pudo obtener la planta pública para la terapia ${terapiaId}:`, error.response?.data || error.message);
    throw error;
  }
};