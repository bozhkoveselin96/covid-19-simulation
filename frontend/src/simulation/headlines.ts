import { plural } from '../utils';
import type { Day, Simulation } from './types';

export interface Headline {
  headline: string;
  dek: string;
}

/** The front-page headline and standfirst for one day of the outbreak. */
export function headlineFor(day: Day, { settings, summary }: Simulation, isLastDay: boolean): Headline {
  const { healthy, infected, recovered } = day.counts;
  const fresh = day.newlyInfected.size;
  const zero = settings.patientZero;

  if (day.day === 0) {
    return {
      headline: `All quiet in a world of ${summary.population}`,
      dek: 'Every resident is healthy. Nobody has heard of the virus yet.',
    };
  }
  if (day.day === 1) {
    return {
      headline: 'First case reported',
      dek: `Patient zero falls ill at row ${zero.row + 1}, column ${zero.column + 1}. They cannot pass it on until tomorrow.`,
    };
  }
  if (isLastDay && summary.endedOnDay !== null) {
    return {
      headline: 'The outbreak is over',
      dek:
        healthy === 0
          ? `All ${summary.population} residents caught it, and every one of them has recovered.`
          : `The last patient has recovered. ${plural(healthy, 'resident')} never caught it.`,
    };
  }
  if (isLastDay) {
    return {
      headline: `Still spreading after ${day.day} days`,
      dek: `${plural(infected, 'resident is', 'residents are')} ill as this edition goes to press.`,
    };
  }
  if (day.day === summary.peakDay) {
    return {
      headline: `Cases peak at ${infected}`,
      dek: `${plural(fresh, 'new case')} today. No day of this outbreak sees more residents ill at once.`,
    };
  }
  if (fresh === 0) {
    return {
      headline: 'No new cases today',
      dek: `${plural(infected, 'resident is', 'residents are')} still ill, and ${recovered} have recovered.`,
    };
  }
  return {
    headline: `${plural(fresh, 'new case')} reported`,
    dek: `${infected} ill, ${recovered} recovered and immune, ${healthy} still untouched.`,
  };
}
