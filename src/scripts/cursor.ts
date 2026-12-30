import { isStill } from '../lib/still';

/* Crosshair pointer: the dot is exact, the scope trails it and locks on to bugs */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const root = document.documentElement, aim = document.getElementById('aim')!, dot = document.getElementById('dot')!;
  let on = false, x = 0, y = 0, ax = 0, ay = 0;
  const follow = () => {
    ax += (x - ax) * 0.22;
    ay += (y - ay) * 0.22;
    aim.style.transform = `translate(${ax}px, ${ay}px)`;
    if (on) requestAnimationFrame(follow);
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX;
    y = e.clientY;
    if (!on) { on = true; ax = x; ay = y; follow(); }
    dot.style.transform = `translate(${x}px, ${y}px)`;
    const over = e.target as Element;
    root.classList.toggle('aiming', !isStill() && !over.closest('input, textarea'));
    aim.classList.toggle('target', !!over.closest('.bug'));
    aim.classList.toggle('link', !!over.closest('a, button'));
  }, { passive: true });
  addEventListener('pointerdown', () => aim.classList.add('press'));
  addEventListener('pointerup', () => aim.classList.remove('press'));
  root.addEventListener('pointerleave', () => { root.classList.remove('aiming'); on = false; });
}
