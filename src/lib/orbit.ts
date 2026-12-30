import { isStill } from './still';

interface Options {
  nodes: number;
  /** Draws the glowing sphere in the middle */
  core?: boolean;
  /** How many nodes are lit and linked to the core */
  lit?: () => number;
}

/** Draws nodes circling in 3D. Returns a function that stops it. */
export function orbit(canvas: HTMLCanvasElement, { nodes, core = false, lit = () => 0 }: Options) {
  const c = canvas.getContext('2d');
  if (!c) return () => {};
  const points = Array.from({ length: nodes }, (_, i) => {
    const y = 1 - ((i + 0.5) / nodes) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return { x: r * Math.cos(a), y, z: r * Math.sin(a), far: 0.78 + ((i * 7) % 5) / 18 };
  });
  let raf = 0, turn = 0.6, last = 0, drawn = '';

  function draw(now: number) {
    raf = requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!isStill()) turn += dt * 0.16;

    const scale = Math.min(devicePixelRatio, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    const light = document.documentElement.dataset.theme === 'light', on = lit();
    // paused and nothing new to show: leave the picture as it is
    const state = [turn, w, h, light, on].join();
    if (state === drawn) return;
    drawn = state;

    const mint = light ? '10,122,85' : '95,240,180', sun = light ? '176,120,0' : '255,210,63';
    c!.setTransform(scale, 0, 0, scale, 0, 0);
    c!.clearRect(0, 0, w, h);
    c!.translate(w / 2, h / 2);
    const rx = w / 2 - 14, ry = h / 2 - 14, size = Math.min(rx, ry);

    c!.lineWidth = 1;
    for (const tilt of [-0.5, 0.45]) {
      c!.strokeStyle = `rgba(${mint},.22)`;
      c!.beginPath();
      c!.ellipse(0, 0, rx * 0.94, ry * 0.46, tilt, 0, 7);
      c!.stroke();
    }

    const placed = points.map((p, i) => {
      const x = p.x * Math.cos(turn) - p.z * Math.sin(turn), z = p.x * Math.sin(turn) + p.z * Math.cos(turn);
      // lit nodes are spread over the list so they don't bunch up
      return { x: x * rx * p.far, y: p.y * ry * p.far, z, lit: i % 5 === 2 && Math.floor(i / 5) < on };
    }).sort((a, b) => a.z - b.z);

    const node = (p: (typeof placed)[number]) => {
      const near = (p.z + 1) / 2, r = (p.lit ? 5 : 2.4) + near * 3, tone = p.lit ? sun : mint;
      if (core) {
        c!.strokeStyle = `rgba(${tone},${p.lit ? 0.8 : 0.07 + near * 0.08})`;
        c!.lineWidth = p.lit ? 1.5 : 1;
        c!.beginPath();
        c!.moveTo(0, 0);
        c!.lineTo(p.x, p.y);
        c!.stroke();
      }
      if (p.lit) {
        const glow = c!.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
        glow.addColorStop(0, `rgba(${sun},.5)`);
        glow.addColorStop(1, `rgba(${sun},0)`);
        c!.fillStyle = glow;
        c!.beginPath();
        c!.arc(p.x, p.y, r * 4, 0, 7);
        c!.fill();
      }
      c!.fillStyle = `rgba(${tone},${p.lit ? 1 : 0.25 + near * 0.6})`;
      c!.beginPath();
      c!.arc(p.x, p.y, r, 0, 7);
      c!.fill();
    };

    placed.filter(p => p.z < 0).forEach(node);
    if (core) {
      const r = size * 0.27;
      const halo = c!.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 2.3);
      halo.addColorStop(0, `rgba(${mint},.42)`);
      halo.addColorStop(1, `rgba(${mint},0)`);
      c!.fillStyle = halo;
      c!.beginPath();
      c!.arc(0, 0, r * 2.3, 0, 7);
      c!.fill();
      const ball = c!.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.05, 0, 0, r);
      ball.addColorStop(0, light ? '#fff' : '#d9ffee');
      ball.addColorStop(0.22, light ? '#7fd8b4' : '#2f8f68');
      ball.addColorStop(0.75, light ? '#0a7a55' : '#062019');
      ball.addColorStop(1, `rgb(${mint})`);
      c!.fillStyle = ball;
      c!.beginPath();
      c!.arc(0, 0, r, 0, 7);
      c!.fill();
    }
    placed.filter(p => p.z >= 0).forEach(node);
  }

  // only draw while it is on screen
  const watch = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting) raf = requestAnimationFrame(draw);
  });
  watch.observe(canvas);
  return () => { watch.disconnect(); cancelAnimationFrame(raf); };
}
