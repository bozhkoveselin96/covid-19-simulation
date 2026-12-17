import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { PreviewWorld } from './components/PreviewWorld';
import { SimulationView } from './components/SimulationView';
import { ApiError, runSimulation } from './simulation/api';
import { DEFAULT_SETTINGS } from './simulation/settings';
import type { Simulation, SimulationSettings } from './simulation/types';

export function App() {
  const [settings, setSettings] = useState<SimulationSettings>(DEFAULT_SETTINGS);
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [runId, setRunId] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const pending = useRef<AbortController | null>(null);

  /** Any change to the setup goes back to the preview, so the figure always matches the form. */
  function updateSettings(patch: Partial<SimulationSettings>) {
    setSettings((previous) => {
      const next = { ...previous, ...patch };
      const zero = next.patientZero;
      if (zero && (zero.row >= next.rows || zero.column >= next.columns)) next.patientZero = null;
      return next;
    });
    pending.current?.abort();
    setSimulation(null);
    setError(null);
  }

  async function run() {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setError(null);
    try {
      setSimulation(await runSimulation(settings, controller.signal));
      setRunId((id) => id + 1);
    } catch (caught) {
      if (controller.signal.aborted) return;
      setError(caught instanceof ApiError ? caught : new ApiError('Something unexpected went wrong.', 0));
    } finally {
      if (pending.current === controller) setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="masthead">
        <div className="masthead__meta">
          <span>Vol. II · The revived edition</span>
          <span>First printed July 2020</span>
        </div>
        <h1 className="masthead__title">The Outbreak</h1>
        <p className="masthead__tagline">
          A daily bulletin from a very small world, where a virus travels one neighbour at a time.
        </p>
      </header>

      <main className="front-page">
        <ControlPanel
          settings={settings}
          fieldErrors={error?.fieldErrors ?? {}}
          loading={loading}
          onChange={updateSettings}
          onRun={run}
        />

        <div className="lead">
          {error && (
            <p className="correction" role="alert">
              <strong>Correction.</strong> {error.message}
            </p>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={simulation ? `run-${runId}` : 'preview'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {simulation ? (
                <SimulationView simulation={simulation} />
              ) : (
                <PreviewWorld settings={settings} onPick={(patientZero) => updateSettings({ patientZero })} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <footer className="colophon">
        <p>
          First written in 2020, early in my career, as a small PHP exercise. Revived in 2026 with the help of Claude:
          a typed PHP&nbsp;8.6 engine, a React front page, the same rules.
        </p>
        <p>Set in Newsreader and IBM Plex Mono.</p>
      </footer>
    </div>
  );
}
