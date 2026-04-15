// src/pages/Setup/api/diagnosis.ts
import { apiClient } from '../../../services/api/client';
import { DiagnosisData } from '../components/types';

/**
 * Obtiene el diagnóstico para una terapia específica
 * @param terapiaId ID de la terapia
 * @returns Datos del diagnóstico
 */
export const getDiagnosis = async (terapiaId: number): Promise<DiagnosisData> => {
  try {
    const response = await apiClient.get<DiagnosisData>(`/api/terapia/${terapiaId}/diagnosis/`);
    return response.data;
  } catch (error: any) {
    console.error(`Error obteniendo diagnóstico para terapia ${terapiaId}:`, error);
    
    let errorMessage = 'No se pudo obtener el diagnóstico.';
    if (error.response) {
      if (error.response.status === 404) {
        errorMessage = 'No se encontró diagnóstico para esta terapia.';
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