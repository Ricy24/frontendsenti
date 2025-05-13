export interface PsychologicalTest {
  id: number;
  title: string;
  description: string;
  test_type: 'anxiety' | 'depression' | 'personality';
  questions?: TestQuestion[];
}

export interface TestQuestion {
  id: number;
  text: string;
  options: TestOption[];
}

export interface TestOption {
  id: number;
  text: string;
  value: number;
}

export interface TestResult {
  success: boolean;
  result: {
    total_score: number;
    recommendations: string;
    analysis: any;
  };
  progress: {
    improvement: number;
    current_score: number;
  };
}
