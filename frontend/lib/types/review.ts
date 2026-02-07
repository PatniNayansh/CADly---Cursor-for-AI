export interface SpecialistOpinion {
  specialist: 'cnc_expert' | 'fdm_expert' | 'materials_engineer' | 'cost_optimizer';
  assessment: string;
  concerns: string[];
  recommendations: string[];
  rating: number; // 0-10
}

export interface AIReviewReport {
  specialists: SpecialistOpinion[];
  synthesis: {
    overall_rating: number; // 0-10
    primary_concerns: string[];
    recommended_actions: string[];
    optimal_process: string;
    estimated_improvement_percent: number;
  };
  timestamp: string;
}

export interface WebSocketMessage {
  type: 'status' | 'result' | 'error';
  event?: string;
  data?: any;
  message?: string;
  progress?: number;
}
