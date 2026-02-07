import type { AgentEvent } from '../types/agent';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function* streamAgentAnalysis(options: {
  file?: File;
  machineText?: string;
  process?: string;
  useFusion?: boolean;
}): AsyncGenerator<AgentEvent> {
  const formData = new FormData();
  if (options.file) formData.append('file', options.file);
  if (options.machineText) formData.append('machine_text', options.machineText);
  formData.append('process', options.process || 'all');
  formData.append('use_fusion', String(options.useFusion ?? true));
  formData.append('strategy', 'auto');

  const response = await fetch(`${API_BASE_URL}/api/agent/analyze`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader!.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data:')) {
        const data = line.slice(5).trim();
        if (data) yield JSON.parse(data) as AgentEvent;
      }
    }
  }
}
