// Deenritm site: menu, header state, scroll reveal, hero tilt, tasbih demo.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  if (toggle && nav) {
    const set = open => { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', String(open)); };
    toggle.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  // Header background once the page scrolls
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reveal on scroll
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }

  // Hero phone tilts gently with the pointer
  const tilt = document.getElementById('tilt');
  if (tilt && !reduce && window.matchMedia('(pointer: fine)').matches) {
    const stage = tilt.closest('.stage');
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
    });
    stage.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
  }

  // Tasbih demo: 33 · 33 · 34
  const btn = document.getElementById('tasbih');
  if (btn) {
    const sets = [['SubhanAllah', 33], ['Alhamdulillah', 33], ['Allahu Akbar', 34]];
    let i = 0, n = 0;
    const word = document.getElementById('tasbih-word');
    const hint = document.getElementById('tasbih-hint');
    btn.addEventListener('click', () => {
      n++;
      if (n > sets[i][1]) { i = (i + 1) % sets.length; n = 1; }
      btn.textContent = n;
      word.textContent = sets[i][0];
      hint.textContent = `${n} of ${sets[i][1]}`;
      if (navigator.vibrate) navigator.vibrate(8);
    });
  }

  document.querySelectorAll('.year').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
