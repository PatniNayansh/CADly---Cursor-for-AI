export interface CostEstimate {
  process: "FDM" | "SLA" | "CNC";
  material_cost: number;
  machine_time_hrs: number;
  time_cost: number;
  setup_cost: number;
  total_cost: number;
}

export interface CostResponse {
  success: boolean;
  data: {
    estimates: CostEstimate[];
    recommendation: string;
    part_volume_cm3: number;
    part_area_cm2: number;
  };
}

export interface QuantityCurvePoint {
  quantity: number;
  unit_cost: number;
  total_cost: number;
}

export interface CostComparisonResult {
  quantity: number;
  estimates: CostEstimate[];
  cheapest_process: string;
  curves: {
    [process: string]: QuantityCurvePoint[];
  };
  crossover_points: {
    processes: string[];
    quantity: number;
  }[];
}
