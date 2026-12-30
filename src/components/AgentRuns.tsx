import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { runs, stages } from '../data/profile';
import { orbit } from '../lib/orbit';
import { isStill } from '../lib/still';

const PACE = 550; // ms between steps, the same as in the CSS

export default function AgentRuns() {
  const [run, setRun] = useState({ pick: 0, id: 0, play: false });
  const canvas = useRef<HTMLCanvasElement>(null), started = useRef(0);
  const start = (pick: number) => {
    started.current = performance.now();
    setRun(r => ({ pick, id: r.id + 1, play: !isStill() }));
  };

  useEffect(() => {
    start(0);
    return orbit(canvas.current!, {
      nodes: 30,
      core: true,
      lit: () => (isStill() ? stages.length : Math.floor((performance.now() - started.current) / PACE) + 1)
    });
  }, []);

  const { ask, steps } = runs[run.pick];
  return (
    <div className="panel lab">
      <div>
        <h3>Choose a skill</h3>
        <div className="picks" role="group" aria-label="Choose a testing skill">
          {runs.map((r, i) => (
            <button key={r.name} type="button" aria-pressed={i === run.pick} onClick={() => start(i)}><b>{r.name}</b>{r.hint}</button>
          ))}
        </div>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="run">
        <p className="tag">Example run</p>
        <h3>{ask}</h3>
        <ol key={run.id} className={run.play ? 'play' : undefined}>
          {steps.map((text, i) => <li key={text} style={{ '--i': i } as CSSProperties}><b>{stages[i]}</b>{text}</li>)}
        </ol>
      </div>
    </div>
  );
}
