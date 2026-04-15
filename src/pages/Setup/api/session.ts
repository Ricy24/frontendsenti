// src/pages/Setup/api/session.ts
import { apiClient } from '../../../services/api/client';
import { AvailabilityResponse, ScheduleResponse } from '../components/types';

/**
 * Obtiene la disponibilidad de los psicólogos para agendar una sesión
 * @param date Fecha para la cual se busca disponibilidad (formato YYYY-MM-DD)
 * @returns Lista de slots disponibles con psicólogos
 */
export const getPsychologistAvailability = async (date: string) => {
  try {
    const response = await apiClient.get(`/api/availability/?date=${date}`);
    return response.data;
  } catch (error: any) {
    console.error('Error obteniendo disponibilidad:', error);
    
    let errorMessage = 'No se pudo obtener la disponibilidad de psicólogos.';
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
 * Agenda una sesión con un psicólogo
 * @param terapiaId ID de la terapia
 * @param psychologistId ID del psicólogo
 * @param date Fecha de la sesión (formato YYYY-MM-DD)
 * @param time Hora de la sesión (formato HH:MM)
 * @returns Datos de la sesión agendada
 */
export const createCalendarEvent = async (
  terapiaId: number,
  psychologistId: number,
  date: string,
  time: string
): Promise<ScheduleResponse> => {
  try {
    const payload = {
      terapia_id: terapiaId,
      psychologist_id: psychologistId,
      date,
      time
    };
    
    console.log('Agendando sesión con payload:', payload);
    const response = await apiClient.post<ScheduleResponse>('/api/calendar/events/', payload);
    console.log('Sesión agendada exitosamente:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error agendando sesión:', error);
    
    let errorMessage = 'No se pudo agendar la sesión.';
    if (error.response) {
      if (error.response.data?.detail) {
        errorMessage += ` ${error.response.data.detail}`;
      } else if (error.response.data?.message) {
        errorMessage += ` ${error.response.data.message}`;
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
 * Agenda una cita directamente
 * @param appointmentData Datos de la cita
 * @returns Datos de la cita agendada
 */
export const scheduleAppointment = async (appointmentData: any) => {
  try {
    const response = await apiClient.post('/dashboard/appointments/', appointmentData);
    return response.data;
  } catch (error) {
    console.error('Error agendando consulta:', error.response?.data || error.message);
    throw error;
  }
};