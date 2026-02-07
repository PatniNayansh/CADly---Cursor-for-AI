'use client';

import { Badge } from './badge';
import { useFix } from '@/lib/hooks/use-fixes';
import type { Violation } from '@/lib/types/violations';

export function ViolationCard({ violation }: { violation: Violation }) {
  const { mutate: fix, isPending } = useFix();

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <Badge severity={violation.severity} />
          <span className="text-xs font-mono text-white/60">{violation.rule_id}</span>
        </div>
        {violation.fixable && (
          <button
            onClick={() => fix({
              rule_id: violation.rule_id,
              feature_id: violation.feature_id,
              target_value: violation.required_value,
              current_value: violation.current_value,
            })}
            disabled={isPending}
            className="px-3 py-1 text-sm bg-green-500/10 text-green-300 rounded border border-green-500/20 hover:bg-green-500/20 disabled:opacity-50"
          >
            {isPending ? 'Fixing...' : 'Auto-Fix'}
          </button>
        )}
      </div>
      <p className="text-white mb-2">{violation.message}</p>
      <div className="text-sm text-white/60">
        <div>Current: {violation.current_value.toFixed(2)}mm</div>
        <div>Required: {violation.required_value.toFixed(2)}mm</div>
      </div>
    </div>
  );
}
