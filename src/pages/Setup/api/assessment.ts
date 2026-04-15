// src/pages/Setup/api/assessment.ts
import { apiClient } from '../../../services/api/client';
import { DiagnosisData } from '../components/types';

interface AssessmentPayload {
  responses: {
    support_choice?: 'personal' | 'couple' | 'family';
    [key: string]: any;
  };
  [key: string]: any;
}

/**
 * Envía la evaluación inicial del usuario y recibe un diagnóstico
 * @param data Respuestas de la evaluación inicial
 * @returns Datos del diagnóstico
 */
export const submitInitialAssessment = async (data: AssessmentPayload): Promise<DiagnosisData> => {
  console.group('submitInitialAssessment - Request');
  console.log('Payload:', JSON.stringify(data, null, 2));
  
  try {
    const response = await apiClient.post<DiagnosisData>('/api/initial-assessment/', data);
    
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
      console.warn('No terapiaId found in response');
    }
    
    console.groupEnd();
    return enhancedResponse;
    
  } catch (error: any) {
    console.error('Error en submitInitialAssessment:', error);
    console.groupEnd();
    
    // Construir un mensaje de error más descriptivo
    let errorMessage = 'Error al procesar la evaluación inicial.';
    
    if (error.response) {
      console.error('Error response:', error.response);
      errorMessage += ` Código: ${error.response.status}`;
      
      if (error.response.data?.detail) {
        errorMessage += ` Detalle: ${error.response.data.detail}`;
      }
    } else if (error.request) {
      console.error('Error request:', error.request);
      errorMessage += ' No se recibió respuesta del servidor.';
    } else {
      console.error('Error message:', error.message);
      errorMessage += ` ${error.message}`;
    }
    
    throw new Error(errorMessage);
  }
};