import { useMemo } from 'react';
import type { HealthState, Position, SimulationSettings } from '../simulation/types';
import { Key } from './Key';
import { WorldGrid } from './WorldGrid';

interface PreviewWorldProps {
  settings: SimulationSettings;
  onPick: (position: Position | null) => void;
}

/** The world before the run: everyone healthy, and every resident a button for choosing patient zero. */
export function PreviewWorld({ settings, onPick }: PreviewWorldProps) {
  const { rows, columns, patientZero } = settings;
  const grid = useMemo(
    () => Array.from({ length: rows }, () => Array.from({ length: columns }, (): HealthState => 'healthy')),
    [rows, columns],
  );

  return (
    <article className="story">
      <p className="dateline">
        <span>No. 000</span>
        <span>Before the outbreak</span>
        <span>
          {rows} × {columns} · {rows * columns} residents
        </span>
      </p>
      <h2 className="headline">All quiet in a world of {rows * columns}</h2>
      <p className="dek">
        {patientZero
          ? `Patient zero lives at row ${patientZero.row + 1}, column ${patientZero.column + 1}. Click them again to leave it to chance.`
          : 'Nobody is ill yet. Click a resident to choose patient zero, or leave it to chance.'}
      </p>

      <figure className="figure figure--preview">
        <WorldGrid
          grid={grid}
          patientZero={patientZero}
          label="Choose patient zero"
          onPick={(position) =>
            onPick(patientZero?.row === position.row && patientZero.column === position.column ? null : position)
          }
        />
        <figcaption className="figure__foot">
          <span>
            <span className="figure__number">Fig. 1</span> The world, the morning before.
          </span>
          <Key withPatientZero />
        </figcaption>
      </figure>
    </article>
  );
}
