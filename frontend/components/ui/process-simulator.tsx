'use client';

import { useState } from 'react';
import { simulateProcessSwitch } from '@/lib/api/simulator';
import type { ProcessSwitchResult } from '@/lib/types/simulator';
import { Badge } from './badge';

const processes = [
  { value: 'fdm', label: 'FDM (3D Printing)' },
  { value: 'sla', label: 'SLA (Resin)' },
  { value: 'cnc', label: 'CNC Milling' },
  { value: 'injection_molding', label: 'Injection Molding' },
] as const;

export function ProcessSimulator() {
  const [fromProcess, setFromProcess] = useState<'fdm' | 'sla' | 'cnc' | 'injection_molding'>('cnc');
  const [toProcess, setToProcess] = useState<'fdm' | 'sla' | 'cnc' | 'injection_molding'>('fdm');
  const [result, setResult] = useState<ProcessSwitchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSimulate = async () => {
    setIsLoading(true);
    try {
      const data = await simulateProcessSwitch(fromProcess, toProcess);
      setResult(data);
    } catch (error) {
      console.error('Simulation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Process Switch Simulator</h2>
        <p className="text-white/60">
          See what happens when you switch manufacturing processes
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="text-sm text-white/60 mb-2 block">Current Process</label>
          <select
            value={fromProcess}
            onChange={(e) => setFromProcess(e.target.value as any)}
            className="w-full rounded-md border border-white/10 bg-black/30 p-3 text-white outline-none"
          >
            {processes.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center items-center">
          <span className="text-2xl text-white/40">→</span>
        </div>

        <div>
          <label className="text-sm text-white/60 mb-2 block">Target Process</label>
          <select
            value={toProcess}
            onChange={(e) => setToProcess(e.target.value as any)}
            className="w-full rounded-md border border-white/10 bg-black/30 p-3 text-white outline-none"
          >
            {processes.filter((p) => p.value !== fromProcess).map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={handleSimulate}
        disabled={isLoading}
        className="w-full rounded-md border border-blue-500 text-blue-500 bg-blue-500/10 px-5 py-3 transition hover:bg-blue-500/20 disabled:opacity-50"
      >
        {isLoading ? 'Simulating...' : 'Simulate Switch'}
      </button>

      {result && (
        <div className="space-y-4 mt-6">
          {/* Cost Delta */}
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-medium">Cost Impact</span>
              <span
                className={`text-2xl font-bold ${
                  result.cost_delta_usd < 0 ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {result.cost_delta_usd < 0 ? '-' : '+'}$
                {Math.abs(result.cost_delta_usd).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Violations Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4 text-center">
              <div className="text-3xl font-bold text-green-500">
                {result.removed_violations.length}
              </div>
              <div className="text-sm text-white/60 mt-1">Resolved</div>
            </div>
            <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-center">
              <div className="text-3xl font-bold text-red-500">
                {result.new_violations.length}
              </div>
              <div className="text-sm text-white/60 mt-1">New Issues</div>
            </div>
            <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4 text-center">
              <div className="text-3xl font-bold text-yellow-500">
                {result.persistent_violations.length}
              </div>
              <div className="text-sm text-white/60 mt-1">Persistent</div>
            </div>
          </div>

          {/* Redesign Steps */}
          {result.redesign_steps.length > 0 && (
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <h3 className="text-lg font-semibold mb-3">Redesign Roadmap</h3>
              <div className="space-y-2">
                {result.redesign_steps.map((step) => (
                  <div key={step.step_number} className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center text-xs font-bold">
                      {step.step_number}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm">{step.description}</div>
                      <div className="text-xs text-white/40 mt-1">
                        ~{step.estimated_time_minutes} min
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comparison */}
          {result.comparison && (
            <div className="rounded-lg border border-white/10 bg-white/5 p-4 space-y-3">
              <h3 className="text-lg font-semibold">Analysis</h3>
              <p className="text-sm text-white/80">{result.comparison.summary}</p>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-green-500 font-semibold mb-2">PROS</div>
                  <ul className="space-y-1">
                    {result.comparison.pros.map((pro, i) => (
                      <li key={i} className="text-sm text-white/70 flex gap-2">
                        <span className="text-green-500">+</span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs text-red-500 font-semibold mb-2">CONS</div>
                  <ul className="space-y-1">
                    {result.comparison.cons.map((con, i) => (
                      <li key={i} className="text-sm text-white/70 flex gap-2">
                        <span className="text-red-500">-</span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <div className="text-xs text-white/60 mb-1">RECOMMENDATION</div>
                <div className="text-sm font-medium">{result.comparison.recommendation}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
