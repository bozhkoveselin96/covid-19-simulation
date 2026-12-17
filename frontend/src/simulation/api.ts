import { cellKey, type Counts, type Day, type HealthState, type Position, type Simulation, type SimulationSettings, type Summary } from './types';

export type FieldErrors = Partial<Record<keyof SimulationSettings, string>>;

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;

  constructor(message: string, status: number, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** The wire format: each grid row is a string with one letter per person. */
interface SimulationDto {
  settings: SimulationSettings & { patientZero: Position };
  days: { day: number; grid: string[]; counts: Counts }[];
  summary: Summary;
}

const STATE_CODES: Record<string, HealthState> = { h: 'healthy', i: 'infected', r: 'recovered' };

export async function runSimulation(settings: SimulationSettings, signal?: AbortSignal): Promise<Simulation> {
  let response: Response;
  try {
    response = await fetch('/api/simulations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(settings),
      signal: signal ?? null,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('Could not reach the simulation server. Is it running?', 0);
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const { message, errors } = (body ?? {}) as { message?: string; errors?: FieldErrors };
    throw new ApiError(message ?? `The server answered with status ${response.status}.`, response.status, errors ?? {});
  }

  return toSimulation(body as SimulationDto);
}

function toSimulation(dto: SimulationDto): Simulation {
  let previous: HealthState[][] | undefined;
  const days = dto.days.map(({ day, grid: rows, counts }): Day => {
    const grid = rows.map((row) => Array.from(row, toState));
    const newlyInfected = new Set<string>();
    grid.forEach((row, r) =>
      row.forEach((state, c) => {
        if (state === 'infected' && previous?.[r]?.[c] !== 'infected') newlyInfected.add(cellKey(r, c));
      }),
    );
    previous = grid;
    return { day, grid, counts, newlyInfected };
  });

  return { settings: dto.settings, days, summary: dto.summary };
}

function toState(code: string): HealthState {
  const state = STATE_CODES[code];
  if (!state) throw new ApiError(`The server sent an unknown cell code "${code}".`, 500);
  return state;
}
