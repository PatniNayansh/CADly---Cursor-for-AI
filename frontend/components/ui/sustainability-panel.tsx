'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSustainabilityReport } from '@/lib/api/sustainability';

export function SustainabilityPanel() {
  const { data: report, isLoading, refetch } = useQuery({
    queryKey: ['sustainability'],
    queryFn: getSustainabilityReport,
    enabled: false,
  });

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-green-500';
      case 'B': return 'text-blue-500';
      case 'C': return 'text-yellow-500';
      case 'D': return 'text-orange-500';
      case 'F': return 'text-red-500';
      default: return 'text-white';
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Sustainability Report</h2>
          <p className="text-white/60 text-sm">Environmental impact by manufacturing process</p>
        </div>
        {!report && (
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg bg-green-500/20 text-green-500 border border-green-500/30 hover:bg-green-500/30 transition disabled:opacity-50"
          >
            {isLoading ? 'Loading...' : 'Generate Report'}
          </button>
        )}
      </div>

      {report && (
        <div className="space-y-6">
          {/* Greenest Process */}
          <div className="p-6 rounded-lg bg-gradient-to-br from-green-500/10 to-blue-500/10 border border-green-500/20">
            <div className="text-sm text-green-500 mb-2">🌱 GREENEST PROCESS</div>
            <div className="text-2xl font-bold mb-2">{report.greenest_process}</div>
            <div className="text-sm text-white/80">{report.recommendation}</div>
          </div>

          {/* Green Scores */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Green Score by Process</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {report.green_scores.map((score) => (
                <div
                  key={score.process}
                  className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{score.process}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{score.score}</span>
                      <span className={`text-xl font-bold ${getGradeColor(score.grade)}`}>
                        {score.grade}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-white/70">{score.explanation}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="text-white/60">Waste</div>
                      <div className="font-semibold">{score.waste_score.toFixed(1)}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-white/60">Carbon</div>
                      <div className="font-semibold">{score.carbon_score.toFixed(1)}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-white/60">Recycle</div>
                      <div className="font-semibold">{score.recyclability_score.toFixed(1)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Carbon Footprint */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Carbon Footprint (kg CO₂)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {report.carbon.map((carbon) => (
                <div
                  key={carbon.process}
                  className="p-4 rounded-lg bg-white/5 border border-white/10 text-center"
                >
                  <div className="text-xs text-white/60 mb-1">{carbon.process}</div>
                  <div className="text-2xl font-bold text-orange-500">
                    {carbon.carbon_kg.toFixed(2)}
                  </div>
                  <div className="text-xs text-white/60 mt-1">
                    {carbon.energy_kwh.toFixed(2)} kWh
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Material Waste */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Material Waste</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {report.waste.map((waste) => (
                <div
                  key={waste.process}
                  className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{waste.process}</span>
                    <span className="text-xl font-bold text-yellow-500">
                      {waste.waste_percent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="flex justify-between text-white/60">
                      <span>Waste:</span>
                      <span>{waste.waste_grams.toFixed(1)}g ({waste.waste_cm3.toFixed(2)} cm³)</span>
                    </div>
                    <div className="flex justify-between text-white/60">
                      <span>Raw material:</span>
                      <span>{waste.raw_material_cm3.toFixed(2)} cm³</span>
                    </div>
                    {waste.breakdown.waste_equivalency && (
                      <div className="text-white/50 italic mt-2">
                        {waste.breakdown.waste_equivalency}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Savings Tips */}
          {report.savings_tips.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">💡 Optimization Tips</h3>
              <div className="space-y-2">
                {report.savings_tips.map((tip, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20 space-y-1"
                  >
                    <div className="text-sm font-semibold text-blue-500">
                      {tip.from} → {tip.to}
                    </div>
                    <div className="text-sm text-white/80">{tip.message}</div>
                    <div className="text-xs text-white/60 italic">{tip.carbon_equivalency}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
