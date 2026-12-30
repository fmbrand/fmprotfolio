import { useState } from 'react';
import { screens } from '../data/profile';
import { isStill } from '../lib/still';

export default function StudioScreens() {
  const [[file, , caption], pick] = useState(screens[0]);
  return (
    <>
      <div className="pills" role="group" aria-label="Choose an AI QA Studio screen">
        {screens.map(s => <button key={s[0]} type="button" aria-pressed={s[0] === file} onClick={() => pick(s)}>{s[1]}</button>)}
      </div>
      <figure className="panel screen">
        <img
          src={`images/studio-${file}.webp`} width="1440" height="900" alt={`AI QA Studio screen: ${caption}`}
          onLoad={e => { if (!isStill()) e.currentTarget.animate([{ opacity: 0.3, transform: 'translateY(14px)' }, {}], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' }); }}
        />
        <figcaption aria-live="polite">{caption}</figcaption>
      </figure>
    </>
  );
}
