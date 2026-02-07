import { apiRequest } from './client';
import type { AIReviewReport } from '../types/review';

export async function startAIReview() {
  const res = await apiRequest<{ success: boolean; data: { status: string; message: string } }>('/api/review', {
    method: 'POST',
  });
  return res.data;
}
