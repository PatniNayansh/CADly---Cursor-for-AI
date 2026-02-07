'use client';

import { useQuery } from '@tanstack/react-query';
import { checkHealth } from '../api/analysis';

export function useConnection() {
  return useQuery({
    queryKey: ['fusion-connection'],
    queryFn: checkHealth,
    refetchInterval: 5000,
    retry: false,
  });
}
