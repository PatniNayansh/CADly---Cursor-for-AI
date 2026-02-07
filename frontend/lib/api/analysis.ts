import { apiRequest } from './client';
import type { DFMResult } from '../types/violations';

export async function checkHealth() {
  const res = await apiRequest<{ success: boolean; data: { fusion_connected: boolean } }>('/api/health');
  return res.data.fusion_connected;
}

export async function analyzePart(process: 'all' | 'fdm' | 'sla' | 'cnc' = 'all') {
  const res = await apiRequest<{ success: boolean; data: DFMResult }>('/api/analyze', {
    method: 'POST',
    body: JSON.stringify({ process }),
  });
  return res.data;
}
