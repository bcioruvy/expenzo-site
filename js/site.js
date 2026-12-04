/* Expenzo site. No libraries. The HTML is written in its finished state, so with reduced motion
   (or without this script) everything is complete and readable; this file only adds motion. */
(() => {
  'use strict';

  const root = document.documentElement;
  const motion = root.classList.contains('motion');

  /* ------------------------------------------------------------ helpers */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const easeOut = (t) => 1 - (1 - t) ** 3;
  const rs = (n) => 'Rs ' + Math.round(n).toLocaleString('en-US');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const isNarrow = () => window.innerWidth <= 860;

  /* ------------------------------------------------------------ reveals */
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ------------------------------------------------------------ dark-mode preview */
  const toggle = $('[data-dark-toggle]');
  const mini = $('[data-mini]');
  toggle?.addEventListener('click', () => {
    const on = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = on ? 'Back to light mode' : 'Preview dark mode';
    mini.classList.toggle('is-dark', on);
  });

  if (!motion) return;

  const parts = [];

  /* ------------------------------------------------------------ hero: the doorway and the beam
     0.00–0.45 the doorway outline draws itself
     0.40–0.85 the beam tips from expense-heavy (12°) to level; expense counts Rs 260,000 → 200,000
     0.62      the caption swaps                                                                */
  {
    const hero = $('.hero');
    const door = $('.beam__door', hero);
    const arm = $('.beam__arm', hero);
    const exp = $('[data-expense]', hero);
    const cap = $('[data-cap]', hero);
    const cue = $('.hero__cue', hero);
    const CAP_A = 'This month, more is going out than coming in.';
    const CAP_B = 'In balance, and you can see why.';
    let capNow = '';
    parts.push((vh, nav) => {
      const r = hero.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = clamp((nav - r.top) / Math.max(1, r.height - (vh - nav)));
      door.style.strokeDashoffset = String(1 - easeOut(range(p, 0, 0.45)));
      const lvl = smooth(range(p, 0.4, 0.85));
      arm.setAttribute('transform', `rotate(${(12 * (1 - lvl)).toFixed(2)} 50 58)`);
      exp.textContent = rs(Math.round((260000 - 60000 * lvl) / 1000) * 1000);
      const c = p < 0.62 ? CAP_A : CAP_B;
      if (c !== capNow) { capNow = c; cap.textContent = c; }
      cue.style.opacity = String(1 - range(p, 0, 0.08));
    });
  }

  /* ------------------------------------------------------------ problem: scattered notes line up */
  {
    const sec = $('.problem');
    const notes = $$('.note', sec).map((el) => ({ el, from: el.dataset.from.split(',').map(Number) }));
    parts.push((vh) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const k = 1 - smooth(clamp((vh * 0.95 - r.top) / (vh * 0.7)));
      for (const { el, from: [x, y, rot] } of notes) {
        el.style.transform = `translate3d(${(x * k).toFixed(1)}px, ${(y * k).toFixed(1)}px, 0) rotate(${(rot * k).toFixed(2)}deg)`;
      }
    });
  }

  /* ------------------------------------------------------------ features: one phone, six screens */
  {
    const scene = $('[data-scene]');
    const dock = $('[data-dock]', scene);
    const phone = $('[data-phone]', dock);
    const holder = $('[data-screens]', dock);
    const steps = $$('.step', scene);
    // The screens move into the pinned phone; their finished markup stays the no-motion version.
    const screens = steps.map((st) => { const s = $('.scr', st); holder.appendChild(s); return s; });
    dock.removeAttribute('aria-hidden');

    const updaters = {
      accounts(s) {
        const rows = $$('.acc__row', s);
        const bal = $$('[data-bal]', s);
        const tag = $('[data-reconciled]', s);
        const coin = $('[data-coin]', s);
        return (q) => {
          const t = smooth(range(q, 0.22, 0.6));
          bal[0].textContent = rs(145000 - 20000 * t);
          bal[1].textContent = rs(8000 + 20000 * t);
          const y0 = rows[0].offsetTop + rows[0].offsetHeight / 2 + $('.acc', s).offsetTop - 11;
          const y1 = rows[1].offsetTop + rows[1].offsetHeight / 2 + $('.acc', s).offsetTop - 11;
          coin.style.transform = `translate3d(-10%, ${lerp(y0, y1, t).toFixed(1)}px, 0)`;
          coin.style.opacity = String(range(q, 0.12, 0.22) * (1 - range(q, 0.6, 0.68)));
          tag.style.opacity = String(range(q, 0.66, 0.76));
        };
      },
      transactions(s) {
        const typed = $('[data-type]', s);
        const chip = $('[data-chip]', s);
        const foot = $('.scr__foot span', s);
        let state = '';
        return (q) => {
          const n = Math.floor(range(q, 0.12, 0.42) * 4.999);
          const st = `${n}|${q > 0.48}|${q > 0.55}`;
          if (st === state) return;
          state = st;
          typed.textContent = 'fuel'.slice(0, n);
          chip.classList.toggle('is-on', q > 0.48);
          s.classList.toggle('is-filtered', q > 0.55);
          foot.textContent = q > 0.55 ? '2 results · Rs 9,000' : '5 entries · Rs 39,500';
        };
      },
      categories(s) {
        const rows = $$('.sub__row', s);
        const fills = rows.map((r) => { const i = $('.bar i', r); return { i, w: parseFloat(i.style.getPropertyValue('--w')) }; });
        return (q) => {
          const e = easeOut(range(q, 0.05, 0.4));
          fills.forEach(({ i, w }) => { i.style.transform = `scaleX(${(w * e).toFixed(3)})`; });
          // Finished order is Atta & rice, Vegetables, Dairy, Meat. It starts with Atta & rice third.
          const rh = rows[0].offsetHeight;
          const d = smooth(range(q, 0.5, 0.82));
          rows[0].style.transform = `translate3d(0, ${((1 - d) * 2 * rh).toFixed(1)}px, 0)`;
          // Each neighbour steps down as the dragged row passes it: Dairy first, then Vegetables.
          const dairy = smooth(range(d, 0.2, 0.5));
          const veg = smooth(range(d, 0.6, 0.9));
          rows[2].style.transform = `translate3d(0, ${(-(1 - dairy) * rh).toFixed(1)}px, 0)`;
          rows[1].style.transform = `translate3d(0, ${(-(1 - veg) * rh).toFixed(1)}px, 0)`;
          rows[0].classList.toggle('is-drag', q > 0.46 && q < 0.86);
        };
      },
      budgets(s) {
        const fills = $$('.bar i', s).map((i) => ({ i, w: parseFloat(i.style.getPropertyValue('--w')) }));
        const tag = $('[data-rollover]', s);
        return (q) => {
          const e = easeOut(range(q, 0.05, 0.45));
          fills.forEach(({ i, w }) => { i.style.transform = `scaleX(${(w * e).toFixed(3)})`; });
          const t = range(q, 0.5, 0.62);
          tag.style.opacity = String(t);
          tag.style.transform = `translate3d(0, ${((1 - t) * 6).toFixed(1)}px, 0)`;
        };
      },
      goals(s) {
        const rings = $$('.ring__fg', s).map((c) => ({ c, v: parseFloat(c.style.getPropertyValue('--v')) }));
        return (q) => {
          rings.forEach(({ c, v }, n) => {
            const e = easeOut(range(q, 0.08 + n * 0.1, 0.5 + n * 0.1));
            c.style.strokeDashoffset = String(100 - v * e);
          });
        };
      },
      analytics(s) {
        const chip = $('[data-range]', s);
        const months = $$('.chart__m', s);
        let wide = null;
        return (q) => {
          const w = q > 0.3;
          if (w !== wide) { wide = w; chip.textContent = w ? '1 Jun – 30 Nov' : 'This month'; }
          const now = easeOut(range(q, 0, 0.15));
          const rest = easeOut(range(q, 0.32, 0.72));
          months.forEach((m, n) => {
            const k = n === months.length - 1 ? now : rest;
            $$('i', m).forEach((i) => { i.style.transform = `scaleY(${k.toFixed(3)})`; });
          });
        };
      },
    };
    const runs = screens.map((s) => updaters[s.dataset.screen](s));

    let active = -1;
    const setScale = () => {
      if (!isNarrow()) { phone.style.removeProperty('--s'); return; }
      const s = clamp((window.innerHeight * 0.5 - 26) / 540, 0.56, 1);
      phone.style.setProperty('--s', s.toFixed(3));
      root.style.setProperty('--dock-h', `${Math.round(540 * s + 26)}px`);
    };
    setScale();
    window.addEventListener('resize', setScale);

    parts.push((vh) => {
      const r = scene.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const dockBottom = isNarrow() ? dock.getBoundingClientRect().bottom : 0;
      // On phones a step is current once its caption reaches the bottom of the pinned phone.
      const anchor = isNarrow() ? dockBottom + 2 : vh * 0.5;
      const rects = steps.map((st) => st.getBoundingClientRect());
      let a = 0;
      rects.forEach((sr, n) => { if (sr.top <= anchor) a = n; });
      rects.forEach((sr, n) => runs[n](clamp((anchor - sr.top) / sr.height)));
      if (a !== active) {
        active = a;
        screens.forEach((s, n) => s.classList.toggle('is-on', n === a));
        steps.forEach((st, n) => st.classList.toggle('is-active', n === a));
      }
    });
  }

  /* ------------------------------------------------------------ how it works: the line draws */
  {
    const path = $('[data-path]');
    const line = $('.path__line', path);
    const ink = $('[data-ink]', path);
    const rider = $('[data-rider]', path);
    const steps = $$('.path__step', path);
    parts.push((vh) => {
      const r = path.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const lr = line.getBoundingClientRect();
      const p = clamp((vh * 0.62 - lr.top) / lr.height);
      ink.style.transform = `scaleY(${p.toFixed(4)})`;
      rider.style.transform = `translate3d(0, ${(p * lr.height).toFixed(1)}px, 0)`;
      const reach = lr.top + p * lr.height;
      steps.forEach((st) => {
        const n = $('.path__num', st).getBoundingClientRect();
        st.classList.toggle('is-lit', reach >= n.top + n.height / 2 - 2);
      });
    });
  }

  /* ------------------------------------------------------------ one loop, only when scrolled */
  let queued = false;
  const frame = () => {
    queued = false;
    const vh = window.innerHeight;
    const nav = parseFloat(getComputedStyle(root).getPropertyValue('--nav-h')) || 64;
    for (const run of parts) run(vh, nav);
  };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  frame();
})();
