// Christmas theme: the nav logo inside a snow globe, plus light snowfall over the whole page.
import { mountSnowGlobe } from './snowglobe.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// the logo is ~4:1: centred on a 2:1 night-sky card, wide enough that the globe's mirrored texture wrap never shows a second logo
const logo = new Image();
logo.onload = () => {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 1024);
  sky.addColorStop(0, '#0b1f6b');
  sky.addColorStop(1, '#04060f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 2048, 1024);
  const w = 1000, h = w * logo.naturalHeight / logo.naturalWidth;
  ctx.drawImage(logo, (2048 - w) / 2, 1024 * 0.44 - h / 2, w, h);
  const image = c.toDataURL();
  document.querySelectorAll('.nav .snow-globe').forEach((el) => {
    // the host is larger than the globe (see .snow-globe in styles.css) so it has room to be dragged
    const hint = document.createElement('span');
    hint.className = 'drag-hint';
    hint.textContent = '¡Arrástrame!';
    el.appendChild(hint);
    mountSnowGlobe(el, {
      image, size: 0.59, snowCount: 3000, flakeSize: 0.6, aberration: 0.08, idleSwirl: 0.2,
      draggable: true, onDragStart: () => hint.classList.add('is-gone')
    });
  });
};
logo.src = '/assets/trackerflow-logo.webp';

// tab pill indicator: moves the pill under the selected tab and shows its panel; arrow keys move between tabs
document.querySelectorAll('.tabs').forEach((root) => {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const pill = root.querySelector('.tabs-pill');
  let active = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  const place = () => {
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.transform = `translateX(${active.offsetLeft}px)`;
  };
  const select = (tab, focus) => {
    active = tab;
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
    place();
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (step) {
        e.preventDefault();
        select(tabs[(i + step + tabs.length) % tabs.length], true);
      }
    });
  });
  select(active);
  new ResizeObserver(place).observe(root.querySelector('.tabs-list')); // web font swap changes tab widths
});

// promo countdown to data-end; keeps the static "Solo hasta el 25 de diciembre" text and appends the time left
document.querySelectorAll('.xmas-countdown').forEach((el) => {
  const end = new Date(el.dataset.end).getTime();
  const label = el.textContent;
  const b = document.createElement('b');
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    b.textContent = `quedan ${Math.floor(s / 86400)}d ${pad(Math.floor(s / 3600) % 24)}h ${pad(Math.floor(s / 60) % 60)}m ${pad(s % 60)}s`;
    if (!s) clearInterval(timer);
  };
  el.textContent = `${label} · `;
  el.append(b);
  const timer = setInterval(tick, 1000);
  tick();
});

// Santa's sleigh: a hand-drawn SVG silhouette that flies an arc over the planet every ~25 s.
// It sits between the planet canvas (z 0) and the page (z 1), so it never covers text.
if (!reduced) {
  const deer = (x, y) => `<g transform="translate(${x} ${y})">
    <ellipse cx="20" cy="20" rx="14" ry="6"/>
    <path d="M30 17 38 8h6l2 2-6 2-6 8Z"/>
    <path class="line" d="M39 8 36 1M37 4l-4-1M41 8l2-7M42 4l4-2M31 22l9 5M29 23l8 7M10 22l-9 3M12 23l-8 7M7 18l-4-2"/>
  </g>`;
  const santa = document.createElement('div');
  santa.className = 'santa';
  santa.setAttribute('aria-hidden', 'true');
  santa.innerHTML = `<span class="santa-trail"></span><svg viewBox="0 0 250 60">
    <path class="line" d="M64 42 Q80 34 98 30M64 42 Q120 30 152 24M64 42 Q150 26 206 18"/>
    <circle cx="20" cy="30" r="8"/>
    <path d="M26 36q0-10 8-10t8 10Z"/>
    <circle cx="34" cy="22" r="4"/>
    <path d="M31 19 36 11 42 14 38 19Z"/><circle cx="42.5" cy="14.5" r="2"/>
    <path d="M6 30 12 46h46q6 0 6-8l-4-2H18l-4-10q-2-4-6-2Z"/>
    <path class="line" d="M2 50h60q10 0 10-8q0-4-4-3M16 46v4M54 46v4"/>
    ${deer(84, 18)}${deer(138, 12)}${deer(192, 6)}
  </svg>`;
  document.body.appendChild(santa);

  // quadratic arc across the viewport, rising left to right; the sleigh tilts along the curve
  const fly = () => {
    const w = innerWidth, h = innerHeight, sw = santa.offsetWidth;
    const p0 = [-sw - 40, h * 0.5], p1 = [w * 0.5, h * 0.02], p2 = [w + 40, h * 0.3];
    const frames = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
      const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
      frames.push({ transform: `translate(${x}px, ${y}px) rotate(${Math.atan2(dy, dx)}rad)`, opacity: t < 0.05 || t > 0.95 ? 0 : 1 });
    }
    santa.animate(frames, { duration: 9000, easing: 'linear' });
  };
  setTimeout(() => { fly(); setInterval(() => { if (!document.hidden) fly(); }, 25000); }, 3000);
}

// page snowfall: a fixed 2D canvas above the content that ignores the mouse
if (!reduced) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener('resize', resize);
  const flakes = Array.from({ length: Math.round(Math.min(140, w / 9)) }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.8 + Math.random() * 2.2,
    s: 0.3 + Math.random() * 0.9,
    p: Math.random() * Math.PI * 2
  }));
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    for (const f of flakes) {
      f.y += (18 + f.r * 14) * f.s * dt;
      f.x += Math.sin(now / 1600 + f.p) * 12 * dt;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      ctx.moveTo(f.x + f.r, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    }
    ctx.fill();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
