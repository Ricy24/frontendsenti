import { AssessmentSection } from '../types/assessment';

export const assessmentSections: AssessmentSection[] = [
  // Secciones para Terapia Individual
  {
    id: 1,
    title: "Estado Emocional",
    description: "Evaluación de tu estado emocional actual",
    order: 1,
    therapy_type: "individual",
    questions: [
      {
        id: 1,
        section: "Estado Emocional",
        category: {
          id: 1,
          name: "Bienestar Emocional",
          description: "Evaluación del estado emocional general"
        },
        text: "¿Cómo calificarías tu nivel de ansiedad en la última semana?",
        question_type: "scale",
        min_scale: 0,
        max_scale: 10,
        allow_multiple: false,
        order: 1,
        therapy_type: "individual"
      },
      {
        id: 2,
        section: "Estado Emocional",
        category: {
          id: 1,
          name: "Bienestar Emocional",
          description: "Evaluación del estado emocional general"
        },
        text: "¿Qué situaciones te generan más estrés?",
        question_type: "text",
        allow_multiple: false,
        order: 2,
        therapy_type: "individual"
      }
    ]
  },

  // Secciones para Terapia de Pareja
  {
    id: 2,
    title: "Comunicación en Pareja",
    description: "Evaluación de la comunicación y dinámica de pareja",
    order: 1,
    therapy_type: "pareja",
    questions: [
      {
        id: 3,
        section: "Comunicación en Pareja",
        category: {
          id: 2,
          name: "Comunicación",
          description: "Evaluación de patrones de comunicación"
        },
        text: "¿Cómo calificarías la comunicación con tu pareja?",
        question_type: "scale",
        min_scale: 0,
        max_scale: 10,
        allow_multiple: false,
        order: 1,
        therapy_type: "pareja"
      },
      {
        id: 4,
        section: "Comunicación en Pareja",
        category: {
          id: 2,
          name: "Comunicación",
          description: "Evaluación de patrones de comunicación"
        },
        text: "¿Cuáles son los temas más difíciles de discutir con tu pareja?",
        question_type: "text",
        allow_multiple: false,
        order: 2,
        therapy_type: "pareja"
      },
      {
        id: 5,
        section: "Comunicación en Pareja",
        category: {
          id: 3,
          name: "Resolución de Conflictos",
          description: "Evaluación de manejo de conflictos"
        },
        text: "¿Cómo manejan los desacuerdos?",
        question_type: "choice",
        options: [
          "Conversamos calmadamente",
          "Evitamos el tema",
          "Discutimos acaloradamente",
          "Buscamos ayuda externa"
        ],
        allow_multiple: true,
        order: 3,
        therapy_type: "pareja"
      }
    ]
  },

  // Secciones para Terapia Familiar
  {
    id: 3,
    title: "Dinámica Familiar",
    description: "Evaluación de las relaciones y comunicación familiar",
    order: 1,
    therapy_type: "familiar",
    questions: [
      {
        id: 6,
        section: "Dinámica Familiar",
        category: {
          id: 4,
          name: "Relaciones Familiares",
          description: "Evaluación de vínculos familiares"
        },
        text: "¿Cómo calificarías la comunicación en tu familia?",
        question_type: "scale",
        min_scale: 0,
        max_scale: 10,
        allow_multiple: false,
        order: 1,
        therapy_type: "familiar"
      },
      {
        id: 7,
        section: "Dinámica Familiar",
        category: {
          id: 4,
          name: "Relaciones Familiares",
          description: "Evaluación de vínculos familiares"
        },
        text: "¿Qué actividades realizan juntos como familia?",
        question_type: "text",
        allow_multiple: false,
        order: 2,
        therapy_type: "familiar"
      },
      {
        id: 8,
        section: "Dinámica Familiar",
        category: {
          id: 5,
          name: "Roles Familiares",
          description: "Evaluación de roles y responsabilidades"
        },
        text: "¿Cómo se distribuyen las responsabilidades en casa?",
        question_type: "text",
        allow_multiple: false,
        order: 3,
        therapy_type: "familiar"
      }
    ]
  }
]; 