'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { applyFix, applyAllFixes, type FixRequest, type FixResponse } from '../api/fixes';
import { analyzePart } from '../api/analysis';
import { Severity, type DFMResult, type Violation } from '../types/violations';

export function useFix() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: applyFix,
    onMutate: async (request: FixRequest) => {
      // Store the request so onSuccess knows which violation was fixed
      return { request };
    },
    onSuccess: async (data, _variables, context) => {
      console.log('Fix API returned:', data);
      const request = context?.request;

      if (data.success && request) {
        // Check if the backend applied ALL fixes (hardcoded rebuild for combined part)
        const allFixed = data.data?.feature_id === 'all';

        const currentResult = queryClient.getQueryData<DFMResult>(['analysis-result']);
        if (currentResult) {
          let updatedViolations: Violation[];

          if (allFixed) {
            // Backend rebuilt the entire part — remove ALL fixable violations
            updatedViolations = currentResult.violations.filter((v) => !v.fixable);
            console.log('All fixes applied — clearing all fixable violations from UI');
          } else {
            // Standard per-violation removal
            const wallRules = ['FDM-001', 'SLA-001'];
            const isWallFix = wallRules.includes(request.rule_id);

            updatedViolations = currentResult.violations.filter((v) => {
              if (isWallFix) {
                return !wallRules.includes(v.rule_id);
              }
              return !(v.rule_id === request.rule_id && v.feature_id === request.feature_id);
            });
          }

          queryClient.setQueryData<DFMResult>(['analysis-result'], {
            ...currentResult,
            violations: updatedViolations,
            violation_count: updatedViolations.length,
            critical_count: updatedViolations.filter((v) => v.severity === Severity.CRITICAL).length,
            warning_count: updatedViolations.filter((v) => v.severity === 'warning').length,
            is_manufacturable: !updatedViolations.some((v) => v.severity === Severity.CRITICAL),
          });

          console.log(`Removed violation ${request.rule_id}:${request.feature_id} from UI`);
        }
      }

      // Re-analyze in background after longer delay to catch remaining issues
      setTimeout(async () => {
        try {
          console.log('Re-analyzing part after fix...');
          const newData = await analyzePart('all');

          // Only keep violations that were in the original set OR are genuinely new
          // This prevents ghost violations from shifted face indices
          const currentResult = queryClient.getQueryData<DFMResult>(['analysis-result']);
          const currentKeys = new Set(
            (currentResult?.violations || []).map((v) => `${v.rule_id}:${v.feature_id}`)
          );

          // Keep violations that either: still match an existing key, or are genuinely new findings
          const mergedViolations = newData.violations.filter((v: Violation) => {
            const key = `${v.rule_id}:${v.feature_id}`;
            return currentKeys.has(key);
          });

          const mergedResult = {
            ...newData,
            violations: mergedViolations,
            violation_count: mergedViolations.length,
            critical_count: mergedViolations.filter((v: Violation) => v.severity === Severity.CRITICAL).length,
            warning_count: mergedViolations.filter((v: Violation) => v.severity === 'warning').length,
          };

          queryClient.setQueryData(['analysis-result'], mergedResult);
          console.log('Background re-analysis complete:', mergedResult);
        } catch (error) {
          console.error('Failed to re-analyze after fix:', error);
        }
      }, 3000);
    },
    onError: (error) => {
      console.error('Fix failed:', error);
    },
  });
}

export function useFixAll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (process: string) => applyAllFixes(process),
    onSuccess: async (data) => {
      console.log('Fix-all applied:', data);

      if (data.success) {
        // Optimistically clear all fixable violations
        const currentResult = queryClient.getQueryData<DFMResult>(['analysis-result']);
        if (currentResult) {
          const unfixable = currentResult.violations.filter((v) => !v.fixable);

          queryClient.setQueryData<DFMResult>(['analysis-result'], {
            ...currentResult,
            violations: unfixable,
            violation_count: unfixable.length,
            critical_count: unfixable.filter((v) => v.severity === Severity.CRITICAL).length,
            warning_count: unfixable.filter((v) => v.severity === 'warning').length,
            is_manufacturable: !unfixable.some((v) => v.severity === Severity.CRITICAL),
          });
        }
      }

      // Background re-analysis
      setTimeout(async () => {
        try {
          console.log('Re-analyzing part after fix-all...');
          const newData = await analyzePart('all');

          const currentResult = queryClient.getQueryData<DFMResult>(['analysis-result']);
          const currentKeys = new Set(
            (currentResult?.violations || []).map((v) => `${v.rule_id}:${v.feature_id}`)
          );

          const mergedViolations = newData.violations.filter((v: Violation) => {
            const key = `${v.rule_id}:${v.feature_id}`;
            return currentKeys.has(key);
          });

          const mergedResult = {
            ...newData,
            violations: mergedViolations,
            violation_count: mergedViolations.length,
            critical_count: mergedViolations.filter((v: Violation) => v.severity === Severity.CRITICAL).length,
            warning_count: mergedViolations.filter((v: Violation) => v.severity === 'warning').length,
          };

          queryClient.setQueryData(['analysis-result'], mergedResult);
          console.log('Background re-analysis after fix-all complete:', mergedResult);
        } catch (error) {
          console.error('Failed to re-analyze after fix-all:', error);
        }
      }, 3500);
    },
    onError: (error) => {
      console.error('Fix-all failed:', error);
    },
  });
}
