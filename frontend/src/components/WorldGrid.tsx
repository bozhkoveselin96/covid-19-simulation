import { memo, type CSSProperties } from 'react';
import { cellKey, type HealthState, type Position } from '../simulation/types';
import { classNames } from '../utils';

/** Past this many cells per side the dots get thinner outlines. */
const DENSE_FROM = 17;

interface WorldGridProps {
  grid: HealthState[][];
  label: string;
  newlyInfected?: ReadonlySet<string> | undefined;
  patientZero?: Position | null | undefined;
  /** Makes every resident a button. */
  onPick?: ((position: Position) => void) | undefined;
}

export function WorldGrid({ grid, label, newlyInfected, patientZero, onPick }: WorldGridProps) {
  const rows = grid.length;
  const columns = grid[0]?.length ?? 0;

  return (
    <div
      className={classNames('world', Math.max(rows, columns) >= DENSE_FROM && 'world--dense', onPick && 'world--pickable')}
      style={{ '--rows': rows, '--columns': columns } as CSSProperties}
      role={onPick ? 'group' : 'img'}
      aria-label={label}
    >
      {grid.map((row, r) =>
        row.map((state, c) => (
          <Cell
            key={cellKey(r, c)}
            row={r}
            column={c}
            state={state}
            isNew={newlyInfected?.has(cellKey(r, c)) ?? false}
            isPatientZero={patientZero?.row === r && patientZero.column === c}
            onPick={onPick}
          />
        )),
      )}
    </div>
  );
}

interface CellProps {
  row: number;
  column: number;
  state: HealthState;
  isNew: boolean;
  isPatientZero: boolean;
  onPick: ((position: Position) => void) | undefined;
}

const Cell = memo(function Cell({ row, column, state, isNew, isPatientZero, onPick }: CellProps) {
  const className = classNames('cell', `cell--${state}`, isNew && 'cell--new', isPatientZero && 'cell--zero');

  if (!onPick) return <span className={className} aria-hidden="true" />;

  return (
    <button
      type="button"
      className={className}
      aria-pressed={isPatientZero}
      aria-label={`Row ${row + 1}, column ${column + 1}${isPatientZero ? ' (patient zero)' : ''}`}
      onClick={() => onPick({ row, column })}
    />
  );
});
