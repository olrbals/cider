// 12-06 — chapter navigation. A star per chapter: click jumps to it,
// the star of the chapter in view is filled, stars already passed stay soft-filled.
(() => {
  const links = [...document.querySelectorAll('.chapter-nav a[data-chapter]')];
  if (!links.length) return;
  const items = links.map(a => ({ a, el: document.getElementById(a.dataset.chapter) })).filter(i => i.el);

  // A pinned section sits inside GSAP's pin-spacer; measure the spacer so the
  // jump lands at the start of the scene, not wherever the pinned box is now.
  const anchorOf = el => (el.parentElement && el.parentElement.classList.contains('pin-spacer')) ? el.parentElement : el;
  const absTop = el => anchorOf(el).getBoundingClientRect().top + scrollY;

  items.forEach(({ a, el }) => {
    a.addEventListener('click', e => {
      e.preventDefault();
      scrollTo({ top: Math.ceil(absTop(el)) + 1, behavior: 'instant' });
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    });
  });

  let raf = 0;
  function update() {
    raf = 0;
    const line = scrollY + innerHeight * 0.4;
    let current = -1;
    items.forEach((it, i) => { if (absTop(it.el) <= line) current = i; });
    items.forEach(({ a }, i) => {
      if (i === current) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
      if (i <= current) a.classList.add('is-visited');
    });
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(update); });
  addEventListener('load', update);
  update();
})();
