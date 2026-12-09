// Nav tab pill: slides to the hovered link, otherwise rests on the current page (aria-current).
const bar = document.querySelector('.nav-links');
if (bar) {
  const links = [...bar.querySelectorAll('a')];
  const pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  bar.prepend(pill);

  const current = links.find((a) => a.getAttribute('aria-current') === 'page') || null;
  const show = (a) => {
    links.forEach((l) => l.classList.toggle('is-on', l === a));
    if (!a) {
      pill.style.opacity = '0';
      return;
    }
    pill.style.width = `${a.offsetWidth}px`;
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
    pill.style.opacity = '1';
  };

  links.forEach((a) => {
    a.addEventListener('mouseenter', () => show(a));
    a.addEventListener('focus', () => show(a));
  });
  bar.addEventListener('mouseleave', () => show(current));
  bar.addEventListener('focusout', () => show(current));

  show(current);
  new ResizeObserver(() => show(bar.querySelector('.is-on'))).observe(bar); // web font swap changes link widths
}
