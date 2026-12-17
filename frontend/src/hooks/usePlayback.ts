import { useCallback, useEffect, useState } from 'react';
import { clamp } from '../utils';

export const SPEEDS = [0.5, 1, 2, 4] as const;
export type Speed = (typeof SPEEDS)[number];

const DAY_DURATION_MS = 800;

export interface Playback {
  day: number;
  lastDay: number;
  playing: boolean;
  speed: Speed;
  setSpeed: (speed: Speed) => void;
  seek: (day: number) => void;
  step: (delta: number) => void;
  toggle: () => void;
}

/** Steps through days 0..dayCount-1 on a timer and stops on the last one. */
export function usePlayback(dayCount: number, autoPlay = true): Playback {
  const lastDay = Math.max(0, dayCount - 1);
  const [day, setDay] = useState(0);
  const [wantsToPlay, setWantsToPlay] = useState(autoPlay);
  const [speed, setSpeed] = useState<Speed>(1);
  const playing = wantsToPlay && day < lastDay;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setDay(day + 1);
      if (day + 1 >= lastDay) setWantsToPlay(false);
    }, DAY_DURATION_MS / speed);
    return () => window.clearTimeout(timer);
  }, [playing, day, lastDay, speed]);

  const seek = useCallback((target: number) => setDay(clamp(Math.round(target), 0, lastDay)), [lastDay]);

  const step = useCallback(
    (delta: number) => {
      setWantsToPlay(false);
      setDay((current) => clamp(current + delta, 0, lastDay));
    },
    [lastDay],
  );

  const toggle = useCallback(() => {
    if (playing) {
      setWantsToPlay(false);
      return;
    }
    if (day >= lastDay) setDay(0);
    setWantsToPlay(true);
  }, [playing, day, lastDay]);

  return { day, lastDay, playing, speed, setSpeed, seek, step, toggle };
}
