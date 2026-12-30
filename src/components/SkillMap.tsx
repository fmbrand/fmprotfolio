import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { sky, works } from '../data/profile';
import { isStill } from '../lib/still';

type Work = keyof typeof works;
const names = Object.keys(works) as Work[];
const place = new Map(sky.flatMap(g => g.stars).map(([name, x, y]) => [name, [x, y]]));

/** A soft curve through every skill a piece of work used */
function trail(work: Work) {
  const points = works[work].map(name => {
    const p = place.get(name);
    if (!p) throw Error(`"${name}" in "${work}" is not on the star map`);
    return p;
  });
  return points.reduce((d, [x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = points[i - 1];
    return `${d}Q${(px + x) / 2 - (y - py) * 0.07} ${(py + y) / 2 + (x - px) * 0.07} ${x} ${y}`;
  }, '');
}
const trails = Object.fromEntries(names.map(w => [w, trail(w)])) as Record<Work, string>;
const links = sky.map(g => `M${g.stars.map(([, x, y]) => `${x} ${y}`).join('L')}${g.loop ? 'Z' : ''}`).join('');

export default function SkillMap() {
  const [{ work, id, play }, show] = useState({ work: names[0], id: 0, play: false });
  const map = useRef<HTMLDivElement>(null);
  const start = (next: Work) => show(s => ({ work: next, id: s.id + 1, play: !isStill() }));

  // draw the first line once the map is really in view
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { watch.disconnect(); show(s => (s.id ? s : { ...s, id: 1, play: !isStill() })); }
    }, { threshold: 0.35 });
    watch.observe(map.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <div className="pills" role="group" aria-label="Highlight the skills used in">
        {names.map(w => <button key={w} type="button" aria-pressed={w === work} onClick={() => start(w)}>{w}</button>)}
      </div>
      <div ref={map} className={`panel skills${play ? ' play' : ''}`} style={{ '--n': works[work].length - 1 } as CSSProperties}>
        <svg className="scene" viewBox="0 0 1200 790" aria-hidden="true">
          <g className="grid">
            {[260, 440, 620, 800, 980].map(r => <circle key={r} cx="600" cy="-160" r={r} />)}
            {[-900, -500, -200, 100, 350, 600, 850, 1100, 1400, 1700, 2100].map(x => <path key={x} d={`M600 -160L${x} 790`} />)}
          </g>
          <g className="dust">{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * i * 37 + i * 11) % 1200} cy={(i * i * i * 13 + i * 71) % 790} r={0.8 + (i % 3) * 0.4} />)}</g>
          <path className="links" d={links} />
          <g key={id}>
            <path className="trail" pathLength="1" d={trails[work]} />
            <circle className="trace" r="5"><animateMotion dur="9s" repeatCount="indefinite" path={trails[work]} /></circle>
          </g>
        </svg>
        {sky.map(({ group, at, stars }) => (
          <div key={group}>
            <h3 style={{ '--x': at[0], '--y': at[1] } as CSSProperties}>{group}</h3>
            <ul>
              {stars.map(([name, x, y, side]) => {
                const i = works[work].indexOf(name);
                // a new key restarts the animation of a star that stays lit
                return <li key={i < 0 ? name : name + id} className={i < 0 ? side : `${side} lit`} style={{ '--x': x, '--y': y, '--i': Math.max(i, 0) } as CSSProperties}><span>{name}</span></li>;
              })}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
