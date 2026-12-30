import { isStill } from '../lib/still';

const root = document.documentElement;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/* Motion: pause button, system setting, and only animate what is on screen */
const scenes = document.querySelectorAll<SVGSVGElement>('svg.scene'), seen = new Set<Element>(), motion = $('motion');
function sync() {
  const still = isStill();
  for (const s of scenes) {
    if (still) { s.pauseAnimations(); s.setCurrentTime(7.6); }
    else if (seen.has(s)) s.unpauseAnimations();
    else s.pauseAnimations();
  }
  motion.setAttribute('aria-label', still ? 'Play motion' : 'Pause motion');
}
root.classList.toggle('still', matchMedia('(prefers-reduced-motion: reduce)').matches);
const watch = new IntersectionObserver(entries => {
  for (const e of entries) seen[e.isIntersecting ? 'add' : 'delete'](e.target);
  sync();
});
scenes.forEach(s => watch.observe(s));
motion.onclick = () => { root.classList.toggle('still'); sync(); };
sync();

/* Theme: dark first, and the choice is remembered (read in the page head) */
const theme = $('theme');
const label = () => theme.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Use dark theme' : 'Use light theme');
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage is blocked: the choice lasts for this visit */ }
  label();
};
label();

/* Menu on small screens */
const menu = $('menu'), nav = $('nav');
const open = (yes: boolean) => { menu.setAttribute('aria-expanded', String(yes)); nav.classList.toggle('open', yes); };
menu.onclick = () => open(menu.getAttribute('aria-expanded') !== 'true');
nav.onclick = e => { if ((e.target as Element).closest('a')) open(false); };
addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); menu.focus(); }
});

/* Mark the section being read */
const links = new Map([...nav.querySelectorAll('a')].map(a => [a.hash.slice(1), a]));
const spy = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (e.isIntersecting) links.get(e.target.id)?.setAttribute('aria-current', 'true');
    else links.get(e.target.id)?.removeAttribute('aria-current');
  }
}, { rootMargin: '-40% 0px -59%' });
links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

/* Contact form: opens the visitor's own email app, nothing is sent from here */
$<HTMLFormElement>('mail').onsubmit = e => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  const subject = encodeURIComponent(`Message from ${data.get('name')}`), body = encodeURIComponent(String(data.get('message')));
  location.href = `mailto:faizulislam837@gmail.com?subject=${subject}&body=${body}`;
};
