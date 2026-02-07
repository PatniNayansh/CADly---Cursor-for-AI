'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMachineRecommendations, getMaterialRecommendations } from '@/lib/api/recommendations';

export function RecommendationsPanel() {
  const [selectedProcess, setSelectedProcess] = useState<'fdm' | 'sla' | 'cnc'>('fdm');

  const { data: machines, isLoading: machinesLoading } = useQuery({
    queryKey: ['machines', selectedProcess],
    queryFn: () => getMachineRecommendations(selectedProcess),
  });

  const { data: materials, isLoading: materialsLoading } = useQuery({
    queryKey: ['materials', selectedProcess],
    queryFn: () => getMaterialRecommendations(selectedProcess),
  });

  const getFitBadgeColor = (fits: boolean) => {
    return fits
      ? 'bg-green-500/20 text-green-500 border-green-500/30'
      : 'bg-red-500/20 text-red-500 border-red-500/30';
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Machine & Material Recommendations</h2>
        <p className="text-white/60">Find the best equipment and materials for your part</p>
      </div>

      {/* Process Selector */}
      <div className="flex gap-2">
        {(['fdm', 'sla', 'cnc'] as const).map((process) => (
          <button
            key={process}
            onClick={() => setSelectedProcess(process)}
            className={`px-4 py-2 rounded-lg transition ${
              selectedProcess === process
                ? 'bg-blue-500 text-white'
                : 'bg-white/5 text-white/60 hover:bg-white/10'
            }`}
          >
            {process.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Machines */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Recommended Machines</h3>
        {machinesLoading ? (
          <div className="text-white/40">Loading machines...</div>
        ) : machines && machines.length > 0 ? (
          <div className="space-y-3">
            {machines.slice(0, 3).map((rec) => (
              <div
                key={rec.machine.id}
                className="rounded-lg border border-white/10 bg-white/5 p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold">{rec.machine.name}</div>
                    <div className="text-sm text-white/60">{rec.machine.manufacturer}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-500">
                      ${rec.machine.price_usd.toLocaleString()}
                    </div>
                    <div className="text-xs text-white/60 mt-1">
                      Score: {rec.score.toFixed(1)}/10
                    </div>
                    <div
                      className={`text-xs px-2 py-1 rounded border mt-1 ${getFitBadgeColor(
                        rec.fits_part
                      )}`}
                    >
                      {rec.fits_part ? '✓ Fits' : '✗ Too Small'}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-white/60">
                  Build Volume: {rec.machine.build_volume.x} × {rec.machine.build_volume.y} ×{' '}
                  {rec.machine.build_volume.z} mm | Tolerance: ±{rec.machine.tolerance_mm}mm
                </div>

                {rec.machine.best_for && rec.machine.best_for.length > 0 && (
                  <div className="text-xs">
                    <div className="text-white/60 mb-1">Best For:</div>
                    <div className="flex flex-wrap gap-1">
                      {rec.machine.best_for.map((use, i) => (
                        <span key={i} className="px-2 py-1 rounded bg-blue-500/10 text-blue-500">
                          {use}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {rec.reasons.length > 0 && (
                  <div className="text-sm space-y-1">
                    {rec.reasons.slice(0, 2).map((reason, i) => (
                      <div key={i} className="flex gap-2 text-white/70">
                        <span className="text-green-500">✓</span>
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                )}

                {rec.warnings.length > 0 && (
                  <div className="text-sm space-y-1">
                    {rec.warnings.map((warning, i) => (
                      <div key={i} className="flex gap-2 text-yellow-500">
                        <span>⚠</span>
                        <span>{warning}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-white/40">No machines found</div>
        )}
      </div>

      {/* Materials */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Recommended Materials</h3>
        {materialsLoading ? (
          <div className="text-white/40">Loading materials...</div>
        ) : materials && materials.length > 0 ? (
          <div className="space-y-3">
            {materials.slice(0, 4).map((rec) => (
              <div
                key={rec.material.id}
                className="rounded-lg border border-white/10 bg-white/5 p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold">{rec.material.name}</div>
                    <div className="text-sm text-white/60 capitalize">{rec.material.category}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-blue-500 font-bold">
                      {rec.score.toFixed(1)}/10
                    </div>
                    {rec.material.properties.cost_per_kg_usd && (
                      <div className="text-xs text-white/60 mt-1">
                        ${rec.material.properties.cost_per_kg_usd}/kg
                      </div>
                    )}
                  </div>
                </div>

                {rec.highlights && rec.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {rec.highlights.map((highlight, i) => (
                      <span key={i} className="text-xs px-2 py-1 rounded bg-green-500/10 text-green-500">
                        {highlight}
                      </span>
                    ))}
                  </div>
                )}

                {rec.spider_chart && (
                  <div className="grid grid-cols-5 gap-2 text-center text-xs">
                    <div>
                      <div className="h-12 bg-white/5 rounded flex items-end justify-center overflow-hidden">
                        <div
                          className="bg-blue-500 w-full rounded"
                          style={{ height: `${Math.min(rec.spider_chart.strength * 10, 100)}%` }}
                        />
                      </div>
                      <div className="text-white/60 mt-1">Strength</div>
                    </div>
                    <div>
                      <div className="h-12 bg-white/5 rounded flex items-end justify-center overflow-hidden">
                        <div
                          className="bg-orange-500 w-full rounded"
                          style={{ height: `${Math.min(rec.spider_chart.heat_resistance * 10, 100)}%` }}
                        />
                      </div>
                      <div className="text-white/60 mt-1">Heat</div>
                    </div>
                    <div>
                      <div className="h-12 bg-white/5 rounded flex items-end justify-center overflow-hidden">
                        <div
                          className="bg-purple-500 w-full rounded"
                          style={{ height: `${Math.min(rec.spider_chart.flexibility * 10, 100)}%` }}
                        />
                      </div>
                      <div className="text-white/60 mt-1">Flex</div>
                    </div>
                    <div>
                      <div className="h-12 bg-white/5 rounded flex items-end justify-center overflow-hidden">
                        <div
                          className="bg-green-500 w-full rounded"
                          style={{ height: `${Math.min(rec.spider_chart.cost * 10, 100)}%` }}
                        />
                      </div>
                      <div className="text-white/60 mt-1">Cost</div>
                    </div>
                    <div>
                      <div className="h-12 bg-white/5 rounded flex items-end justify-center overflow-hidden">
                        <div
                          className="bg-yellow-500 w-full rounded"
                          style={{ height: `${Math.min(rec.spider_chart.machinability * 10, 100)}%` }}
                        />
                      </div>
                      <div className="text-white/60 mt-1">Machine</div>
                    </div>
                  </div>
                )}

                {rec.material.advantages && rec.material.advantages.length > 0 && (
                  <div className="text-sm space-y-1">
                    <div className="text-xs text-green-500 font-semibold">Advantages:</div>
                    {rec.material.advantages.slice(0, 2).map((adv, i) => (
                      <div key={i} className="flex gap-2 text-white/70">
                        <span className="text-green-500">+</span>
                        <span>{adv}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-white/40">No materials found</div>
        )}
      </div>
    </div>
  );
}
