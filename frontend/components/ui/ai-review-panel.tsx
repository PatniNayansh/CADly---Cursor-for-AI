'use client';

import { useState, useEffect } from 'react';
import { startAIReview } from '@/lib/api/review';
import type { AIReviewReport } from '@/lib/types/review';

export function AIReviewPanel() {
  const [isRunning, setIsRunning] = useState(false);
  const [report, setReport] = useState<AIReviewReport | null>(null);
  const [status, setStatus] = useState('');

  const handleStartReview = async () => {
    setIsRunning(true);
    setStatus('Starting AI design review...');
    try {
      await startAIReview();
      setStatus('AI agents are analyzing your design. Results will appear shortly...');
    } catch (error) {
      console.error('Failed to start review:', error);
      setStatus('Failed to start review');
      setIsRunning(false);
    }
  };

  // WebSocket listener would be added here
  useEffect(() => {
    // TODO: Connect to WebSocket and listen for 'ai_review' event
    // For now, this is a placeholder
  }, []);

  const getSpecialistIcon = (specialist: string) => {
    switch (specialist) {
      case 'cnc_expert':
        return '🔧';
      case 'fdm_expert':
        return '🖨️';
      case 'materials_engineer':
        return '⚗️';
      case 'cost_optimizer':
        return '💰';
      default:
        return '🤖';
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 8) return 'text-green-500';
    if (rating >= 6) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">AI Design Review Board</h2>
          <p className="text-white/60 text-sm">4 specialist agents analyze your design</p>
        </div>
        {!report && (
          <button
            onClick={handleStartReview}
            disabled={isRunning}
            className="px-4 py-2 rounded-lg bg-purple-500/20 text-purple-500 border border-purple-500/30 hover:bg-purple-500/30 transition disabled:opacity-50"
          >
            {isRunning ? 'Running...' : 'Run Review'}
          </button>
        )}
      </div>

      {status && !report && (
        <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20 text-sm text-white/80">
          {status}
        </div>
      )}

      {report && (
        <div className="space-y-4">
          {/* Overall Rating */}
          {report.synthesis && (
            <div className="p-6 rounded-lg bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-purple-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">Overall Rating</span>
                <span className={`text-4xl font-bold ${getRatingColor(report.synthesis.overall_rating)}`}>
                  {report.synthesis.overall_rating}/10
                </span>
              </div>
              <div className="text-sm text-white/80">
                Optimal Process: <span className="font-semibold text-blue-500">{report.synthesis.optimal_process}</span>
              </div>
              {report.synthesis.estimated_improvement_percent > 0 && (
                <div className="text-sm text-green-500">
                  Potential improvement: +{report.synthesis.estimated_improvement_percent}%
                </div>
              )}
            </div>
          )}

          {/* Primary Concerns */}
          {report.synthesis && report.synthesis.primary_concerns.length > 0 && (
            <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/20">
              <div className="text-sm font-semibold text-red-500 mb-2">⚠️ Primary Concerns</div>
              <ul className="space-y-1">
                {report.synthesis.primary_concerns.map((concern, i) => (
                  <li key={i} className="text-sm text-white/80">
                    • {concern}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommended Actions */}
          {report.synthesis && report.synthesis.recommended_actions.length > 0 && (
            <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/20">
              <div className="text-sm font-semibold text-green-500 mb-2">✓ Recommended Actions</div>
              <ol className="space-y-1 list-decimal list-inside">
                {report.synthesis.recommended_actions.map((action, i) => (
                  <li key={i} className="text-sm text-white/80">
                    {action}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Specialist Opinions */}
          {report.specialists && report.specialists.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm font-semibold">Specialist Assessments</div>
              {report.specialists.map((specialist, i) => (
                <div key={i} className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getSpecialistIcon(specialist.specialist)}</span>
                      <span className="font-semibold capitalize">
                        {specialist.specialist.replace('_', ' ')}
                      </span>
                    </div>
                    <span className={`text-xl font-bold ${getRatingColor(specialist.rating)}`}>
                      {specialist.rating}/10
                    </span>
                  </div>

                  <p className="text-sm text-white/80">{specialist.assessment}</p>

                  {specialist.concerns.length > 0 && (
                    <div className="text-xs">
                      <div className="text-white/60 mb-1">Concerns:</div>
                      <ul className="space-y-1">
                        {specialist.concerns.map((concern, j) => (
                          <li key={j} className="text-white/70">
                            • {concern}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {specialist.recommendations.length > 0 && (
                    <div className="text-xs">
                      <div className="text-white/60 mb-1">Recommendations:</div>
                      <ul className="space-y-1">
                        {specialist.recommendations.map((rec, j) => (
                          <li key={j} className="text-green-500/90">
                            → {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
