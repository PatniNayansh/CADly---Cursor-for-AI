export interface WasteData {
  process: string;
  part_volume_cm3: number;
  raw_material_cm3: number;
  waste_cm3: number;
  waste_percent: number;
  waste_grams: number;
  breakdown: {
    [key: string]: any;
  };
}

export interface CarbonData {
  process: string;
  part_mass_grams: number;
  energy_kwh: number;
  carbon_kg: number;
  kwh_per_gram: number;
  carbon_factor: number;
}

export interface GreenScore {
  process: string;
  score: number;
  grade: string;
  waste_score: number;
  carbon_score: number;
  recyclability_score: number;
  explanation: string;
}

export interface SavingsTip {
  from: string;
  to: string;
  waste_saved_grams: number;
  carbon_saved_kg: number;
  carbon_equivalency: string;
  message: string;
}

export interface SustainabilityReport {
  waste: WasteData[];
  carbon: CarbonData[];
  green_scores: GreenScore[];
  greenest_process: string;
  recommendation: string;
  savings_tips: SavingsTip[];
}
