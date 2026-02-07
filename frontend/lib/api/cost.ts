import { apiRequest } from './client';
import type { CostResponse, CostComparisonResult } from '../types/cost';

export async function getCostEstimates(): Promise<CostResponse['data']> {
  const response = await apiRequest<CostResponse>('/api/cost');
  return response.data;
}

export async function getCostComparison(quantity: number = 1) {
  const res = await apiRequest<{ success: boolean; data: CostComparisonResult }>('/api/cost/compare', {
    method: 'POST',
    body: JSON.stringify({ quantity }),
  });
  return res.data;
}
