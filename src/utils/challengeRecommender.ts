import { AssessmentResponse } from '../types/assessment';

interface ChallengeRecommendation {
  title: string;
  description: string;
  tool_type: 'write' | 'draw' | 'audio' | 'video' | 'photo' | 'chat' | 'reflect';
  is_collaborative: boolean;
  category: {
    id: number;
    name: string;
  };
}

const parejaChallenges: ChallengeRecommendation[] = [
  {
    title: "Diario de Gratitud Compartido",
    description: "Escriban juntos tres cosas que aprecian el uno del otro hoy",
    tool_type: "write",
    is_collaborative: true,
    category: { id: 1, name: "Comunicación" }
  },
  {
    title: "Dibujo Conjunto",
    description: "Creen juntos un dibujo que represente su visión de futuro como pareja",
    tool_type: "draw",
    is_collaborative: true,
    category: { id: 2, name: "Conexión Emocional" }
  },
  {
    title: "Mensaje de Voz Afectivo",
    description: "Graben un mensaje de voz expresando lo que más admiran de su pareja",
    tool_type: "audio",
    is_collaborative: false,
    category: { id: 3, name: "Expresión Emocional" }
  }
];

const familiarChallenges: ChallengeRecommendation[] = [
  {
    title: "Árbol Familiar Creativo",
    description: "Dibujen juntos un árbol familiar añadiendo cualidades positivas de cada miembro",
    tool_type: "draw",
    is_collaborative: true,
    category: { id: 4, name: "Vínculos Familiares" }
  },
  {
    title: "Carta Familiar",
    description: "Escriban una carta expresando sus deseos para la familia",
    tool_type: "write",
    is_collaborative: false,
    category: { id: 5, name: "Comunicación Familiar" }
  },
  {
    title: "Video Mensaje Familiar",
    description: "Graben un video corto compartiendo un momento especial familiar",
    tool_type: "video",
    is_collaborative: true,
    category: { id: 6, name: "Memoria Familiar" }
  }
];

const individualChallenges: ChallengeRecommendation[] = [
  {
    title: "Diario de Emociones",
    description: "Escribe sobre tus emociones más significativas del día",
    tool_type: "write",
    is_collaborative: false,
    category: { id: 7, name: "Autoconocimiento" }
  },
  {
    title: "Autorretrato Emocional",
    description: "Dibuja cómo te sientes hoy usando colores y formas",
    tool_type: "draw",
    is_collaborative: false,
    category: { id: 8, name: "Expresión Artística" }
  }
];

export const recommendChallenges = (
  responses: AssessmentResponse[],
  therapyType: 'individual' | 'pareja' | 'familiar'
): ChallengeRecommendation[] => {
  // Analizar las respuestas para determinar áreas de enfoque
  const needsWork: Set<string> = new Set();

  responses.forEach(response => {
    if (typeof response.response === 'number' && response.response < 5) {
      // Si la respuesta es numérica y menor a 5, consideramos que necesita trabajo
      needsWork.add(response.question_id.toString());
    }
  });

  // Seleccionar retos basados en el tipo de terapia y áreas que necesitan trabajo
  let availableChallenges: ChallengeRecommendation[] = [];
  switch (therapyType) {
    case 'pareja':
      availableChallenges = parejaChallenges;
      break;
    case 'familiar':
      availableChallenges = familiarChallenges;
      break;
    default:
      availableChallenges = individualChallenges;
  }

  // Priorizar retos colaborativos si hay indicadores de problemas de comunicación
  const hasCommProblems = responses.some(
    r => r.question_id === 3 && typeof r.response === 'number' && r.response < 5
  );

  return availableChallenges
    .sort((a, b) => {
      if (hasCommProblems && a.is_collaborative !== b.is_collaborative) {
        return a.is_collaborative ? -1 : 1;
      }
      return 0;
    })
    .slice(0, 3); // Devolver los 3 retos más relevantes
};

export const analyzeChallengeProgress = (
  completedChallenges: number,
  totalChallenges: number
): string => {
  const progressPercentage = (completedChallenges / totalChallenges) * 100;
  
  if (progressPercentage >= 80) {
    return "¡Excelente progreso! Estás muy comprometido con tu proceso terapéutico.";
  } else if (progressPercentage >= 50) {
    return "Buen avance. Mantén el ritmo para seguir mejorando.";
  } else {
    return "Estás dando los primeros pasos. ¡Cada pequeño esfuerzo cuenta!";
  }
}; 