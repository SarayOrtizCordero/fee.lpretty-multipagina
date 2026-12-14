/* Fee L Pretty · interacciones. Cada bloque se activa solo si existe su HTML. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  root.classList.remove('no-js');

  /* Entrada inicial */
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

  /* Año */
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  /* Etiqueta «dónde estoy» junto al botón del menú (móvil y tablet) */
  const nowEl = document.createElement('span');
  nowEl.className = 'nav-now'; nowEl.setAttribute('aria-hidden', 'true');
  const burgerBtn = $('.burger');
  if (burgerBtn) burgerBtn.before(nowEl);
  const setNow = t => {
    if (!t || nowEl.textContent === t) return;
    nowEl.textContent = t;
    nowEl.classList.remove('is-swap'); void nowEl.offsetWidth; nowEl.classList.add('is-swap');
  };

  /* Página actual (multipágina) */
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('.nav a[href]:not(.btn)').forEach(a => {
    const f = a.getAttribute('href').split('#')[0].split('?')[0].split('/').pop();
    if (f && f === here) { a.setAttribute('aria-current', 'page'); setNow(a.textContent.trim()); }
  });

  /* Cabecera: fondo al hacer scroll; en escritorio se oculta al bajar */
  const header = $('.header');
  let lastY = scrollY;
  const bar = document.createElement('div');
  bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const onScroll = () => {
    const y = scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      const down = y > lastY && y > 320 && innerWidth > 1180;
      header.classList.toggle('is-hidden', down && !root.classList.contains('menu-open'));
    }
    lastY = y;
    const max = root.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* Sección activa en el menú (landing) */
  const spyLinks = $$('.nav a[href^="#"]:not(.btn)');
  if (spyLinks.length && 'IntersectionObserver' in window) {
    const map = new Map();
    spyLinks.forEach(a => { const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) map.set(t, a); });
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      spyLinks.forEach(l => { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
      const a = map.get(e.target);
      a.classList.add('is-active'); a.setAttribute('aria-current', 'location');
      setNow(a.textContent.trim());
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, t) => spy.observe(t));
  }

  /* Menú lateral (móvil y tablet) */
  const burger = $('.burger');
  const nav = $('.nav');
  if (burger && nav && header) {
    const scrim = document.createElement('div');
    scrim.className = 'scrim'; scrim.setAttribute('aria-hidden', 'true');
    header.prepend(scrim);
    const setMenu = open => {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      if (open) header.classList.remove('is-hidden');
    };
    scrim.addEventListener('click', () => setMenu(false));
    burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    matchMedia('(min-width: 1181px)').addEventListener('change', () => setMenu(false));
  }

  /* Revelado al hacer scroll (fundido corto) */
  const revealEls = $$('[data-reveal],[data-wipe]');
  $$('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => {
    c.setAttribute('data-reveal', c.getAttribute('data-reveal') || '');
    c.style.setProperty('--d', Math.min(i * 0.08, 0.3) + 's');
    revealEls.push(c);
  }));
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => el.classList.add('is-in'));

  /* Contador */
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    const fmt = n => n.toLocaleString('es-ES');
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = fmt(end); return; }
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1200;
      const step = t => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 4))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
  });

  /* Antes / Después */
  $$('.ba').forEach(ba => {
    const range = $('.ba__range', ba);
    const set = v => ba.style.setProperty('--pos', v + '%');
    range.addEventListener('input', () => set(range.value));
    ['pointerdown', 'touchstart'].forEach(ev => range.addEventListener(ev, () => ba.classList.add('is-drag'), { passive: true }));
    ['pointerup', 'pointercancel', 'touchend', 'blur'].forEach(ev => range.addEventListener(ev, () => ba.classList.remove('is-drag')));
    set(range.value);
  });
  $$('[data-ba-tabs]').forEach(group => {
    const ba = group.parentElement.querySelector('.ba');
    $$('.chip', group).forEach(btn => btn.addEventListener('click', () => {
      $$('.chip', group).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      $$('img', ba).forEach(i => { i.src = btn.dataset.img; });
      if (!reduce) ba.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    }));
  });

  /* Tira de portfolio: arrastrar con el ratón (en táctil se desliza de forma nativa) */
  $$('.gal').forEach(g => {
    if (!finePointer) return;
    let down = false, sx = 0, sl = 0;
    g.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = g.scrollLeft; g.classList.add('is-drag'); });
    addEventListener('pointermove', e => { if (down) g.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { down = false; g.classList.remove('is-drag'); });
    g.addEventListener('dragstart', e => e.preventDefault());
  });

  /* FAQ: un único abierto + animación de altura */
  $$('.faq').forEach(faq => {
    const items = $$('details', faq);
    const openIt = d => {
      const body = $('.faq__body', d);
      d.open = true;
      if (reduce) return;
      body.animate([{ height: '0px', opacity: 0 }, { height: body.scrollHeight + 'px', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.22,.8,.24,1)' });
    };
    const close = d => {
      const body = $('.faq__body', d);
      if (reduce) { d.open = false; return; }
      const a = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 350, easing: 'ease-in-out' });
      a.onfinish = () => (d.open = false);
    };
    items.forEach(d => {
      $('summary', d).addEventListener('click', e => {
        e.preventDefault();
        if (!d.open) items.forEach(o => o !== d && o.open && close(o));
        d.open ? close(d) : openIt(d);
      });
    });
  });

  /* Filtro de servicios / galería */
  $$('[data-filter-group]').forEach(group => {
    const target = $(group.dataset.filterGroup);
    if (!target) return;
    const items = $$('[data-cat]', target);
    const isMosaic = target.classList.contains('mosaic');
    $$('.chip', group).forEach(btn => btn.addEventListener('click', () => {
      $$('.chip', group).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      const cat = btn.dataset.f;
      items.forEach(it => {
        const show = cat === 'all' || it.dataset.cat.split(' ').includes(cat);
        if (show) { it.hidden = false; it.classList.remove('is-out'); }
        else {
          it.classList.add('is-out');
          if (!isMosaic) setTimeout(() => { if (it.classList.contains('is-out')) it.hidden = true; }, reduce ? 0 : 350);
        }
      });
    }));
  });

  /* Lightbox de galería */
  const lb = $('.lightbox');
  if (lb) {
    const items = $$('.mosaic__item');
    const fig = $('.lightbox__fig img', lb), cap = $('.lightbox__cap', lb);
    let cur = 0, lastFocus = null;
    const visible = () => items.filter(i => !i.classList.contains('is-out'));
    const show = i => {
      const v = visible(); if (!v.length) return;
      cur = (i + v.length) % v.length;
      const src = v[cur].querySelector('img');
      fig.src = src.currentSrc || src.src; fig.alt = src.alt;
      cap.textContent = v[cur].dataset.cap;
    };
    const open = i => { lastFocus = document.activeElement; show(i); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); $('.lightbox__x', lb).focus(); document.body.style.overflow = 'hidden'; };
    const close = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };
    items.forEach(it => it.addEventListener('click', () => open(visible().indexOf(it))));
    $('.lightbox__x', lb).addEventListener('click', close);
    $('.lightbox__p', lb).addEventListener('click', () => show(cur - 1));
    $('.lightbox__n', lb).addEventListener('click', () => show(cur + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  /* Formulario de reserva (demo: no envía nada) */
  $$('[data-booking]').forEach(box => {
    const form = $('form', box);
    const select = $('select[name=servicio]', form);
    /* Preselección desde la URL: ?servicio=Novias */
    const pre = new URLSearchParams(location.search).get('servicio');
    if (pre && select) { const opt = [...select.options].find(o => o.value === pre); if (opt) select.value = pre; }
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('.field[data-req]', form).forEach(f => {
        const i = $('input,textarea', f);
        const bad = !i.value.trim() || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 9);
        f.classList.toggle('is-bad', bad);
        i.setAttribute('aria-invalid', String(bad));
        if (bad && ok) { i.focus(); ok = false; }
      });
      if (!ok) return;
      $('[data-ok-name]', box).textContent = $('[name=nombre]', form).value.trim().split(' ')[0];
      $('[data-ok-svc]', box).textContent = select && select.value ? select.value : 'tu cita';
      box.classList.add('is-sent');
      box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    $$('.field input, .field textarea', form).forEach(i => i.addEventListener('input', () => { i.closest('.field').classList.remove('is-bad'); i.removeAttribute('aria-invalid'); }));
    const again = $('[data-again]', box);
    again && again.addEventListener('click', () => { box.classList.remove('is-sent'); form.reset(); });
  });
})();
