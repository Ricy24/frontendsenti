// src/pages/Setup/api/therapy.ts
import { apiClient } from '../../../services/api/client';
import { Therapy } from '../components/types';

interface CreateTherapyParams {
  tipo_terapia: 'individual' | 'pareja' | 'familiar';
  nombre_familia?: string;
  rol_familiar?: string;
}

/**
 * Crea una nueva terapia
 * @param params Parámetros para crear la terapia
 * @returns Datos de la terapia creada
 */
export const createTherapy = async (params: CreateTherapyParams): Promise<Therapy> => {
  try {
    console.log('Creando terapia con parámetros:', params);
    const response = await apiClient.post<Therapy>('/api/terapia/crear/', {
      tipo_terapia: params.tipo_terapia,
      nombre_familia: params.nombre_familia,
      rol_familiar: params.rol_familiar
    });
    console.log('Terapia creada exitosamente:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error creando terapia:', error);
    
    let errorMessage = 'No se pudo crear la terapia.';
    if (error.response) {
      if (error.response.data?.detail) {
        errorMessage += ` ${error.response.data.detail}`;
      } else {
        errorMessage += ` Código: ${error.response.status}`;
      }
    } else if (error.request) {
      errorMessage += ' No se recibió respuesta del servidor.';
    } else {
      errorMessage += ` ${error.message}`;
    }
    
    throw new Error(errorMessage);
  }
};

/**
 * Obtiene los detalles de una terapia
 * @param therapyId ID de la terapia
 * @returns Datos de la terapia
 */
export const getTherapyDetails = async (therapyId: number): Promise<Therapy> => {
  try {
    const response = await apiClient.get<Therapy>(`/api/terapia/${therapyId}/`);
    return response.data;
  } catch (error: any) {
    console.error(`Error obteniendo detalles de terapia ${therapyId}:`, error);
    
    let errorMessage = `No se pudieron cargar los detalles de la terapia ${therapyId}.`;
    if (error.response) {
      if (error.response.status === 404) {
        errorMessage = `La terapia ${therapyId} no fue encontrada.`;
      } else {
        errorMessage += ` Código: ${error.response.status}`;
      }
    } else if (error.request) {
      errorMessage += ' No se recibió respuesta del servidor.';
    } else {
      errorMessage += ` ${error.message}`;
    }
    
    throw new Error(errorMessage);
  }
};