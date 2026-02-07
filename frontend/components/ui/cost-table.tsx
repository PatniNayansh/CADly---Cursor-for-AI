import type { CostEstimate } from '@/lib/types/cost';

export function CostTable({ estimates }: { estimates: CostEstimate[] }) {
  const cheapest = estimates.reduce((min, e) => e.total_cost < min.total_cost ? e : min);

  return (
    <table className="w-full text-sm">
      <thead className="border-b border-white/10">
        <tr className="text-left">
          <th className="pb-2">Process</th>
          <th className="pb-2 text-right">Material</th>
          <th className="pb-2 text-right">Time</th>
          <th className="pb-2 text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        {estimates.map(e => (
          <tr key={e.process} className={`border-t border-white/10 ${e.process === cheapest.process ? 'bg-green-500/10' : ''}`}>
            <td className="py-2 font-semibold">
              {e.process} {e.process === cheapest.process && <span className="text-green-400">★</span>}
            </td>
            <td className="text-right">${e.material_cost.toFixed(2)}</td>
            <td className="text-right">${e.time_cost.toFixed(2)}</td>
            <td className="text-right font-bold">${e.total_cost.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
