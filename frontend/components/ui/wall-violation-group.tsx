'use client';

import { Badge } from './badge';
import { useFix } from '@/lib/hooks/use-fixes';
import type { Violation } from '@/lib/types/violations';

export function WallViolationGroup({ violations }: { violations: Violation[] }) {
  const { mutate: fix, isPending } = useFix();

  if (violations.length === 0) return null;

  // Use the worst (thinnest) wall as the representative
  const thinnest = violations.reduce((min, v) =>
    v.current_value < min.current_value ? v : min
  );
  const hasFixable = violations.some((v) => v.fixable);
  const severity = thinnest.severity;
  const ruleId = thinnest.rule_id;

  const handleFixAll = () => {
    // Fix the first one - since they all come from the same shell feature,
    // fixing one fixes all walls
    fix({
      rule_id: thinnest.rule_id,
      feature_id: thinnest.feature_id,
      target_value: thinnest.required_value,
      current_value: thinnest.current_value,
    });
  };

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <Badge severity={severity} />
          <span className="text-xs font-mono text-white/60">{ruleId}</span>
          <span className="px-2 py-0.5 rounded bg-white/10 text-xs text-white/60">
            {violations.length} walls
          </span>
        </div>
        {hasFixable && (
          <button
            onClick={handleFixAll}
            disabled={isPending}
            className="px-3 py-1 text-sm bg-green-500/10 text-green-300 rounded border border-green-500/20 hover:bg-green-500/20 disabled:opacity-50"
          >
            {isPending ? 'Fixing...' : 'Fix All Walls'}
          </button>
        )}
      </div>
      <p className="text-white mb-2">
        {violations.length} thin walls detected — minimum thickness {thinnest.current_value.toFixed(1)}mm (requires {thinnest.required_value.toFixed(1)}mm)
      </p>
      <div className="text-sm text-white/60">
        <div>Thinnest wall: {thinnest.current_value.toFixed(2)}mm</div>
        <div>Required: {thinnest.required_value.toFixed(2)}mm</div>
      </div>
    </div>
  );
}
