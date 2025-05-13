export interface AssessmentQuestion {
  id: number;
  section: string;
  category: {
    id: number;
    name: string;
    description: string;
  };
  text: string;
  question_type: 'text' | 'choice' | 'scale';
  options?: string[];
  min_scale?: number;
  max_scale?: number;
  image?: string;
  allow_multiple: boolean;
  order: number;
  therapy_type: 'individual' | 'pareja' | 'familiar';
}

export interface AssessmentSection {
  id: number;
  title: string;
  description: string;
  order: number;
  therapy_type: 'individual' | 'pareja' | 'familiar';
  questions: AssessmentQuestion[];
}

export interface AssessmentResponse {
  question_id: number;
  response: string | string[] | number;
  therapy_id?: number;
  therapy_type: 'individual' | 'pareja' | 'familiar';
}

export interface StartAssessmentParams {
  responses: AssessmentResponse[];
  therapy_id?: number | null;
  therapy_type: 'individual' | 'pareja' | 'familiar';
} 