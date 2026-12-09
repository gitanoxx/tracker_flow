// Accordion with background visuals (vanilla port of AccordionOS).
// One step open at a time; autoplay every 3.5 s, paused while hovered/focused or with reduced motion.
// Keys (only while hovered or focused inside): ↑/↓/←/→, W/S, 1-5, Escape closes.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n) => String(n).padStart(2, '0');

document.querySelectorAll('.acc').forEach((root) => {
  const pills = [...root.querySelectorAll('.acc-pill')];
  const heads = pills.map((p) => p.querySelector('.acc-head'));
  const layers = [...root.querySelectorAll('.acc-layer')]; // [0] is shown when nothing is open
  const deck = root.querySelector('.acc-deck');
  const count = root.querySelector('.acc-count');
  const n = pills.length;
  let active = null;
  let hover = false;

  const set = (i) => {
    active = i;
    pills.forEach((p, k) => {
      p.classList.toggle('is-open', k === i);
      heads[k].setAttribute('aria-expanded', k === i);
    });
    layers.forEach((l, k) => l.classList.toggle('is-on', k === (i === null ? 0 : i + 1)));
    deck.classList.toggle('is-on', i !== null);
    if (i !== null) count.textContent = `${pad(i + 1)} / ${pad(n)}`;
  };
  const step = (d) => set(active === null ? 0 : (active + d + n) % n);

  heads.forEach((h, k) => h.addEventListener('click', () => set(active === k ? null : k)));
  root.querySelectorAll('.acc-nav').forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.step))));
  root.addEventListener('mouseenter', () => { hover = true; });
  root.addEventListener('mouseleave', () => { hover = false; });
  const engaged = () => hover || root.contains(document.activeElement);

  if (!reduced) setInterval(() => { if (!engaged() && !document.hidden) step(1); }, 3500);

  addEventListener('keydown', (e) => {
    if (!engaged() || e.target.isContentEditable || /^(input|textarea|select)$/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowdown' || k === 'arrowright' || k === 's') step(1);
    else if (k === 'arrowup' || k === 'arrowleft' || k === 'w') step(-1);
    else if (k === 'escape') set(null);
    else if (/^[1-5]$/.test(k) && Number(k) <= n) set(Number(k) - 1);
    else return;
    e.preventDefault();
  });

  set(0);
});
