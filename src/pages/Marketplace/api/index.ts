// src/pages/Marketplace/api/index.ts

import { apiClient } from '../../../services/api/client'; // Importamos el cliente base
import { PsychologistListItem, PsychologistDetail, PaginatedResponse } from '../types'; // Importamos tipos locales

/**
 * Obtiene la lista pública y paginada de psicólogos.
 * @param page - El número de página a solicitar.
 * @param search - Un término de búsqueda opcional.
 * @returns Una promesa con la lista de psicólogos.
 */
export const fetchPsychologists = async (page = 1, search = ''): Promise<PaginatedResponse<PsychologistListItem>> => {
  try {
    const response = await apiClient.get<PaginatedResponse<PsychologistListItem>>('/api/marketplace/psychologists/', {
      params: {
        page,
        search,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching psychologists:", error);
    // Podrías lanzar un error más específico si lo deseas
    throw new Error("No se pudo cargar la lista de psicólogos.");
  }
};

/**
 * Obtiene el perfil público y detallado de un psicólogo específico.
 * @param userId - El ID del psicólogo a buscar.
 * @returns Una promesa con los detalles del perfil del psicólogo.
 */
export const fetchPsychologistDetails = async (userId: number | string): Promise<PsychologistDetail> => {
  try {
    const response = await apiClient.get<PsychologistDetail>(`/api/marketplace/psychologists/${userId}/`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching psychologist details for user ${userId}:`, error);
    throw new Error("No se pudo cargar el perfil del psicólogo.");
  }
};