import { STATE_LABELS, STATE_ORDER } from '../simulation/states';
import type { HealthState } from '../simulation/types';

/** The printed symbol for a state: open circle, solid red, or blue hatching. */
export function Mark({ state }: { state: HealthState | 'zero' }) {
  return <span className={`mark mark--${state}`} aria-hidden="true" />;
}

export function Key({ withPatientZero = false }: { withPatientZero?: boolean }) {
  return (
    <ul className="key" aria-label="Key">
      {STATE_ORDER.map((state) => (
        <li key={state}>
          <Mark state={state} /> {STATE_LABELS[state]}
        </li>
      ))}
      {withPatientZero && (
        <li>
          <Mark state="zero" /> Patient zero
        </li>
      )}
    </ul>
  );
}
