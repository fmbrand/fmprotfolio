{
  const $ = id => document.getElementById(id);
  const stage = $('stage'), me = document.querySelector('.me'), ticket = $('ticket'), again = $('again'), motion = $('motion');
  const scenes = [...document.querySelectorAll('.scene')];
  const seen = new Set();
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Bug hunt: bugs circle the portrait, and catching all of them ships the build */
  const reports = [
    'Coupon applied twice',
    'Cart total is off by one',
    'Driver arrived before the booking',
    'Button works on the third tap',
    'Vendor can open the admin panel',
    'Order is delivered and cancelled'
  ];
  let bugs = [], orbit, clock = 12;

  function measure() {
    const s = stage.getBoundingClientRect(), m = me.getBoundingClientRect();
    orbit = {
      x: m.left - s.left + m.width / 2,
      y: m.top - s.top + m.height * .46,
      rx: Math.min(m.width * .52, s.width / 2 - 34),
      ry: m.height * .49
    };
  }

  function place(b) {
    const wob = 1 + .07 * Math.sin(b.a * 3 + b.i);
    const x = orbit.x + orbit.rx * wob * Math.cos(b.a), y = orbit.y + orbit.ry * wob * Math.sin(b.a);
    const dx = -orbit.rx * Math.sin(b.a) * b.dir, dy = orbit.ry * Math.cos(b.a) * b.dir;
    b.el.style.transform = `translate(${x}px, ${y}px) rotate(${Math.atan2(dy, dx) * 180 / Math.PI + 90}deg)`;
  }

  function release() {
    bugs.forEach(b => b.el.remove());
    stage.classList.remove('shipped');
    again.hidden = true;
    $('list').replaceChildren(...reports.map(text => Object.assign(document.createElement('li'), { textContent: text })));
    measure();
    bugs = reports.map((text, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'bug';
      el.setAttribute('aria-label', `Catch bug: ${text}`);
      el.innerHTML = '<svg aria-hidden="true"><use href="#bug"/></svg>';
      const b = { el, i, a: i * Math.PI / 3 + .4, dir: i % 2 ? 1 : -1, speed: .12 + i * .02 };
      el.onclick = () => grab(b);
      stage.append(el);
      place(b);
      return b;
    });
    ticket.textContent = `Catch ${bugs.length} bugs to ship`;
  }

  function grab(b) {
    const hadFocus = document.activeElement === b.el;
    b.el.classList.add('caught');
    b.el.disabled = true;
    $('list').children[b.i].className = 'fixed';
    bugs = bugs.filter(x => x !== b);
    setTimeout(() => b.el.remove(), 450);
    ticket.textContent = bugs.length ? `${bugs.length} open ${bugs.length > 1 ? 'bugs' : 'bug'} left` : 'All fixed. Ready to release!';
    if (!bugs.length) { stage.classList.add('shipped'); again.hidden = false; }
    if (hadFocus) (bugs[0]?.el ?? again).focus({ preventScroll: true });
  }
  again.onclick = () => { release(); bugs[0].el.focus({ preventScroll: true }); };
  $('board').hidden = false;

  /* The name: each letter stretches as the pointer gets close */
  const name = $('name'), full = name.textContent;
  let n = 0;
  name.innerHTML = `<span class="sr">${full}</span><span aria-hidden="true">` +
    full.split(' ').map(w => `<span class="w">${[...w].map(l => `<b><i style="--i:${n++}">${l}</i></b>`).join('')}</span>`).join(' ') + '</span>';
  const letters = [...name.querySelectorAll('b')].map(el => ({ el, s: 1 }));
  const drift = [...document.querySelectorAll('.drift')];
  const mouse = { x: .5, y: .4, sx: .5, sy: .4, on: false };
  if (matchMedia('(hover: hover)').matches) {
    stage.onpointermove = e => {
      const r = stage.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = (e.clientY - r.top) / r.height;
      mouse.on = true;
    };
    stage.onpointerleave = () => { mouse.on = false; mouse.x = .5; mouse.y = .4; };
  }

  function layout() {
    measure();
    bugs.forEach(place);
    const s = stage.getBoundingClientRect();
    for (const l of letters) l.x = (l.el.getBoundingClientRect().left + l.el.offsetWidth / 2 - s.left) / s.width;
  }

  /* Moving light behind the portrait. The CSS gradient stays if WebGL is missing. */
  const canvas = $('light'), gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  let paint = () => {};
  if (gl) {
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `precision highp float;
      uniform vec2 r,m,o;uniform float t,w;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
      void main(){
        vec2 u=gl_FragCoord.xy/r,p=(gl_FragCoord.xy-o)/min(r.x,r.y);
        vec2 q=vec2(fbm(p*1.6+t*.09),fbm(p*1.6+4.-t*.07));
        float f=fbm(p*2.2+q*2.4+vec2(0.,t*.05));
        float rays=pow(.5+.5*sin((p.x+q.x*1.3)*9.+f*7.+t*.25),3.);
        float halo=exp(-4.6*dot(p,p));
        float cur=exp(-9.*dot(p-m,p-m));
        vec3 c=vec3(.022,.038,.095);
        c+=vec3(.05,.2,.82)*f*f*2.1*(.3+halo);
        c+=vec3(.2,.55,1.)*rays*halo*.62;
        c+=mix(vec3(.3,.5,1.),vec3(1.,.82,.25),w)*halo*(.3+.12*w);
        c+=vec3(1.,.42,.2)*cur*(.14+.24*f)*(1.-.6*w);
        c*=smoothstep(-.02,.42,u.y)*.75+.25;
        gl_FragColor=vec4(c+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.008,1.);
      }`));
    gl.linkProgram(prog);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(prog, 0, 'p');
      gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
      const U = Object.fromEntries(['r', 'm', 'o', 't', 'w'].map(k => [k, gl.getUniformLocation(prog, k)]));
      let won = 0;
      paint = t => {
        // half resolution is enough for soft light and keeps phones cool
        const w = Math.round(stage.clientWidth / 2), h = Math.round(stage.clientHeight / 2);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
        won += ((bugs.length ? 0 : 1) - won) * .04;
        gl.uniform2f(U.r, w, h);
        const ox = orbit.x / 2, oy = h - orbit.y / 2, unit = Math.min(w, h);
        gl.uniform2f(U.o, ox, oy);
        gl.uniform2f(U.m, (mouse.sx * w - ox) / unit, ((1 - mouse.sy) * h - oy) / unit);
        gl.uniform1f(U.t, t);
        gl.uniform1f(U.w, won);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    } else canvas.remove();
  } else canvas.remove();

  release();
  layout();
  document.fonts.ready.then(layout);
  me.decode().then(layout, () => {});
  new ResizeObserver(() => { layout(); paint(clock); }).observe(stage);

  /* Crosshair pointer: the dot is exact, the scope trails it and locks on to bugs */
  const aim = $('aim'), dot = $('dot'), root = document.documentElement, pointer = { on: false };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      if (!pointer.on) { pointer.ax = e.clientX; pointer.ay = e.clientY; pointer.on = true; }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      root.classList.toggle('aiming', !still);
      aim.classList.toggle('target', !!e.target.closest('.bug'));
      aim.classList.toggle('link', !!e.target.closest('a, button'));
    }, { passive: true });
    addEventListener('pointerdown', () => aim.classList.add('press'));
    addEventListener('pointerup', () => aim.classList.remove('press'));
    root.addEventListener('pointerleave', () => { root.classList.remove('aiming'); pointer.on = false; });
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05);
    last = now;
    if (!still && seen.has(stage)) {
      clock += dt;
      mouse.sx += (mouse.x - mouse.sx) * .07;
      mouse.sy += (mouse.y - mouse.sy) * .07;
      paint(clock);
      for (const l of letters) {
        const near = mouse.on ? Math.exp(-((l.x - mouse.sx) ** 2) * 90) : 0;
        const goal = 1 + near * .42 + .025 * Math.sin(clock * 1.4 + l.x * 9);
        l.s += (goal - l.s) * .12;
        l.el.style.transform = `scaleY(${l.s})`;
      }
      for (const d of drift) d.style.translate = `${(mouse.sx - .5) * d.dataset.d}px ${(mouse.sy - .4) * d.dataset.d}px`;
      for (const b of bugs) {
        if (b.el.matches(':hover, :focus-visible')) continue; // hold still so it can be caught
        b.a += b.dir * b.speed * dt;
        place(b);
      }
    }
    if (pointer.on) {
      pointer.ax += (pointer.x - pointer.ax) * .22;
      pointer.ay += (pointer.y - pointer.ay) * .22;
      aim.style.transform = `translate(${pointer.ax}px, ${pointer.ay}px)`;
    }
    requestAnimationFrame(frame);
  }
  paint(clock);
  requestAnimationFrame(frame);

  /* Only animate what is on screen */
  function sync() {
    for (const s of scenes) {
      if (still) { s.pauseAnimations(); s.setCurrentTime(7.6); }
      else if (seen.has(s)) s.unpauseAnimations();
      else s.pauseAnimations();
    }
    root.classList.toggle('still', still);
    if (still) root.classList.remove('aiming');
    motion.textContent = still ? 'Play motion' : 'Pause motion';
  }
  const watch = new IntersectionObserver(entries => {
    for (const e of entries) seen[e.isIntersecting ? 'add' : 'delete'](e.target);
    sync();
  });
  [stage, ...scenes].forEach(el => watch.observe(el));
  motion.onclick = () => { still = !still; sync(); };

  /* Figures count up once; the real value is already in the HTML */
  const count = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      count.unobserve(target);
      if (still) continue;
      const end = target.textContent, n = +target.dataset.n, t0 = performance.now();
      const step = now => {
        const p = Math.min((now - t0) / 1200, 1), v = n * (1 - (1 - p) ** 3);
        target.textContent = p < 1 ? (n % 1 ? v.toFixed(1) : Math.round(v).toLocaleString('en')) : end;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }, { threshold: .6 });
  document.querySelectorAll('[data-n]').forEach(el => count.observe(el));

  /* Agent runs */
  const runs = [
    null, // the first one is already in the HTML
    ['Audit the API for every role', 'List every route from the code, with the role it needs', 'Sign in as each role and call the routes it may use', 'Sort replies into working, access denied, not found and server error', 'Point to the likely cause of each server error', 'I decide what gets fixed, then the agent calls it again'],
    ['Explore the booking flow', 'Choose a goal from the requirement', 'Drive a sandboxed browser through Playwright MCP, with allowed tools only', 'Compare what happens with what the requirement says', 'Keep a full log of every action', 'Sensitive steps wait for my approval'],
    ['Write test cases for this requirement', 'Find the related project documents', 'Draft cases with steps, types and priorities', 'Drop any case whose source quote cannot be found', 'Flag duplicates and missing details', 'Cases stay drafts until I review them']
  ];
  const run = $('run'), picks = [...$('picks').children], ask = run.querySelector('.ask'), steps = [...run.querySelectorAll('li')];
  runs[0] = [ask.textContent, ...steps.map(li => li.lastChild.textContent)];
  steps.forEach((li, i) => li.style.setProperty('--i', i));
  const play = () => { run.classList.remove('play'); if (!still) { void run.offsetWidth; run.classList.add('play'); } };
  picks.forEach((b, k) => b.onclick = () => {
    picks.forEach(x => x.setAttribute('aria-pressed', x === b));
    [ask.textContent] = runs[k];
    steps.forEach((li, i) => { li.lastChild.textContent = runs[k][i + 1]; });
    play();
  });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); play(); } }, { threshold: .4 }).observe(run);

  /* AI QA Studio screens */
  $('steps').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    for (const x of $('steps').children) x.setAttribute('aria-pressed', x === b);
    const img = $('shot');
    img.classList.remove('swap');
    img.onload = () => { if (!still) img.classList.add('swap'); };
    img.src = `images/studio-${b.dataset.s}.webp`;
    img.alt = `AI QA Studio screen: ${b.dataset.t}`;
    $('cap').textContent = b.dataset.t;
  };

  /* Page tested = how far down you have scrolled */
  let best = 0;
  const progress = () => {
    const room = document.documentElement.scrollHeight - innerHeight;
    best = Math.max(best, room > 0 ? Math.min(100, Math.round(scrollY / room * 100)) : 100);
    $('pct').textContent = best + '%';
  };
  addEventListener('scroll', progress, { passive: true });
  progress();
  $('runner').hidden = false;
}
