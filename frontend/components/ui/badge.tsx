import { Severity } from '@/lib/types/violations';

const styles = {
  [Severity.CRITICAL]: 'bg-red-500/10 text-red-300 border-red-500/20',
  [Severity.WARNING]: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20',
  [Severity.SUGGESTION]: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
};

export function Badge({ severity }: { severity: Severity }) {
  return (
    <span className={`px-2 py-1 rounded text-xs font-semibold border ${styles[severity]}`}>
      {severity.toUpperCase()}
    </span>
  );
}
