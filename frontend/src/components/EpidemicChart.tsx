import { useId, useMemo, useState, type MouseEvent } from 'react';
import { useElementWidth } from '../hooks/useElementWidth';
import { STATE_LABELS, STATE_ORDER } from '../simulation/states';
import type { Day, HealthState } from '../simulation/types';
import { clamp, classNames } from '../utils';
import { Key, Mark } from './Key';

const HEIGHT = 240;
const MARGIN = { top: 16, right: 12, bottom: 30, left: 40 };
/** Bottom to top: infected sits on the baseline so the epidemic curve reads directly. */
const STACK: readonly HealthState[] = ['infected', 'recovered', 'healthy'];
const MIN_LABEL_BAND_PX = 20;

interface EpidemicChartProps {
  days: Day[];
  population: number;
  currentDay: number;
  onSeek: (day: number) => void;
}

export function EpidemicChart({ days, population, currentDay, onSeek }: EpidemicChartProps) {
  const [view, setView] = useState<'chart' | 'table'>('chart');

  return (
    <figure className="figure chart">
      <figcaption className="figure__head">
        <span className="figure__number">Fig. 2</span>
        <span className="figure__title">The epidemic curve, day by day</span>
        <span className="view-toggle" role="radiogroup" aria-label="Show as">
          {(['chart', 'table'] as const).map((option) => (
            <button key={option} type="button" role="radio" aria-checked={view === option} onClick={() => setView(option)}>
              {option}
            </button>
          ))}
        </span>
      </figcaption>

      {view === 'chart' ? (
        <StackedArea days={days} population={population} currentDay={currentDay} onSeek={onSeek} />
      ) : (
        <DayTable days={days} currentDay={currentDay} onSeek={onSeek} />
      )}

      <div className="figure__foot">
        <Key />
        <span className="figure__note">Click the chart or a row to turn to that day.</span>
      </div>
    </figure>
  );
}

function StackedArea({ days, population, currentDay, onSeek }: EpidemicChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hovered, setHovered] = useState<number | null>(null);
  const hatchId = `hatch-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;

  const lastIndex = Math.max(1, days.length - 1);
  const innerWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const x = (index: number) => MARGIN.left + (index / lastIndex) * innerWidth;
  const y = (value: number) => MARGIN.top + innerHeight - (value / population) * innerHeight;

  // Cumulative lower/upper edge of each band, per day.
  const bands = useMemo(
    () =>
      STACK.map((state, level) => {
        const lower = days.map((day) => STACK.slice(0, level).reduce((sum, below) => sum + day.counts[below], 0));
        const upper = lower.map((base, index) => base + (days[index]?.counts[state] ?? 0));
        return { state, lower, upper };
      }),
    [days],
  );

  const points = (values: number[]) => values.map((value, index) => `${x(index)},${y(value)}`);
  const area = (upper: number[], lower: number[]) => `M${points(upper).join('L')}L${points(lower).reverse().join('L')}Z`;
  const xTicks = ticks(lastIndex);
  const yTicks = [0, Math.round(population / 2), population];

  function dayAt(event: MouseEvent<SVGRectElement>): number {
    const bounds = event.currentTarget.getBoundingClientRect();
    return clamp(Math.round(((event.clientX - bounds.left) / bounds.width) * lastIndex), 0, days.length - 1);
  }

  const hoveredDay = hovered === null ? undefined : days[hovered];
  const tooltipOnLeft = hovered !== null && x(hovered) > width * 0.62;

  return (
    <div className="chart__plot" ref={ref}>
      {width > 0 && (
        <svg width={width} height={HEIGHT} role="img" aria-label="Stacked area chart of healthy, infected and recovered residents per day">
          <defs>
            <pattern id={hatchId} patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
              <rect className="hatch__ground" width="6" height="6" />
              <line className="hatch__line" x1="0" y1="0" x2="0" y2="6" />
            </pattern>
          </defs>

          {yTicks.map((tick) => (
            <g key={tick}>
              <line className="chart__grid" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} />
              <text className="chart__tick" x={MARGIN.left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
                {tick}
              </text>
            </g>
          ))}
          {xTicks.map((tick) => (
            <text key={tick} className="chart__tick" x={x(tick)} y={HEIGHT - 10} textAnchor="middle">
              {tick}
            </text>
          ))}

          {bands.map(({ state, lower, upper }) => (
            <path
              key={state}
              className={`chart__area area--${state}`}
              d={area(upper, lower)}
              fill={state === 'recovered' ? `url(#${hatchId})` : undefined}
            />
          ))}
          {/* 2px paper gaps between bands, like a printer's registration. */}
          {bands.slice(0, -1).map(({ state, upper }) => (
            <path key={`gap-${state}`} className="chart__gap" d={`M${points(upper).join('L')}`} />
          ))}

          {bands.map(({ state, lower, upper }) => {
            const top = y(upper.at(-1) ?? 0);
            const bottom = y(lower.at(-1) ?? 0);
            if (bottom - top < MIN_LABEL_BAND_PX) return null;
            return (
              <text key={`label-${state}`} className="chart__label" x={width - MARGIN.right - 10} y={(top + bottom) / 2} dy="0.32em" textAnchor="end">
                {STATE_LABELS[state]}
              </text>
            );
          })}

          <g className="chart__today" pointerEvents="none">
            <line x1={x(currentDay)} x2={x(currentDay)} y1={MARGIN.top - 6} y2={MARGIN.top + innerHeight} />
            <path d={`M${x(currentDay) - 5},${MARGIN.top - 12}h10l-5,7z`} />
          </g>

          {hovered !== null && (
            <g pointerEvents="none">
              <line className="chart__crosshair" x1={x(hovered)} x2={x(hovered)} y1={MARGIN.top} y2={MARGIN.top + innerHeight} />
              {bands.map(({ state, upper, lower }) =>
                upper[hovered] !== lower[hovered] && state !== 'healthy' ? (
                  <circle key={state} className={`chart__dot dot--${state}`} cx={x(hovered)} cy={y(upper[hovered] ?? 0)} r={4.5} />
                ) : null,
              )}
            </g>
          )}

          <rect
            className="chart__hit"
            x={MARGIN.left}
            y={0}
            width={innerWidth}
            height={HEIGHT}
            onPointerMove={(event) => setHovered(dayAt(event))}
            onPointerLeave={() => setHovered(null)}
            onClick={(event) => onSeek(dayAt(event))}
          />
        </svg>
      )}

      {hoveredDay && hovered !== null && (
        <div className={classNames('tooltip', tooltipOnLeft && 'tooltip--left')} style={{ left: x(hovered), top: MARGIN.top }} role="status">
          <div className="tooltip__title">Day {hoveredDay.day}</div>
          {STATE_ORDER.map((state) => (
            <div key={state} className="tooltip__row">
              <Mark state={state} />
              <span>{STATE_LABELS[state]}</span>
              <strong>{hoveredDay.counts[state]}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DayTable({ days, currentDay, onSeek }: Omit<EpidemicChartProps, 'population'>) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Day</th>
            {STATE_ORDER.map((state) => (
              <th key={state} scope="col">
                {STATE_LABELS[state]}
              </th>
            ))}
            <th scope="col">New cases</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.day} className={day.day === currentDay ? 'is-current' : undefined} onClick={() => onSeek(day.day)}>
              <th scope="row">{day.day}</th>
              {STATE_ORDER.map((state) => (
                <td key={state}>{day.counts[state]}</td>
              ))}
              <td>{day.newlyInfected.size}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Round tick positions, about five of them, between 0 and max. */
function ticks(max: number): number[] {
  const rough = max / 5;
  const step = [1, 2, 5, 10, 20, 25, 50, 100].find((candidate) => candidate >= rough) ?? 100;
  const result: number[] = [];
  for (let tick = 0; tick <= max; tick += step) result.push(tick);
  return result;
}
