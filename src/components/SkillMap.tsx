import { useState } from 'react';
import { skills, works } from '../data/profile';

type Work = keyof typeof works;

export default function SkillMap() {
  const [work, setWork] = useState<Work>('all');
  return (
    <>
      <div className="pills" role="group" aria-label="Highlight the skills used in">
        {(Object.keys(works) as Work[]).map(w => <button key={w} type="button" aria-pressed={w === work} onClick={() => setWork(w)}>{works[w]}</button>)}
      </div>
      <div className="panel skills">
        {skills.map(({ group, items }) => (
          <div key={group}>
            <h3>{group}</h3>
            <ul>{items.map(([name, used]) => <li key={name} className={work !== 'all' && used.includes(work) ? 'lit' : undefined}>{name}</li>)}</ul>
          </div>
        ))}
      </div>
    </>
  );
}
