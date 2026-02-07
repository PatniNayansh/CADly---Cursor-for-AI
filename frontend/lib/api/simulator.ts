import { apiRequest } from './client';
import type { ProcessSwitchResult } from '../types/simulator';

export async function simulateProcessSwitch(
  fromProcess: 'fdm' | 'sla' | 'cnc' | 'injection_molding',
  toProcess: 'fdm' | 'sla' | 'cnc' | 'injection_molding'
) {
  const res = await apiRequest<{ success: boolean; data: ProcessSwitchResult }>('/api/simulate', {
    method: 'POST',
    body: JSON.stringify({ from_process: fromProcess, to_process: toProcess }),
  });
  return res.data;
}
