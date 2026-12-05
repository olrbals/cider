// 12-06 — scroll progress for the new chapters (name story, lineup, everyday)
// and the lineup's click-to-read. Progress = how far the sticky stage has run.
(() => {
  const clamp = v => Math.max(0, Math.min(1, v));
  const progress = el => {
    const r = el.getBoundingClientRect();
    const run = Math.max(1, el.offsetHeight - innerHeight);
    return clamp(-r.top / run);
  };
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.5 6.6-.8z"/></svg>';

  // ---- 이름: 七姓 → 七星, seven stars light one by one ----
  const name = document.getElementById('name');
  const starsBox = name && name.querySelector('.name-story__stars');
  if (starsBox) starsBox.innerHTML = STAR.repeat(7);
  const stars = starsBox ? [...starsBox.children] : [];

  // ---- 확장: bubbles spread from the original ----
  const lineup = document.getElementById('lineup');
  const lineupStage = lineup && lineup.querySelector('.lineup__stage');
  const desc = lineup && lineup.querySelector('.lineup__desc');
  const items = lineup ? [...lineup.querySelectorAll('.lineup__item')] : [];
  items.forEach(btn => {
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => {
      items.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      const label = btn.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').trim();
      desc.innerHTML = '<b>' + label + '</b> · ' + btn.dataset.desc;
    });
  });

  // ---- 일상: one can, four moments ----
  const everyday = document.getElementById('everyday');
  const words = everyday ? [...everyday.querySelectorAll('.everyday__word')] : [];
  const caps = everyday ? [...everyday.querySelectorAll('.everyday__captions li')] : [];

  let raf = 0;
  function update() {
    raf = 0;
    if (name) {
      const p = progress(name);
      name.classList.toggle('is-star', p > .45);
      const lit = Math.round(clamp((p - .45) / .4) * 7);
      stars.forEach((s, i) => s.classList.toggle('is-on', i < lit));
    }
    if (lineupStage) {
      const p = progress(lineup);
      const r = lineup.getBoundingClientRect();
      const enter = clamp(1 - r.top / innerHeight);           // starts while the section rises in
      const spread = clamp(enter * .5 + p * 1.2);
      const eased = 1 - Math.pow(1 - spread, 3);
      lineupStage.style.setProperty('--spread', eased.toFixed(3));
    }
    if (everyday) {
      const p = progress(everyday);
      const idx = Math.min(3, Math.floor(p * 4));
      everyday.dataset.active = idx;
      words.forEach((w, i) => w.classList.toggle('is-on', i === idx));
      caps.forEach((c, i) => c.classList.toggle('is-on', i === idx));
    }
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(update); });
  update();
})();
