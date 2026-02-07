import { getModelDisplay, type ModelAssignment } from './model-selector';
import type { DFMResult } from '@/lib/types/violations';

interface Props {
  result: DFMResult;
  models?: ModelAssignment;
  analysisTime?: number;
}

export function AnalysisSummary({ result, models, analysisTime }: Props) {
  const uniqueModels = models
    ? [...new Set(Object.values(models))].map((id) => getModelDisplay(id))
    : [];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <div className="text-3xl font-bold text-white">{result.violation_count}</div>
          <div className="text-sm text-white/60">Total Issues</div>
        </div>
        <div>
          <div className="text-3xl font-bold text-red-400">{result.critical_count}</div>
          <div className="text-sm text-white/60">Critical</div>
        </div>
        <div>
          <div className="text-3xl font-bold text-yellow-400">{result.warning_count}</div>
          <div className="text-sm text-white/60">Warnings</div>
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-white/10">
        <div className={`text-lg font-semibold ${result.is_manufacturable ? 'text-green-400' : 'text-red-400'}`}>
          {result.is_manufacturable ? '\u2713 Manufacturable' : '\u2717 Not Manufacturable'}
        </div>
        {result.recommended_process && (
          <div className="text-sm text-white/60 mt-1">
            Recommended: {result.recommended_process.toUpperCase()}
          </div>
        )}
      </div>

      {/* Powered by Dedalus Labs footer */}
      {uniqueModels.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/40">
          <span>
            Orchestrated by <span className="text-blue-400">Dedalus Labs</span>
          </span>
          <span className="flex items-center gap-2">
            {uniqueModels.map((m) => (
              <span key={m.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                {m.icon} {m.name}
              </span>
            ))}
            {analysisTime ? <span>| {(analysisTime / 1000).toFixed(1)}s</span> : null}
          </span>
        </div>
      )}
    </div>
  );
}
