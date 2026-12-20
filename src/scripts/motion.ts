/* The page's motion. Only opacity and transform change, so iPhone Safari
   keeps it smooth. Everything stays still when "reduce motion" is on
   (home.css then shows the skins as a plain list). */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* [data-reveal] blocks slide up once as they come on screen */
export function wireReveal() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
  if (reduced() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

/* the phone demo: steps through the real screens while it's on screen;
   tapping a step jumps to it */
export function wireDemo() {
  const screen = document.getElementById('demo-screen');
  if (!screen) return;
  const imgs = [...screen.querySelectorAll<HTMLImageElement>('.scr')];
  const steps = [...document.querySelectorAll<HTMLButtonElement>('.demo__step')];
  const STEP_MS = 3400;
  let i = 0;
  let timer = 0;
  let running = false;

  const show = (n: number) => {
    i = (n + imgs.length) % imgs.length;
    imgs.forEach((img, k) => img.classList.toggle('is-on', k === i));
    screen.style.background = imgs[i].dataset.bg ?? '';
    steps.forEach((s, k) => {
      s.classList.toggle('is-on', k === i);
      s.setAttribute('aria-pressed', String(k === i));
      s.classList.remove('is-timing');
    });
    window.clearTimeout(timer);
    if (running) {
      void steps[i].offsetWidth; /* restart the progress line */
      steps[i].classList.add('is-timing');
      timer = window.setTimeout(() => show(i + 1), STEP_MS);
    }
  };

  steps.forEach((s, k) => s.addEventListener('click', () => show(k)));
  if (reduced() || !('IntersectionObserver' in window)) return;

  new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      running = e.isIntersecting;
      show(i);
    });
  }, { threshold: 0.45 }).observe(screen);
}

/* the skins: the stage is pinned (position: sticky) while the tall track
   scrolls past, and how far through the track you are picks the level */
export function wireLevels() {
  const track = document.getElementById('lv-track');
  const stage = document.getElementById('lv-stage');
  if (!track || !stage || reduced()) return;
  const slides = [...stage.querySelectorAll<HTMLElement>('.lv__slide')];
  const dots = [...stage.querySelectorAll<HTMLElement>('.lv__dots span')];
  const rail = [...stage.querySelectorAll<HTMLElement>('.lv__rail li')];
  let current = -1;
  let ticking = false;
  let near = false;

  const set = (n: number) => {
    if (n === current) return;
    current = n;
    slides.forEach((s, k) => {
      s.classList.toggle('is-on', k === n);
      s.classList.toggle('is-past', k < n);
    });
    dots.forEach((d, k) => d.classList.toggle('is-on', k <= n));
    rail.forEach((r, k) => r.classList.toggle('is-on', k === n));
    stage.classList.toggle('is-gold', n === slides.length - 1);
  };

  const update = () => {
    ticking = false;
    const box = track.getBoundingClientRect();
    const run = box.height - stage.offsetHeight;
    const p = run > 0 ? Math.min(1, Math.max(0, -box.top / run)) : 0;
    /* the last level gets a little more room: it stays up as the page moves on */
    set(Math.min(slides.length - 1, Math.floor(p * (slides.length - 0.4))));
  };

  const onScroll = () => {
    if (!near || ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  /* only listen while the section is anywhere near the screen */
  new IntersectionObserver((entries) => {
    near = entries[0].isIntersecting;
    if (near) onScroll();
  }, { rootMargin: '100px 0px' }).observe(track);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  document.documentElement.classList.add('lv-on');
  set(0);
}

/* the Rilo world: whichever section crosses the middle of the screen
   picks the sky (grass, bamboo, sunset, snow, sakura) and they crossfade */
export function wireThemes() {
  const skies = [...document.querySelectorAll<HTMLElement>('.sky')];
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  let current = 'grass';
  const set = (id: string) => {
    if (id === current) return;
    const sky = skies.find((s) => s.dataset.theme === id);
    if (!sky) return;
    current = id;
    skies.forEach((s) => s.classList.toggle('is-on', s === sky));
    if (meta && sky.dataset.color) meta.content = sky.dataset.color;
  };
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) set((e.target as HTMLElement).dataset.theme ?? 'grass'); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll<HTMLElement>('main [data-theme]').forEach((s) => io.observe(s));
}
