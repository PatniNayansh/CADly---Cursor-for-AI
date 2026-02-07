import type { Violation } from './violations';
import type { CostEstimate } from './cost';

export interface RedesignStep {
  step_number: number;
  description: string;
  rule_id: string;
  estimated_time_minutes: number;
}

export interface ProcessSwitchResult {
  from_process: string;
  to_process: string;
  removed_violations: Violation[];
  new_violations: Violation[];
  persistent_violations: Violation[];
  cost_before: CostEstimate;
  cost_after: CostEstimate;
  cost_delta_usd: number;
  redesign_steps: RedesignStep[];
  comparison: {
    summary: string;
    pros: string[];
    cons: string[];
    recommendation: string;
  };
}
