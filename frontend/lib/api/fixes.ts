import { apiRequest } from './client';

export interface FixRequest {
  rule_id: string;
  feature_id: string;
  target_value?: number;
  current_value?: number;
}

export interface FixResponse {
  success: boolean;
  data: {
    success: boolean;
    rule_id: string;
    feature_id: string;
    message: string;
    old_value: number;
    new_value: number;
    rolled_back: boolean;
  };
  error: string | null;
}

export async function applyFix(request: FixRequest) {
  return apiRequest<FixResponse>('/api/fix', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function applyAllFixes(process: string = 'all') {
  return apiRequest<{ success: boolean; message: string; results: any[] }>('/api/fix-all', {
    method: 'POST',
    body: JSON.stringify({ process }),
  });
}
