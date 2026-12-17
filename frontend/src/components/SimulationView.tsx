import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { usePlayback } from '../hooks/usePlayback';
import { headlineFor } from '../simulation/headlines';
import type { Simulation } from '../simulation/types';
import { padNumber } from '../utils';
import { EpidemicChart } from './EpidemicChart';
import { Key } from './Key';
import { Outcome } from './Outcome';
import { PlaybackBar } from './PlaybackBar';
import { StatTiles } from './StatTiles';
import { WorldGrid } from './WorldGrid';

export function SimulationView({ simulation }: { simulation: Simulation }) {
  const { days, settings, summary } = simulation;
  const playback = usePlayback(days.length);
  const { day: dayIndex, lastDay, toggle, step } = playback;
  const current = days[dayIndex] ?? days[0];

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.metaKey || event.ctrlKey) return;
      if (event.key === ' ' && tag !== 'BUTTON') {
        event.preventDefault();
        toggle();
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        step(event.key === 'ArrowRight' ? 1 : -1);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggle, step]);

  if (!current) return null;
  const finished = dayIndex === lastDay;
  const { headline, dek } = headlineFor(current, simulation, finished);

  return (
    <article className="story">
      <p className="dateline">
        <span>No. {padNumber(current.day)}</span>
        <span>
          Day {current.day} of {lastDay}
        </span>
        <span>
          {settings.rows} × {settings.columns} · {summary.population} residents
        </span>
      </p>

      <div aria-live="polite">
        <motion.h2
          key={headline}
          className="headline"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {headline}
        </motion.h2>
        <p className="dek">{dek}</p>
      </div>

      <div className="story__columns">
        <figure className="figure">
          <WorldGrid
            grid={current.grid}
            newlyInfected={current.newlyInfected}
            patientZero={settings.patientZero}
            label={`Day ${current.day}: ${current.counts.healthy} healthy, ${current.counts.infected} infected, ${current.counts.recovered} recovered`}
          />
          <figcaption className="figure__foot">
            <span>
              <span className="figure__number">Fig. 1</span> The world on day {current.day}.
            </span>
            <Key withPatientZero />
          </figcaption>
        </figure>

        <div className="story__side">
          <StatTiles counts={current.counts} previous={days[dayIndex - 1]?.counts} population={summary.population} />
          <AnimatePresence>{finished && <Outcome summary={summary} lastDay={lastDay} />}</AnimatePresence>
        </div>
      </div>

      <PlaybackBar playback={playback} />
      <p className="shortcuts">
        <kbd>Space</kbd> plays or pauses · <kbd>←</kbd> <kbd>→</kbd> turn the page
      </p>

      <EpidemicChart days={days} population={summary.population} currentDay={dayIndex} onSeek={playback.seek} />
    </article>
  );
}
