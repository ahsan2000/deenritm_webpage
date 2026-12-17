// Deenritm site: menu, header state, scroll reveal, hero tilt, pinned day scene, tasbih demo.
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

  // Story: the scene stays put while scrolling moves the day from Fajr to Isha
  const story = document.querySelector('.story');
  // Checked once per orientation, so a phone's hiding address bar can't switch layouts mid-scroll.
  const roomy = () => window.innerHeight >= 500;
  if (story && !reduce) {
    const scenes = [...story.querySelectorAll('.scene')];
    const shots = [...story.querySelectorAll('.story-phone img')];
    const skies = [...story.querySelectorAll('.sky')];
    const rail = [...story.querySelectorAll('.rail li')];
    const pin = story.querySelector('.pin');
    const sun = story.querySelector('.sun');
    const moon = story.querySelector('.moon');
    const n = scenes.length;
    let current = 0, ticking = false, width = window.innerWidth;

    const show = i => {
      current = i;
      story.dataset.scene = i;
      [scenes, shots, rail].forEach(list => list.forEach((el, k) => {
        el.classList.toggle('on', k === i);
        el.classList.toggle('past', k < i);
      }));
      skies.forEach((el, k) => el.classList.toggle('on', k === i));
      rail.forEach((el, k) => k === i
        ? el.firstChild.setAttribute('aria-current', 'step')
        : el.firstChild.removeAttribute('aria-current'));
    };
    const range = () => story.offsetHeight - pin.offsetHeight;
    // The sun and moon circle the phone, so they never pass behind the text.
    const phone = story.querySelector('.story-phone .device');
    const path = { x: 0, rx: 0, top: 0, base: 0 };
    const measure = () => {
      const a = pin.getBoundingClientRect(), b = phone.getBoundingClientRect();
      path.x = b.left - a.left + b.width / 2;
      path.rx = Math.min(a.width - path.x - 12, b.width / 2 + 110);
      path.top = b.top - a.top + 4;
      path.base = a.height * 0.9;
    };
    // t = 0 rises on the left, 1 sets on the right.
    const arc = (el, t) => {
      const a = Math.PI * (1 - t);
      el.style.visibility = t > -0.1 && t < 1.1 ? 'visible' : 'hidden';
      el.style.transform = `translate3d(${path.x + path.rx * Math.cos(a)}px, ${path.base - (path.base - path.top) * Math.sin(a)}px, 0)`;
    };
    const draw = () => {
      ticking = false;
      if (!story.classList.contains('pinned')) return;
      const top = story.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, -top / range()));
      const i = Math.min(n - 1, Math.floor(p * n));
      if (i !== current) show(i);
      rail.forEach((el, k) => el.style.setProperty('--f', Math.min(1, Math.max(0, p * n - k))));
      arc(sun, p / 0.8);             // sets as Maghrib ends
      arc(moon, (p - 0.76) / 0.5);   // rises for Isha
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
    const layout = () => {
      const on = roomy();
      story.classList.toggle('pinned', on);
      story.style.height = on ? `${100 + n * (window.innerWidth > 860 ? 75 : 62)}vh` : '';
      if (on) measure();
      draw();
    };
    show(0);
    layout();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', () => {
      if (window.innerWidth !== width || !matchMedia('(pointer: coarse)').matches) { width = window.innerWidth; layout(); }
      else queue();
    });
    rail.forEach((el, k) => el.firstChild.addEventListener('click', () => {
      window.scrollTo({ top: window.scrollY + story.getBoundingClientRect().top + range() * (k + 0.4) / n, behavior: 'smooth' });
    }));
  }

  // Sky demo: one day in a few seconds. The sun rides the arc, ticks each salah,
  // and turns into the moon at Maghrib.
  const sky = document.querySelector('.skydemo');
  if (sky) {
    const orb = sky.querySelector('.orb');
    const beads = [...sky.querySelectorAll('.bead')];
    const layers = [...sky.querySelectorAll('.sk')];
    const label = sky.querySelector('.now span');
    const names = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const at = t => [(1 - t) ** 2 * 14 + 2 * (1 - t) * t * 150 + t * t * 286, (1 - t) ** 2 * 104 - 2 * (1 - t) * t * 14 + t * t * 104];
    const phase = t => t < 0.2 ? 0 : t < 0.44 ? 1 : t < 0.62 ? 2 : t < 0.78 ? 3 : 4;
    let shown = -1;
    const paint = t => {
      const [x, y] = at(Math.min(t, 0.985));
      orb.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      const p = phase(t);
      if (p !== shown) { shown = p; layers.forEach((l, k) => l.classList.toggle('on', k === p)); sky.classList.toggle('night', p === 4); }
      let current = 0;
      beads.forEach((b, k) => {
        const passed = t >= +b.dataset.t;
        if (passed) current = k;
        if (passed !== b.classList.contains('done')) {
          b.classList.toggle('done', passed);
          if (passed) { b.classList.remove('pop'); void b.getBBox(); b.classList.add('pop'); }
        }
      });
      label.textContent = names[current];
    };
    if (reduce) paint(0.32);
    else {
      const DAY = 13000, HOLD = 1800;
      let start = null, raf = 0, visible = false;
      const frame = now => {
        if (start === null) start = now;
        const e = (now - start) % (DAY + HOLD);
        paint(Math.min(1, e / DAY));
        raf = visible ? requestAnimationFrame(frame) : 0;
      };
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !raf) { start = null; raf = requestAnimationFrame(frame); }
      }).observe(sky);
      paint(0);
    }
  }

  // Pause looping animations in sections nobody is looking at
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('paused', !e.isIntersecting)), { rootMargin: '100px' });
    document.querySelectorAll('section, .marquee').forEach(el => io.observe(el));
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
