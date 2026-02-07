'use client';

import { getModelDisplay, type ModelAssignment } from './model-selector';

export type PhaseStatus = 'pending' | 'running' | 'complete';

export interface Phase {
  id: string;
  label: string;
  modelKey: keyof ModelAssignment;
  status: PhaseStatus;
}

interface Props {
  phases: Phase[];
  models: ModelAssignment;
  progress: number;
  statusText: string;
}

export function AnalysisPhases({ phases, models, progress, statusText }: Props) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
      <h3 className="text-lg font-semibold text-white">Analysis Progress</h3>

      <div className="space-y-2">
        {phases.map((phase) => {
          const model = getModelDisplay(models[phase.modelKey]);
          return (
            <div key={phase.id} className="flex items-center gap-3 py-1">
              <span className="w-5 text-center">
                {phase.status === 'complete' && <span className="text-green-400">&#10003;</span>}
                {phase.status === 'running' && (
                  <span className="inline-block w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                )}
                {phase.status === 'pending' && <span className="text-white/20">&#9633;</span>}
              </span>
              <span className={`flex-1 text-sm ${phase.status === 'pending' ? 'text-white/40' : 'text-white'}`}>
                {phase.label}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                phase.status === 'pending'
                  ? 'border-white/10 text-white/30'
                  : 'border-white/20 text-white/70'
              }`}>
                {model.icon} {model.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-sm text-white/50 italic">{statusText}</p>
    </div>
  );
}

export const DEFAULT_PHASES: Phase[] = [
  { id: 'extraction', label: 'Geometry Extraction', modelKey: 'extraction', status: 'pending' },
  { id: 'dfm', label: 'DFM Rule Analysis', modelKey: 'dfm', status: 'pending' },
  { id: 'cost', label: 'Cost Estimation', modelKey: 'cost', status: 'pending' },
  { id: 'synthesis', label: 'Report Synthesis', modelKey: 'dfm', status: 'pending' },
];
