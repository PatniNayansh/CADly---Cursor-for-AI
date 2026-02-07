'use client';

import { useState } from 'react';
import { ViolationCard } from './violation-card';
import { WallViolationGroup } from './wall-violation-group';
import { useFixAll } from '@/lib/hooks/use-fixes';
import { getModelDisplay, type ModelAssignment } from './model-selector';
import { Severity, type Violation } from '@/lib/types/violations';

type ProcessFilter = 'all' | 'fdm' | 'cnc' | 'sla';

const PROCESS_PREFIXES: Record<ProcessFilter, string[] | null> = {
  all: null,
  fdm: ['FDM-', 'GEN-'],
  cnc: ['CNC-', 'GEN-'],
  sla: ['SLA-', 'GEN-'],
};

const PROCESS_BUTTONS: { id: ProcessFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'fdm', label: 'FDM' },
  { id: 'cnc', label: 'CNC' },
  { id: 'sla', label: 'SLA' },
];

function filterByProcess(violations: Violation[], process: ProcessFilter): Violation[] {
  const prefixes = PROCESS_PREFIXES[process];
  if (!prefixes) return violations;
  return violations.filter((v) => prefixes.some((p) => v.rule_id.startsWith(p)));
}

interface Props {
  violations: Violation[];
  models?: ModelAssignment;
}

export function ViolationList({ violations, models }: Props) {
  const [process, setProcess] = useState<ProcessFilter>('all');
  const { mutate: fixAll, isPending: fixAllPending } = useFixAll();

  const filtered = filterByProcess(violations, process);

  if (violations.length === 0) {
    const verifiedModel = models ? getModelDisplay(models.dfm) : null;
    return (
      <div className="text-center py-12 rounded-xl border border-green-500/20 bg-green-500/5">
        <div className="text-4xl mb-3 text-green-400">&#10003;</div>
        <p className="text-xl font-semibold text-green-300">No Manufacturing Issues Found!</p>
        <p className="text-white/50 mt-1">This part meets all DFM requirements. Ready to manufacture.</p>
        {verifiedModel && (
          <p className="text-xs text-white/30 mt-3">
            Verified by {verifiedModel.icon} {verifiedModel.name} via Dedalus Labs
          </p>
        )}
      </div>
    );
  }

  // Group wall violations from filtered set
  const wallViolations = filtered.filter(
    (v) => v.rule_id === 'FDM-001' || v.rule_id === 'SLA-001'
  );
  const otherViolations = filtered.filter(
    (v) => v.rule_id !== 'FDM-001' && v.rule_id !== 'SLA-001'
  );

  const allItems: Array<{ type: 'wall-group'; violations: Violation[] } | { type: 'single'; violation: Violation }> = [];
  if (wallViolations.length > 0) {
    allItems.push({ type: 'wall-group', violations: wallViolations });
  }
  for (const v of otherViolations) {
    allItems.push({ type: 'single', violation: v });
  }

  function getSeverity(item: (typeof allItems)[number]): Severity {
    if (item.type === 'wall-group') return item.violations[0].severity;
    return item.violation.severity;
  }

  const critical = allItems.filter((i) => getSeverity(i) === Severity.CRITICAL);
  const warnings = allItems.filter((i) => getSeverity(i) === Severity.WARNING);
  const suggestions = allItems.filter((i) => getSeverity(i) === Severity.SUGGESTION);

  const dfmModel = models ? getModelDisplay(models.dfm) : null;
  const hasFixable = filtered.some((v) => v.fixable);

  return (
    <div className="space-y-4">
      {/* Process Filter Bar */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-white/50">Show violations for:</span>
        <div className="flex gap-1.5">
          {PROCESS_BUTTONS.map((btn) => (
            <button
              key={btn.id}
              onClick={() => setProcess(btn.id)}
              className={`px-3 py-1 text-sm rounded-lg border transition ${
                process === btn.id
                  ? 'bg-blue-500/20 border-blue-500/50 text-blue-300'
                  : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-white/30 ml-auto">
          {filtered.length} of {violations.length} issues
        </span>
      </div>

      {/* Tri-column layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SeverityColumn label="Critical" color="red" items={critical} model={dfmModel} />
        <SeverityColumn label="Warnings" color="yellow" items={warnings} model={dfmModel} />
        <SeverityColumn label="Suggestions" color="blue" items={suggestions} model={dfmModel} />
      </div>

      {/* Fix All button */}
      {hasFixable && (
        <div className="flex gap-3 justify-end pt-2">
          <button
            onClick={() => fixAll('all')}
            disabled={fixAllPending}
            className="px-4 py-2 text-sm bg-green-500/10 text-green-300 rounded-lg border border-green-500/20 hover:bg-green-500/20 disabled:opacity-50 transition"
          >
            {fixAllPending ? 'Fixing...' : 'Fix All'}
          </button>
        </div>
      )}
    </div>
  );
}

function SeverityColumn({
  label,
  color,
  items,
  model,
}: {
  label: string;
  color: 'red' | 'yellow' | 'blue';
  items: Array<{ type: 'wall-group'; violations: Violation[] } | { type: 'single'; violation: Violation }>;
  model: ReturnType<typeof getModelDisplay> | null;
}) {
  const borderColor = color === 'red' ? 'border-t-red-500' : color === 'yellow' ? 'border-t-yellow-500' : 'border-t-blue-500';
  const badgeBg = color === 'red' ? 'bg-red-500/20 text-red-400' : color === 'yellow' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400';

  return (
    <div className={`rounded-xl border border-white/10 bg-white/[0.03] ${borderColor} border-t-2 min-h-[200px] flex flex-col`}>
      <div className="flex items-center gap-2 p-4 pb-3">
        <h3 className="text-sm font-semibold text-white/80">{label}</h3>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${badgeBg}`}>
          {items.length}
        </span>
      </div>

      <div className="flex-1 px-3 pb-3 space-y-2">
        {items.length === 0 ? (
          <div className="text-center py-8 text-white/30">
            <span className="text-green-400 text-lg">&#10003;</span>
            <p className="text-xs mt-1">No {label.toLowerCase()}</p>
          </div>
        ) : (
          items.map((item, i) => (
            <div key={i}>
              {item.type === 'wall-group' ? (
                <WallViolationGroup violations={item.violations} />
              ) : (
                <ViolationCard violation={item.violation} />
              )}
              {model && (
                <div className="mt-1 mb-2 text-[10px] text-white/30 pl-1">
                  {model.icon} {model.name}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
