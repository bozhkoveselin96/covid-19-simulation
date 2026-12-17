import { motion } from 'motion/react';
import type { Summary } from '../simulation/types';
import { percent } from '../utils';

/** A rubber stamp across the page once the last day is reached. */
export function Outcome({ summary, lastDay }: { summary: Summary; lastDay: number }) {
  const { population, totalInfected, peakInfected, peakDay, endedOnDay } = summary;
  const over = endedOnDay !== null;

  return (
    <section className="outcome" aria-live="polite" aria-label="Final edition">
      <motion.div
        className={`stamp ${over ? 'stamp--over' : 'stamp--ongoing'}`}
        initial={{ opacity: 0, scale: 1.8, rotate: -16 }}
        animate={{ opacity: 1, scale: 1, rotate: -7 }}
        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
      >
        <span className="stamp__small">{over ? 'Outbreak' : 'Still'}</span>
        <span className="stamp__big">{over ? 'Over' : 'Spreading'}</span>
        <span className="stamp__small">Day {over ? endedOnDay : lastDay}</span>
      </motion.div>

      <dl className="outcome__facts">
        <div>
          <dt>Caught it</dt>
          <dd>
            {totalInfected} of {population} ({percent(totalInfected, population)}%)
          </dd>
        </div>
        <div>
          <dt>Worst day</dt>
          <dd>
            Day {peakDay}, {peakInfected} ill
          </dd>
        </div>
        <div>
          <dt>Never ill</dt>
          <dd>{population - totalInfected}</dd>
        </div>
      </dl>
    </section>
  );
}
