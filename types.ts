export interface GlucoseReading {
  timestamp: string;
  value: number; // mg/dL
  trend: 'rising' | 'falling' | 'stable' | 'rapid-rise' | 'rapid-fall';
}

export enum InsulinType {
  Rapid = 'Rapid Acting',
  Long = 'Long Acting',
}

export interface InsulinLog {
  id: string;
  timestamp: string;
  units: number;
  type: InsulinType;
  notes?: string;
}

export interface MealLog {
  id: string;
  timestamp: string;
  name: string;
  carbs: number; // grams
  calories?: number;
}

export interface Insight {
  title: string;
  description: string;
  type: 'warning' | 'success' | 'info';
}

export type ViewState = 'dashboard' | 'logging' | 'insights' | 'profile';

export interface UserProfile {
  name: string;
  diabetesType: string;
  insulinBrand: string;
  sensorDevice: string;
  hospital: string;
  doctor: string;
  onboardingCompleted: boolean;
}
