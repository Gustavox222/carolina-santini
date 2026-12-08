/* Carolina Santini · interações
   GSAP: entrada do hero (SplitText palavra a palavra), títulos que sobem, ramo da logo e rede neural que se desenham,
         linha das etapas que acompanha a rolagem, faixa que corre, nota que conta.
   Motion: molas nos botões (aperta e volta), botões magnéticos, abas e respostas que assentam com mola.
   Sem bibliotecas: menu, vídeo com pausa, "aberto agora" no fuso de São Paulo, holofote dos cartões, mapa sob demanda.
   O momento da frase (palavras que acendem) vem de assets/moments. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = doc.classList.contains('reduce');
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap || null;
  var ST = window.ScrollTrigger || null;
  var M = window.Motion || null;
  var spring = function (k, d) { return { type: 'spring', stiffness: k, damping: d }; };
  if (G && ST) G.registerPlugin(ST);
  if (G && window.SplitText) G.registerPlugin(window.SplitText);
  var split = function (el, type) { try { return window.SplitText ? window.SplitText.create(el, { type: type, wordsClass: 'wd', charsClass: 'ch', linesClass: 'ln' }) : null; } catch (e) { return null; } };

  /* ------------------------------------------------------------ topo: fica opaco ao rolar e some ao descer */
  var top = $('[data-top]');
  var lastY = window.scrollY;
  var fab = $('[data-fab]');
  function onScroll() {
    var y = window.scrollY;
    if (top) {
      top.classList.toggle('is-solid', y > 40);
      top.classList.toggle('is-hidden', y > 500 && y > lastY + 4 && !document.body.classList.contains('menu-open'));
      if (y < lastY - 4) top.classList.remove('is-hidden');
    }
    if (fab) fab.classList.toggle('is-on', y > window.innerHeight * 0.8);
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------------------------------------ rolagem suave só nos cliques em links internos
     (o foco pelo Tab rola na hora, para o anel de foco nunca ficar fora da tela) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"], a[href^="index.html#"]');
    if (!a || e.defaultPrevented || a.classList.contains('skip')) return;
    var id = a.getAttribute('href').split('#')[1];
    var t = id && document.getElementById(id);
    if (!t || (a.pathname !== location.pathname && a.getAttribute('href').charAt(0) !== '#')) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + id);
  });

  /* ------------------------------------------------------------ menu do celular */
  var burger = $('[data-burger]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!menu || !burger) return;
    burger.setAttribute('aria-expanded', String(open));
    $('.sr', burger).textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      if (top) { top.classList.remove('is-hidden'); top.classList.add('is-solid'); }
      if (G && !reduce) G.fromTo($$('nav a, .btn, .menu__meta', menu), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
      var first = $('a', menu); if (first) first.focus({ preventScroll: true });
    } else {
      menu.hidden = true;
      onScroll();
    }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1280 && document.body.classList.contains('menu-open')) setMenu(false); });

  /* ------------------------------------------------------------ vídeo do hero: tenta tocar de novo (iOS), botão de pausa */
  var video = $('[data-hero-video]');
  var vbtn = $('[data-video-toggle]');
  var userPaused = false;
  if (video) {
    var tryPlay = function () { if (userPaused) return; var p = video.play(); if (p && p.catch) p.catch(function () {}); };
    tryPlay();
    ['loadeddata', 'canplay'].forEach(function (ev) { video.addEventListener(ev, tryPlay); });
    ['touchstart', 'scroll', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, tryPlay, { once: true, passive: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });
    var syncBtn = function () {
      if (!vbtn) return;
      var paused = video.paused;
      vbtn.setAttribute('aria-pressed', String(paused));
      vbtn.setAttribute('aria-label', paused ? 'Tocar o vídeo de fundo' : 'Pausar o vídeo de fundo');
    };
    video.addEventListener('play', syncBtn);
    video.addEventListener('pause', syncBtn);
    if (vbtn) vbtn.addEventListener('click', function () {
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    });
  }

  /* ------------------------------------------------------------ "aberto agora" no fuso de São Paulo (seg a sex, 10h às 19h) */
  function spNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      return { day: day, min: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }
  (function () {
    var n = spNow();
    var row = $('.hours tr[data-day="' + n.day + '"]');
    if (row) row.classList.add('is-today');
    var tag = $('[data-open]');
    if (!tag) return;
    var isOpen = n.day >= 1 && n.day <= 5 && n.min >= 600 && n.min < 1140;
    tag.textContent = isOpen ? 'Aberto agora' : 'Fechado agora';
    tag.classList.toggle('is-closed', !isOpen);
    tag.hidden = false;
  })();

  /* ------------------------------------------------------------ neuropsicologia: abas (setas do teclado) ligadas aos nós do mapa */
  var neuro = $('[data-neuro]');
  if (neuro) {
    var tabs = $$('[data-tab]', neuro);
    var panels = $$('[data-fn]', neuro);
    var nodes = $$('[data-node]', neuro);
    var curFn = 0;
    var show = function (i, focus) {
      if (i === curFn) { if (focus) tabs[i].focus(); return; }
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p, k) { p.hidden = k !== i; p.classList.toggle('is-on', k === i); });
      nodes.forEach(function (n, k) { n.classList.toggle('is-on', k === i); });
      if (focus) tabs[i].focus();
      if (M && !reduce) {
        M.animate(panels[i], { opacity: [0, 1], y: [14, 0] }, spring(320, 28));
        M.animate($('.node__dot', nodes[i]), { scale: [0.6, 1] }, spring(500, 14));
      }
      curFn = i;
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % n;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + n) % n;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = n - 1;
        if (j < 0) return;
        e.preventDefault();
        show(j, true);
      });
    });
    nodes.forEach(function (n, i) {
      n.addEventListener('click', function () { show(i); });
      if (fine) n.addEventListener('pointerenter', function () { show(i); });
    });
  }

  /* ------------------------------------------------------------ dúvidas: a resposta assenta com mola e só uma fica aberta */
  var qas = $$('[data-qa]');
  qas.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      qas.forEach(function (o) { if (o !== d && o.open) o.open = false; });
      if (M && !reduce) M.animate($('.qa__a', d), { opacity: [0, 1], y: [-8, 0] }, spring(300, 26));
    });
  });

  /* ------------------------------------------------------------ mapa do Google só depois do clique (privacidade)
     sem JS, o botão é um link comum para o Google Maps */
  var mapLoad = $('[data-map-load]');
  var mapTpl = $('[data-map-tpl]');
  if (mapLoad && mapTpl && mapTpl.content) {
    mapLoad.addEventListener('click', function (e) {
      e.preventDefault();
      var frame = mapTpl.content.firstElementChild.cloneNode(true);
      var box = mapTpl.parentNode;
      var ph = $('[data-map-ph]', box);
      box.appendChild(frame);
      if (ph) ph.remove();
      frame.setAttribute('tabindex', '-1');
      frame.focus();
    });
  }

  /* ------------------------------------------------------------ holofote dos cartões */
  if (fine) $$('[data-spot]').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--x', (e.clientX - r.left) + 'px');
      c.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });

  /* ------------------------------------------------------------ Motion: molas e ímã */
  if (M && !reduce) {
    $$('.btn, .hero__pause, .social a, .fab, .burger, .ig__grid a, .tab').forEach(function (el) {
      el.addEventListener('pointerdown', function () { M.animate(el, { scale: 0.95 }, spring(600, 30)); });
      var up = function () { M.animate(el, { scale: 1 }, spring(420, 14)); };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointerleave', up);
    });
    if (fine) $$('[data-magnet]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        M.animate(el, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28 }, spring(260, 18));
      });
      el.addEventListener('pointerleave', function () { M.animate(el, { x: 0, y: 0 }, spring(260, 14)); });
    });
  }

  /* ------------------------------------------------------------ GSAP */
  if (!G || reduce) { doc.classList.add('ready'); return; }

  // entrada do hero: o vídeo assenta, as palavras do título sobem uma a uma, o cartão do Google desliza
  var heroTitle = $('[data-hero-title]');
  var heroIn = $$('[data-hero-in]');
  var tl = G.timeline({ defaults: { ease: 'power4.out' }, onComplete: function () { doc.classList.add('ready'); } });
  var hv = $('.hero__video');
  if (hv) tl.fromTo(hv, { scale: 1.12 }, { scale: 1, duration: 2.6, ease: 'power2.out', clearProps: 'transform' }, 0);
  var hs = heroTitle ? split(heroTitle, 'words') : null;
  if (heroTitle) {
    G.set(heroTitle, { opacity: 1 });
    if (hs && hs.words.length) tl.fromTo(hs.words, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.08, clearProps: 'transform' }, 0.3);
    else tl.fromTo(heroTitle, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.3);
  }
  tl.fromTo(heroIn, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.1, clearProps: 'transform' }, 0.55);
  var card = $('[data-hero-card]');
  if (card) tl.fromTo(card, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 1.2, clearProps: 'transform' }, 0.9);

  // a faixa corre devagar e acelera um pouco com a rolagem
  var track = $('[data-marquee]');
  if (track) {
    var loop = G.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    if (ST) ST.create({ trigger: track, start: 'top bottom', end: 'bottom top', onUpdate: function (s) {
      var v = Math.min(3, 1 + Math.abs(s.getVelocity()) / 1200);
      G.to(loop, { timeScale: v, duration: 0.3, overwrite: true, onComplete: function () { G.to(loop, { timeScale: 1, duration: 1.2 }); } });
    } });
  }

  if (!ST) { doc.classList.add('ready'); return; }

  // traço que se desenha: o ramo da logo ao lado do retrato e as ligações do mapa neural
  var draw = function (paths, trigger, opts) {
    paths.forEach(function (p) { var L = p.getTotalLength ? p.getTotalLength() : 0; if (L) G.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
    G.to(paths, Object.assign({ strokeDashoffset: 0, duration: 1.6, stagger: 0.12, ease: 'power2.inOut', scrollTrigger: { trigger: trigger, start: 'top 80%', once: true } }, opts || {}));
  };
  var branch = $('[data-branch]');
  if (branch) draw($$('path', branch), branch);
  var net = $('[data-net]');
  if (net) {
    draw($$('.net__lines path', net), net, { duration: 1.4, stagger: 0.05 });
    G.fromTo($$('.net__dots circle, .node__dot', net), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.8, stagger: 0.05, ease: 'back.out(2)', clearProps: 'opacity,transform',
      scrollTrigger: { trigger: net, start: 'top 80%', once: true } });
  }

  // etapas: a linha enche com a rolagem e cada etapa acende quando chega
  var stepsBox = $('[data-steps]');
  var fill = $('[data-steps-fill]');
  if (stepsBox && fill) {
    G.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: stepsBox, start: 'top 65%', end: 'bottom 60%', scrub: 0.6 } });
    $$('.step', stepsBox).forEach(function (s) {
      G.fromTo(s, { opacity: 0.35, x: 16 }, { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: s, start: 'top 78%', once: true } });
    });
  }

  // títulos das seções: as palavras sobem uma vez
  $$('[data-split]').forEach(function (h) {
    var s = split(h, 'words');
    if (!s) return;
    G.fromTo(s.words, { yPercent: 50, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.05, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  // a nota do Google conta até 5,0
  $$('[data-count]').forEach(function (el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var o = { v: 0 };
    G.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onStart: function () { el.textContent = (0).toFixed(dec).replace('.', ','); },
      onUpdate: function () { el.textContent = o.v.toFixed(dec).replace('.', ','); } });
  });

  // nav ativo
  $$('.nav a').forEach(function (a) {
    var id = a.getAttribute('href');
    var sec = id && id.charAt(0) === '#' ? $(id) : null;
    if (sec) ST.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: function (s) { a.classList.toggle('is-active', s.isActive); } });
  });

  window.addEventListener('load', function () { ST.refresh(); });
})();
