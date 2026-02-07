export enum Severity {
  CRITICAL = "critical",
  WARNING = "warning",
  SUGGESTION = "suggestion",
}

export interface Violation {
  rule_id: string;
  severity: Severity;
  message: string;
  feature_id: string;
  current_value: number;
  required_value: number;
  fixable: boolean;
  location: [number, number, number] | null;
}

export interface DFMResult {
  part_name: string;
  violations: Violation[];
  violation_count: number;
  critical_count: number;
  warning_count: number;
  is_manufacturable: boolean;
  recommended_process: string | null;
  body_volume_cm3: number;
  body_area_cm2: number;
}
