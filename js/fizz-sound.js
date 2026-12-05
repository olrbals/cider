// 12-06 — FEEL THE FIZZ, heard. Sound is off until the visitor turns it on;
// then a click anywhere in the section plays a can opening and the fizz after it.
// Everything is synthesised with Web Audio (no audio files), and nothing loops.
(() => {
  const section = document.getElementById('korea');
  const btn = section && section.querySelector('.fizz-sound');
  if (!btn) return;
  const label = btn.querySelector('.fizz-sound__label');
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) { btn.hidden = true; return; }
  let ctx = null, on = false, noise = null;

  function noiseBuffer() {
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
  function burst(t, dur, freq, q, gain, type = 'bandpass') {
    const src = ctx.createBufferSource(); src.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(t, Math.random()); src.stop(t + dur + 0.02);
  }
  function open() {
    const t = ctx.currentTime + 0.01;
    burst(t, 0.05, 2600, 1.2, 0.5);                 // the tab's click
    burst(t + 0.02, 0.45, 5200, 0.6, 0.35, 'highpass'); // pssht
    fizz(t + 0.25, 1.6, 90);
  }
  function fizz(t, dur, count) {
    for (let i = 0; i < count; i++) {               // tiny bubbles popping, thinning out
      const at = t + dur * Math.pow(Math.random(), 1.6);
      burst(at, 0.012 + Math.random() * 0.02, 3000 + Math.random() * 6000, 8, 0.05 + Math.random() * 0.08);
    }
  }
  function set(next) {
    on = next;
    btn.setAttribute('aria-pressed', String(on));
    label.textContent = on ? '소리 끄기' : '소리 켜고 터뜨려 보기';
  }
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (!ctx) { ctx = new Ctx(); noise = noiseBuffer(); }
    if (ctx.state === 'suspended') ctx.resume();
    set(!on);
    if (on) open();
  });
  section.addEventListener('click', () => { if (on && ctx) { burst(ctx.currentTime, 0.04, 2400, 1.4, 0.3); fizz(ctx.currentTime + 0.03, 0.9, 40); } });
  // Leaving the section turns the sound off again, so nothing surprises later.
  new IntersectionObserver(([en]) => { if (!en.isIntersecting && on) set(false); }).observe(section);
})();
