export type WarningLevel = 'severe' | 'relatively-severe' | 'general' | 'normal' | 'stopped';

export interface Well {
  id: string;
  name: string;
  x: number;
  y: number;
  warningLevel: WarningLevel;
  problemType: string;
  dailyOil: number;
  fluctuation: number;
  wellCategory: string;
  wellType: string;
}

export interface ProblemTypeDistribution {
  name: string;
  value: number;
  color: string;
}

export interface ProductionData {
  date: string;
  production: number;
  waterCut: number;
}
