import { apiRequest } from './client';
import type { SustainabilityReport } from '../types/sustainability';

export async function getSustainabilityReport() {
  const res = await apiRequest<{ success: boolean; data: SustainabilityReport }>('/api/sustainability');
  return res.data;
}
