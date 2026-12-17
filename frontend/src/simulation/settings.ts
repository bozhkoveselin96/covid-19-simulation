import type { NumericSetting, SimulationSettings } from './types';

/** Mirrors App\Simulation\SimulationSettings on the server, which has the final say. */
export const SETTING_LIMITS: Record<NumericSetting, { min: number; max: number }> = {
  days: { min: 1, max: 365 },
  rows: { min: 3, max: 30 },
  columns: { min: 3, max: 30 },
  recoveryDays: { min: 2, max: 14 },
};

export const DEFAULT_SETTINGS: SimulationSettings = {
  days: 60,
  rows: 10,
  columns: 10,
  recoveryDays: 3,
  patientZero: null,
};
