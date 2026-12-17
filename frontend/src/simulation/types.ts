export type HealthState = 'healthy' | 'infected' | 'recovered';

export interface Position {
  row: number;
  column: number;
}

export interface SimulationSettings {
  days: number;
  rows: number;
  columns: number;
  recoveryDays: number;
  /** null lets the server pick a random cell. */
  patientZero: Position | null;
}

export type NumericSetting = Exclude<keyof SimulationSettings, 'patientZero'>;

export type Counts = Record<HealthState, number>;

export interface Day {
  day: number;
  grid: HealthState[][];
  counts: Counts;
  /** cellKey()s of people who caught the virus on this day. */
  newlyInfected: ReadonlySet<string>;
}

export interface Summary {
  population: number;
  totalInfected: number;
  peakInfected: number;
  peakDay: number;
  /** null while the virus is still spreading on the last simulated day. */
  endedOnDay: number | null;
}

export interface Simulation {
  settings: SimulationSettings & { patientZero: Position };
  days: Day[];
  summary: Summary;
}

export const cellKey = (row: number, column: number): string => `${row}:${column}`;
