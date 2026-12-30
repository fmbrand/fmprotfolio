import { orbit } from '../lib/orbit';
import { isStill } from '../lib/still';

/* Bug hunt: bugs circle the portrait, and catching all of them ships the build */
const reports = [
  'Coupon applied twice',
  'Cart total is off by one',
  'Driver arrived before the booking',
  'Button works on the third tap',
  'Vendor can open the admin panel',
  'Order is delivered and cancelled'
];
interface Bug { el: HTMLButtonElement; text: string; i: number; angle: number; dir: number }

const portrait = document.getElementById('portrait')!, ticket = document.getElementById('ticket')!;
const again = document.getElementById('again') as HTMLButtonElement;
let bugs: Bug[] = [], ring = { x: 0, y: 0, rx: 0, ry: 0 };

/** A point on the rounded frame, so bugs crawl along it and never cover the face or the text */
function edge(angle: number) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const reach = (Math.abs(c / ring.rx) ** 9 + Math.abs(s / ring.ry) ** 9) ** (-1 / 9);
  return [ring.x + reach * c, ring.y + reach * s];
}

function place(b: Bug) {
  const [x, y] = edge(b.angle), [nx, ny] = edge(b.angle + b.dir * 0.02);
  b.el.style.transform = `translate(${x}px, ${y}px) rotate(${(Math.atan2(ny - y, nx - x) * 180) / Math.PI + 90}deg)`;
}

function measure() {
  const r = portrait.getBoundingClientRect();
  // stay inside the screen on phones
  ring = { x: r.width / 2, y: r.height / 2, rx: Math.min(r.width / 2 + 4, document.documentElement.clientWidth / 2 - 26), ry: r.height / 2 + 2 };
  bugs.forEach(place);
}

function release() {
  portrait.classList.remove('shipped');
  again.hidden = true;
  ticket.textContent = `${reports.length} bugs are loose. Catch them.`;
  bugs = reports.map((text, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'bug';
    el.setAttribute('aria-label', `Catch bug: ${text}`);
    el.innerHTML = '<svg aria-hidden="true"><use href="#bug"/></svg>';
    const b: Bug = { el, text, i, angle: (i * Math.PI) / 3 + 0.4, dir: i % 2 ? 1 : -1 };
    el.onclick = () => grab(b);
    portrait.append(el);
    return b;
  });
  measure();
}

function grab(b: Bug) {
  const hadFocus = document.activeElement === b.el;
  b.el.classList.add('caught');
  b.el.disabled = true;
  bugs = bugs.filter(x => x !== b);
  setTimeout(() => b.el.remove(), 450);
  ticket.textContent = bugs.length ? `Fixed: ${b.text}. ${bugs.length} left.` : 'All fixed. Ready to release!';
  if (!bugs.length) { portrait.classList.add('shipped'); again.hidden = false; }
  if (hadFocus) (bugs[0]?.el ?? again).focus({ preventScroll: true });
}

again.onclick = () => { release(); bugs[0].el.focus({ preventScroll: true }); };
release();
new ResizeObserver(measure).observe(portrait);
orbit(document.getElementById('orbit') as HTMLCanvasElement, { nodes: 26 });

let raf = 0, last = 0;
function frame(now: number) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (isStill()) return;
  for (const b of bugs) {
    if (b.el.matches(':hover, :focus-visible')) continue; // hold still so it can be caught
    b.angle += b.dir * (0.12 + b.i * 0.02) * dt;
    place(b);
  }
}
new IntersectionObserver(([e]) => {
  cancelAnimationFrame(raf);
  if (e.isIntersecting) raf = requestAnimationFrame(frame);
}).observe(portrait);
