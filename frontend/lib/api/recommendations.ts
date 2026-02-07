import { apiRequest } from './client';
import type { MachineRecommendation, MaterialRecommendation } from '../types/recommendations';

export async function getMachineRecommendations(process: 'fdm' | 'sla' | 'cnc' = 'fdm') {
  const res = await apiRequest<{ success: boolean; data: { machines: MachineRecommendation[]; count: number } }>(
    `/api/machines?process=${process}`
  );
  return res.data.machines;
}

export async function getMaterialRecommendations(process: 'fdm' | 'sla' | 'cnc' = 'fdm') {
  const res = await apiRequest<{ success: boolean; data: { materials: MaterialRecommendation[]; count: number } }>(
    `/api/materials?process=${process}`
  );
  return res.data.materials;
}
