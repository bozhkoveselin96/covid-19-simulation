import type { FieldErrors } from '../simulation/api';
import { SETTING_LIMITS } from '../simulation/settings';
import type { SimulationSettings } from '../simulation/types';
import { RangeField } from './RangeField';

interface ControlPanelProps {
  settings: SimulationSettings;
  fieldErrors: FieldErrors;
  loading: boolean;
  onChange: (patch: Partial<SimulationSettings>) => void;
  onRun: () => void;
}

export function ControlPanel({ settings, fieldErrors, loading, onChange, onRun }: ControlPanelProps) {
  const { patientZero } = settings;

  return (
    <aside className="setup" aria-labelledby="setup-title">
      <h2 id="setup-title" className="section-label">
        The setup
      </h2>

      <form
        className="setup__form"
        onSubmit={(event) => {
          event.preventDefault();
          onRun();
        }}
      >
        <RangeField
          label="Run for"
          unit="days"
          value={settings.days}
          {...SETTING_LIMITS.days}
          hint="Ends early once nobody is ill."
          error={fieldErrors.days}
          onChange={(days) => onChange({ days })}
        />
        <div className="setup__pair">
          <RangeField
            label="Rows"
            value={settings.rows}
            {...SETTING_LIMITS.rows}
            error={fieldErrors.rows}
            onChange={(rows) => onChange({ rows })}
          />
          <RangeField
            label="Columns"
            value={settings.columns}
            {...SETTING_LIMITS.columns}
            error={fieldErrors.columns}
            onChange={(columns) => onChange({ columns })}
          />
        </div>
        <RangeField
          label="Ill for"
          unit="days"
          value={settings.recoveryDays}
          {...SETTING_LIMITS.recoveryDays}
          hint="Then they recover and are immune."
          error={fieldErrors.recoveryDays}
          onChange={(recoveryDays) => onChange({ recoveryDays })}
        />

        <div className="field">
          <span className="field__label">Patient zero</span>
          <p className="zero">
            {patientZero ? (
              <>
                Row {patientZero.row + 1}, column {patientZero.column + 1}
                <button type="button" className="link-button" onClick={() => onChange({ patientZero: null })}>
                  leave it to chance
                </button>
              </>
            ) : (
              <>Left to chance</>
            )}
          </p>
          <p className={fieldErrors.patientZero ? 'field__error' : 'field__hint'}>
            {fieldErrors.patientZero ?? 'Or click a resident in the figure.'}
          </p>
        </div>

        <button type="submit" className="press-button" disabled={loading}>
          <span>{loading ? 'Going to press…' : 'Run the simulation'}</span>
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <section className="rules" aria-labelledby="rules-title">
        <h3 id="rules-title" className="section-label">
          Rules of contagion
        </h3>
        <ol className="rules__list">
          <li>
            Each sick resident infects <em>one</em> healthy neighbour a day, trying{' '}
            <span className="rules__arrows" aria-label="right, up, left, then down">
              → ↑ ← ↓
            </span>{' '}
            in that order.
          </li>
          <li>Nobody passes it on the day they catch it.</li>
          <li>
            After {plural(settings.recoveryDays)} they recover for good.
          </li>
        </ol>
      </section>
    </aside>
  );
}

const plural = (days: number) => `${days} ${days === 1 ? 'day' : 'days'}`;
