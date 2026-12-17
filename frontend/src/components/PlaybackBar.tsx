import type { CSSProperties } from 'react';
import { SPEEDS, type Playback } from '../hooks/usePlayback';

/** Major ticks get a day number; minor ticks are skipped when there are too many days to draw. */
function rulerTicks(lastDay: number): { day: number; major: boolean }[] {
  const major = lastDay <= 20 ? 5 : lastDay <= 60 ? 10 : lastDay <= 150 ? 25 : 50;
  const minor = lastDay <= 60 ? 1 : major / 5;
  const ticks = [];
  for (let day = 0; day <= lastDay; day += minor) ticks.push({ day, major: day % major === 0 });
  return ticks;
}

export function PlaybackBar({ playback }: { playback: Playback }) {
  const { day, lastDay, playing, speed } = playback;
  const position = (value: number) => (lastDay === 0 ? 0 : value / lastDay);

  return (
    <div className="press-bar">
      <div className="press-bar__buttons">
        <button type="button" className="text-button" onClick={() => playback.step(-1)} disabled={day === 0}>
          ← Prev
        </button>
        <button type="button" className="play-button" onClick={playback.toggle} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? 'Pause' : day >= lastDay ? 'Replay' : 'Play'}
        </button>
        <button type="button" className="text-button" onClick={() => playback.step(1)} disabled={day >= lastDay}>
          Next →
        </button>
      </div>

      <div className="ruler" style={{ '--position': position(day) } as CSSProperties}>
        <div className="ruler__ticks" aria-hidden="true">
          {rulerTicks(lastDay).map((tick) => (
            <span
              key={tick.day}
              className={tick.major ? 'ruler__tick ruler__tick--major' : 'ruler__tick'}
              style={{ '--at': position(tick.day) } as CSSProperties}
            >
              {tick.major && <span className="ruler__number">{tick.day}</span>}
            </span>
          ))}
        </div>
        <input
          className="ruler__input"
          type="range"
          min={0}
          max={lastDay}
          value={day}
          aria-label="Day"
          aria-valuetext={`Day ${day} of ${lastDay}`}
          onChange={(event) => playback.seek(Number(event.target.value))}
        />
      </div>

      <div className="speed" role="radiogroup" aria-label="Playback speed">
        <span className="speed__label">Speed</span>
        {SPEEDS.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={speed === option}
            className="speed__option"
            onClick={() => playback.setSpeed(option)}
          >
            {option}×
          </button>
        ))}
      </div>
    </div>
  );
}
