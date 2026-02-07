'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { analyzePart } from '../api/analysis';

export function useAnalysis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (process: 'all' | 'fdm' | 'sla' | 'cnc') => analyzePart(process),
    onSuccess: (data) => {
      queryClient.setQueryData(['analysis-result'], data);
    },
  });
}
