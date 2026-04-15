// src/components/calendar/api.ts
import { apiClient } from '../../services/api/client';
import { selectPlant as selectPlantOriginal } from '../../pages/Setup/api/plant';

// Re-exportar la función selectPlant desde la nueva estructura
export const selectPlant = selectPlantOriginal;

// Otras funciones específicas para el componente calendar pueden ser agregadas aquí