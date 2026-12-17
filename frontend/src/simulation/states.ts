import type { HealthState } from './types';

export const STATE_LABELS: Record<HealthState, string> = {
  healthy: 'Healthy',
  infected: 'Infected',
  recovered: 'Recovered',
};

/** Reading order for stats and legends. */
export const STATE_ORDER: readonly HealthState[] = ['healthy', 'infected', 'recovered'];
