'use client';

import { useAgentStream } from '@/lib/hooks/use-agent-stream';

export function AgentPanel({ machineText }: { machineText: string }) {
  const { isStreaming, events, finalResult, startStream } = useAgentStream();

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h3 className="text-xl font-semibold mb-4">AI Agent Analysis</h3>

      <button
        onClick={() => startStream({ useFusion: true, machineText })}
        disabled={isStreaming}
        className="w-full py-3 bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded-md hover:bg-blue-500/20 disabled:opacity-50"
      >
        {isStreaming ? 'Analyzing...' : 'Start AI Analysis'}
      </button>

      {events.length > 0 && (
        <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
          {events.map((event, i) => (
            <div key={i} className="text-sm text-white/80">
              {event.message || JSON.stringify(event)}
            </div>
          ))}
        </div>
      )}

      {finalResult && (
        <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded">
          <div className="font-bold text-green-300">Analysis Complete!</div>
          <div className="text-sm text-white/80 mt-2">
            Found {finalResult.findings?.length || 0} issues
          </div>
        </div>
      )}
    </div>
  );
}
