import type { CSSProperties } from 'react';
import { STATE_LABELS, STATE_ORDER } from '../simulation/states';
import type { Counts } from '../simulation/types';
import { percent } from '../utils';
import { AnimatedNumber } from './AnimatedNumber';
import { Mark } from './Key';

interface StatTilesProps {
  counts: Counts;
  previous: Counts | undefined;
  population: number;
}

export function StatTiles({ counts, previous, population }: StatTilesProps) {
  return (
    <section className="numbers" aria-labelledby="numbers-title">
      <h3 id="numbers-title" className="section-label">
        By the numbers
      </h3>
      <dl className="numbers__list">
        {STATE_ORDER.map((state) => {
          const share = percent(counts[state], population);
          const delta = previous ? counts[state] - previous[state] : 0;

          return (
            <div key={state} className={`number number--${state}`}>
              <dt className="number__label">
                <Mark state={state} /> {STATE_LABELS[state]}
              </dt>
              <dd className="number__value">
                <AnimatedNumber value={counts[state]} />
                <span className="number__share">{share}%</span>
              </dd>
              <dd className="number__bar" style={{ '--share': `${share}%` } as CSSProperties} aria-hidden="true">
                <span />
              </dd>
              <dd className="number__delta">
                {delta === 0 ? 'unchanged' : `${delta > 0 ? '+' : '−'}${Math.abs(delta)} since yesterday`}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
