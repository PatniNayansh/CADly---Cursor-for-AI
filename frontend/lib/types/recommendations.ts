export interface Machine {
  id: string;
  name: string;
  manufacturer: string;
  type: string;
  build_volume: {
    x: number;
    y: number;
    z: number;
  };
  tolerance_mm: number;
  materials: string[];
  price_usd: number;
  speed_rating: number;
  precision_rating: number;
  limitations: string[];
  best_for: string[];
  layer_height_range?: number[];
  nozzle_sizes?: number[];
}

export interface MachineRecommendation {
  machine: Machine;
  score: number;
  fits_part: boolean;
  reasons: string[];
  warnings: string[];
  limitations: string[];
}

export interface Material {
  id: string;
  name: string;
  category: string;
  processes: string[];
  properties: {
    tensile_strength_mpa?: number;
    yield_strength_mpa?: number;
    elongation_pct?: number;
    density_g_cm3?: number;
    heat_deflection_c?: number;
    cost_per_kg_usd?: number;
    machinability_rating?: number;
    shore_hardness?: string;
  };
  spider_chart: {
    strength: number;
    heat_resistance: number;
    flexibility: number;
    cost: number;
    machinability: number;
  };
  advantages: string[];
  disadvantages: string[];
  typical_uses: string[];
}

export interface MaterialRecommendation {
  material: Material;
  score: number;
  spider_chart: {
    strength: number;
    heat_resistance: number;
    flexibility: number;
    cost: number;
    machinability: number;
  };
  highlights: string[];
}
