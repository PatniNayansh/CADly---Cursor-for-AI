'use client';

import { useConnection } from '@/lib/hooks/use-connection';

export function ConnectionStatus() {
  const { data: isConnected, isLoading } = useConnection();

  return (
    <div className="flex items-center gap-2">
      <div className={`size-2 rounded-md ${
        isLoading ? 'bg-gray-400 animate-pulse' :
        isConnected ? 'bg-green-500' : 'bg-red-500'
      }`} />
      <span className="text-sm text-white/80">
        {isLoading ? 'Checking...' : isConnected ? 'Fusion 360 Connected' : 'Fusion 360 Disconnected'}
      </span>
    </div>
  );
}
