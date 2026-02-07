'use client';

import { useState } from 'react';

export type ModelStrategy = 'auto' | 'speed' | 'accuracy' | 'max' | 'custom';

export interface ModelAssignment {
  extraction: string;
  dfm: string;
  cost: string;
}

const MODELS = [
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', icon: '\u26A1', provider: 'Google' },
  { id: 'claude-sonnet-4.5', name: 'Claude Sonnet 4.5', icon: '\uD83E\uDDE0', provider: 'Anthropic' },
  { id: 'claude-opus-4.5', name: 'Claude Opus 4.5', icon: '\uD83D\uDD2E', provider: 'Anthropic' },
  { id: 'gpt-4o', name: 'GPT-4o', icon: '\uD83E\uDD16', provider: 'OpenAI' },
];

const STRATEGY_PRESETS: Record<Exclude<ModelStrategy, 'custom'>, ModelAssignment> = {
  auto: { extraction: 'gemini-2.0-flash', dfm: 'claude-sonnet-4.5', cost: 'gpt-4o' },
  speed: { extraction: 'gemini-2.0-flash', dfm: 'gemini-2.0-flash', cost: 'gemini-2.0-flash' },
  accuracy: { extraction: 'claude-sonnet-4.5', dfm: 'claude-sonnet-4.5', cost: 'claude-sonnet-4.5' },
  max: { extraction: 'claude-opus-4.5', dfm: 'claude-opus-4.5', cost: 'claude-opus-4.5' },
};

const STRATEGIES = [
  { id: 'auto' as const, label: 'Auto', desc: 'Best model per task' },
  { id: 'speed' as const, label: 'Speed', desc: 'Fastest analysis' },
  { id: 'accuracy' as const, label: 'Accuracy', desc: 'Most thorough' },
  { id: 'max' as const, label: 'Max Intelligence', desc: 'Best reasoning' },
  { id: 'custom' as const, label: 'Custom', desc: 'Pick per task' },
];

interface Props {
  onModelsChange: (models: ModelAssignment) => void;
}

export function ModelSelector({ onModelsChange }: Props) {
  const [strategy, setStrategy] = useState<ModelStrategy>('auto');
  const [custom, setCustom] = useState<ModelAssignment>(STRATEGY_PRESETS.auto);

  function handleStrategyChange(s: ModelStrategy) {
    setStrategy(s);
    if (s !== 'custom') {
      onModelsChange(STRATEGY_PRESETS[s]);
    } else {
      onModelsChange(custom);
    }
  }

  function handleCustomChange(task: keyof ModelAssignment, modelId: string) {
    const updated = { ...custom, [task]: modelId };
    setCustom(updated);
    onModelsChange(updated);
  }

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-white/80">AI Model Strategy</label>
      <div className="flex flex-wrap gap-2">
        {STRATEGIES.map((s) => (
          <button
            key={s.id}
            onClick={() => handleStrategyChange(s.id)}
            className={`px-3 py-1.5 text-sm rounded-lg border transition ${
              strategy === s.id
                ? 'bg-blue-500/20 border-blue-500/50 text-blue-300'
                : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
            }`}
            title={s.desc}
          >
            {s.label}
          </button>
        ))}
      </div>

      {strategy === 'custom' && (
        <div className="grid gap-2 mt-2 p-3 rounded-lg bg-white/5 border border-white/10">
          {(['extraction', 'dfm', 'cost'] as const).map((task) => (
            <div key={task} className="flex items-center justify-between gap-3">
              <span className="text-xs text-white/60 w-28">
                {task === 'extraction' ? 'Geometry' : task === 'dfm' ? 'DFM Analysis' : 'Cost Reasoning'}
              </span>
              <select
                value={custom[task]}
                onChange={(e) => handleCustomChange(task, e.target.value)}
                className="flex-1 text-sm bg-black/50 border border-white/10 rounded px-2 py-1 text-white outline-none"
              >
                {MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.icon} {m.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function getModelDisplay(modelId: string) {
  const model = MODELS.find((m) => m.id === modelId);
  return model || { id: modelId, name: modelId, icon: '\uD83E\uDD16', provider: 'Unknown' };
}

export { MODELS, STRATEGY_PRESETS };
