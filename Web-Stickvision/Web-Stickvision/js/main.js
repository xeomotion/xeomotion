/* Landing — sin librerías, todo con JS y CSS simples. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const CFG = window.SITE || {};

  /* ── Botones de compra → tu link de pago ───────────────────────────── */
  const toast = $('#toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 3600);
  };
  const checkout = CFG.checkoutUrl || '';
  $$('[data-checkout]').forEach((a) => {
    if (checkout) {
      a.href = checkout;
      a.target = '_blank';
      a.rel = 'noopener';
      return;
    }
    a.addEventListener('click', (e) => {
      // Mientras no haya link, el botón sube al bloque de precio y, dentro de él, avisa.
      if (a.getAttribute('href') === '#comprar' && !a.closest('#comprar')) return; // scroll normal
      e.preventDefault();
      showToast('El link de compra todavía no está conectado.');
    });
  });

  /* ── Aparecer al hacer scroll ──────────────────────────────────────── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add(en.target.classList.contains('sel') ? 'play' : 'in');
      io.unobserve(en.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
  $$('.sel:not(.play)').forEach((el) => io.observe(el));
  // El hero arranca solo
  setTimeout(() => $$('.hero .reveal').forEach((el) => el.classList.add('in')), 60);
  setTimeout(() => $$('.hero .sel').forEach((el) => el.classList.add('play')), 250);

  /* ── Números que suben ─────────────────────────────────────────────── */
  const fmt = (n, dec) => n.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      const el = en.target;
      const to = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || '0', 10);
      if (reduce) { el.textContent = fmt(to, dec); return; }
      const t0 = performance.now();
      const dur = 1700;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = fmt(to * (1 - Math.pow(1 - p, 4)), dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => { el.textContent = fmt(0, parseInt(el.dataset.dec || '0', 10)); countIO.observe(el); });

  /* ── Tarjetas de reels: inclinación suave + reproductor ───────────── */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    $$('.card').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => {
        c.style.setProperty('--rx', '0deg');
        c.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ── Brillo violeta que sigue al cursor en las tarjetas ───────────── */
  if (fine && !reduce) {
    $$('.stat, .step, .box, .pk, .versus > div').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  const modal = $('#modal');
  const mv = $('#modalVideo');
  const mt = $('#modalTitle');
  const heroVideo = $('.phone-video');
  let lastFocus = null;
  let heroInView = true;
  const openModal = (card) => {
    lastFocus = card;
    mt.textContent = card.dataset.title || '';
    mv.src = card.dataset.video;
    mv.poster = $('img', card).src;
    const ig = $('#modalIg');
    if (ig) { ig.hidden = !card.dataset.ig; if (card.dataset.ig) ig.href = card.dataset.ig; }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (heroVideo) heroVideo.pause();
    mv.play().catch(() => { /* si el navegador lo bloquea, queda el botón de play */ });
    $('#modalX').focus();
  };
  const closeModal = () => {
    mv.pause();
    mv.removeAttribute('src');
    mv.load();
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (heroVideo && heroInView) heroVideo.play().catch(() => {});
    if (lastFocus) lastFocus.focus();
  };
  $$('.card').forEach((c) => c.addEventListener('click', () => openModal(c)));
  $('#modalX').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  /* ── El vídeo del hero solo corre mientras se ve ──────────────────── */
  if (heroVideo) {
    new IntersectionObserver(([en]) => {
      heroInView = en.isIntersecting;
      if (modal.classList.contains('open')) return;
      if (heroInView) heroVideo.play().catch(() => {}); else heroVideo.pause();
    }, { threshold: 0.1 }).observe(heroVideo);
  }

  /* ── Barra de compra fija (móvil) ─────────────────────────────────── */
  const sticky = $('#sticky');
  const priceSection = $('#comprar');
  const hero = $('#inicio');
  let pastHero = false, atPrice = false;
  const syncSticky = () => sticky.classList.toggle('on', pastHero && !atPrice);
  new IntersectionObserver(([en]) => { pastHero = !en.isIntersecting; syncSticky(); }, { threshold: 0.05 }).observe(hero);
  new IntersectionObserver(([en]) => { atPrice = en.isIntersecting; syncSticky(); }, { threshold: 0.2 }).observe(priceSection);

  /* ── Demo del chat ─────────────────────────────────────────────────── */
  // El visitante elige el tema y ve a la IA hacer ese reel (con tu vídeo real al final).
  // Cambia aquí los textos y los archivos (deben coincidir con las tarjetas de la galería).
  const topics = CFG.topics || [];
  const picks = $$('.pick-b');
  let current = 0;
  const typed = $('#typed');
  const caret = $('.caret');
  const tasks = $$('#tasks li');
  const done = $('#done');
  let run = 0;

  const reset = () => {
    typed.textContent = '';
    caret.style.display = '';
    tasks.forEach((t) => t.classList.remove('show', 'run', 'ok'));
    done.classList.remove('show');
  };
  const fill = () => {
    const t = topics[current];
    $('#fileName').textContent = t.file;
    $('#fileDur').textContent = t.dur;
    $('#doneImg').src = t.img;
  };
  const showFinal = () => {
    typed.textContent = topics[current].prompt;
    caret.style.display = 'none';
    tasks.forEach((t) => { t.classList.add('show', 'ok'); t.classList.remove('run'); });
    done.classList.add('show');
  };
  const play = async () => {
    if (!topics.length) return;
    const me = ++run;
    const prompt = topics[current].prompt;
    reset();
    fill();
    if (reduce) { showFinal(); return; }
    await sleep(500);
    for (const ch of prompt) {
      if (me !== run) return;
      typed.textContent += ch;
      await sleep(30 + Math.random() * 28);
    }
    await sleep(380);
    caret.style.display = 'none';
    for (const t of tasks) {
      if (me !== run) return;
      t.classList.add('show', 'run');
      await sleep(900);
      t.classList.remove('run');
      t.classList.add('ok');
      await sleep(120);
    }
    if (me !== run) return;
    await sleep(250);
    done.classList.add('show');
  };
  new IntersectionObserver(([en], obs) => {
    if (!en.isIntersecting) return;
    obs.disconnect();
    play();
  }, { threshold: 0.4 }).observe($('#chat'));
  $('#replay').addEventListener('click', play);
  picks.forEach((b, i) => b.addEventListener('click', () => {
    current = i;
    picks.forEach((p, j) => { p.classList.toggle('on', j === i); p.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    play();
  }));
  $('#doneThumb').addEventListener('click', () => {
    const c = $$('.card').find((x) => x.dataset.video === topics[current].video);
    if (c) c.click();
  });

  /* ── Tachado del "hecho a mano" ────────────────────────────────────── */
  const versus = $('.versus');
  const only = $('#only');
  new IntersectionObserver(([en], obs) => {
    if (!en.isIntersecting) return;
    obs.disconnect();
    versus.classList.add('struck');
    setTimeout(() => only.classList.add('on'), reduce ? 0 : 2300);
  }, { threshold: 0.5 }).observe($('.vs-a'));

  /* ── Barra de progreso, menú y encabezado ──────────────────────────── */
  const progress = $('#progress');
  const header = $('#top');
  const navLinks = $$('#nav a');
  const navTargets = navLinks.map((a) => $(a.getAttribute('href')));
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ')';
    header.classList.toggle('scrolled', scrollY > 24);
    // Sección activa: la última cuyo borde de arriba ya pasó el 35% de la pantalla
    let idx = -1;
    navTargets.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.35) idx = i; });
    navLinks.forEach((a, i) => a.classList.toggle('on', i === idx));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ── Galería: flechas y arrastrar con el ratón ─────────────────────── */
  const track = $('.cards');
  const carNav = $('.car-nav');
  const prev = $('#carPrev');
  const next = $('#carNext');
  const syncCar = () => {
    const max = track.scrollWidth - track.clientWidth;
    carNav.hidden = max <= 4;
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = track.scrollLeft >= max - 4;
  };
  const stepCar = () => { const c = $('.card', track); return (c ? c.getBoundingClientRect().width : 280) + 22; };
  prev.addEventListener('click', () => track.scrollBy({ left: -stepCar(), behavior: reduce ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: stepCar(), behavior: reduce ? 'auto' : 'smooth' }));
  track.addEventListener('scroll', syncCar, { passive: true });
  addEventListener('resize', syncCar);
  syncCar();
  let grab = null, dragged = false;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    grab = { x: e.clientX, left: track.scrollLeft };
    dragged = false;
  });
  addEventListener('pointermove', (e) => {
    if (!grab) return;
    const dx = e.clientX - grab.x;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; track.classList.add('drag'); }
    if (dragged) track.scrollLeft = grab.left - dx;
  });
  addEventListener('pointerup', () => { grab = null; track.classList.remove('drag'); });
  // Si se arrastró, el soltar no cuenta como clic en un reel
  track.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);


  /* ── Stickverse: comparador antes / ahora ─────────────────────────── */
  const ba = $('#ba');
  if (ba) {
    const top = $('#baTop'), bar = $('#baBar'), range = $('#baRange');
    const set = (v) => { top.style.clipPath = `inset(0 ${100 - v}% 0 0)`; bar.style.left = v + '%'; };
    range.addEventListener('input', () => { ba.classList.remove('hint'); set(+range.value); });
    set(50);
    // pequeño "vaivén" la primera vez que se ve, para que se entienda que se puede arrastrar
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting || reduce) return;
      obs.disconnect();
      ba.classList.add('hint');
      setTimeout(() => set(18), 500);
      setTimeout(() => set(82), 1500);
      setTimeout(() => { set(50); range.value = 50; }, 2500);
      setTimeout(() => ba.classList.remove('hint'), 3500);
    }, { threshold: 0.5 }).observe(ba);
  }

  /* ── Stickverse: la línea de los actos se llena al bajar ─────────── */
  const acts = $('#acts'), actsFill = $('#actsFill');
  if (acts && actsFill) {
    const fillActs = () => {
      const r = acts.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height * 0.9)));
      actsFill.style.transform = `scaleX(${k})`;
    };
    addEventListener('scroll', () => requestAnimationFrame(fillActs), { passive: true });
    fillActs();
  }

  /* ── Polvo que flota (partículas suaves) ───────────────────────────── */
  const cv = $('#dust');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, raf = 0;
    const N = innerWidth < 700 ? 26 : 52;
    const dots = [];
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.width = innerWidth * dpr;
      h = cv.height = innerHeight * dpr;
    };
    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: (Math.random() * 2.1 + 0.6) * dpr,
      vy: (Math.random() * 0.22 + 0.05) * dpr,
      vx: (Math.random() - 0.5) * 0.12 * dpr,
      a: Math.random() * 0.45 + 0.1,
      v: Math.random() < 0.55,
    });
    size();
    for (let i = 0; i < N; i++) dots.push(spawn(true));
    addEventListener('resize', size);
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.y -= d.vy; d.x += d.vx;
        if (d.y < -10) Object.assign(d, spawn(false));
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = d.v ? `rgba(110,160,255,${d.a})` : `rgba(255,255,255,${d.a * 0.55})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) frame();
    });
    frame();
  }
})();
