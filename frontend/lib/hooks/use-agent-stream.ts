'use client';

import { useState, useCallback } from 'react';
import { streamAgentAnalysis } from '../api/agent';
import type { AgentEvent } from '../types/agent';

export function useAgentStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [finalResult, setFinalResult] = useState<any>(null);

  const startStream = useCallback(async (options: any) => {
    setIsStreaming(true);
    setEvents([]);
    setFinalResult(null);

    try {
      for await (const event of streamAgentAnalysis(options)) {
        setEvents(prev => [...prev, event]);
        if (event.type === 'final') {
          setFinalResult(event.data);
          setIsStreaming(false);
        }
      }
    } catch (err) {
      console.error('Stream error:', err);
      setIsStreaming(false);
    }
  }, []);

  return { isStreaming, events, finalResult, startStream };
}
