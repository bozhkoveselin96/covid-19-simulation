import { useId, useState, type CSSProperties } from 'react';
import { clamp } from '../utils';

interface RangeFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  hint?: string;
  error?: string | undefined;
  onChange: (value: number) => void;
}

/** A slider paired with a number box; the box only commits on blur or Enter so typing isn't clamped mid-way. */
export function RangeField({ label, value, min, max, unit, hint, error, onChange }: RangeFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const fill = ((value - min) / (max - min)) * 100;

  function commit() {
    if (draft === null) return;
    const parsed = Number.parseInt(draft, 10);
    if (!Number.isNaN(parsed)) onChange(clamp(parsed, min, max));
    setDraft(null);
  }

  return (
    <div className="field">
      <div className="field__top">
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
        <div className="field__value">
          <input
            className="field__number"
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={draft ?? value}
            aria-label={`${label} value`}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                commit();
              }
            }}
          />
          {unit && <span className="field__unit">{unit}</span>}
        </div>
      </div>
      <input
        id={id}
        className="range"
        type="range"
        min={min}
        max={max}
        value={value}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        aria-describedby={hint || error ? `${id}-help` : undefined}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {(error || hint) && (
        <p id={`${id}-help`} className={error ? 'field__error' : 'field__hint'}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
