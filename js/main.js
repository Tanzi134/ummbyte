/* Byte Computer & UMM — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header */
  var hd = $('#hd'), prog = $('#prog'), toTop = $('#toTop'), tick = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    hd.classList.toggle('is-compact', y > 40);
    prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    toTop.classList.toggle('is-visible', y > 700);
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* institute switch knob + sub nav magic line */
  var sw = $('#sw'), knob = $('.sw__k', sw), btns = $$('.sw__b', sw), cur = $('.sw__b.is-on', sw) || btns[0];
  var moveKnob = function (b) { knob.style.left = b.offsetLeft + 'px'; knob.style.width = b.offsetWidth + 'px'; };
  var lists = $$('.sub__l'), kline = $('.sub__k');
  var showGroup = function (g) { lists.forEach(function (l) { l.hidden = l.getAttribute('data-g') !== g; }); moveLine(); };
  var moveLine = function (a) {
    var l = lists.filter(function (x) { return !x.hidden; })[0]; if (!l) return;
    a = a || $('a.is-active', l); if (!a) { kline.style.width = 0; return; }
    var p = a.getBoundingClientRect(), w = l.parentNode.getBoundingClientRect();
    kline.style.left = (p.left - w.left + 12) + 'px'; kline.style.width = (p.width - 24) + 'px';
  };
  btns.forEach(function (b) {
    var prev = function () { moveKnob(b); showGroup(b.getAttribute('data-g')); };
    b.addEventListener('mouseenter', prev); b.addEventListener('focus', prev);
  });
  sw.addEventListener('mouseleave', function () { moveKnob(cur); showGroup(cur.getAttribute('data-g')); });
  lists.forEach(function (l) { $$('a', l).forEach(function (a) { a.addEventListener('mouseenter', function () { moveLine(a); }); }); l.addEventListener('mouseleave', function () { moveLine(); }); });
  var init = function () { moveKnob(cur); moveLine(); };
  init(); window.addEventListener('resize', init); window.addEventListener('load', init);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(init);

  /* mobile panel */
  var bg = $('#burger'), pn = $('#panel'), vl = $('#veil');
  var setP = function (o) {
    pn.classList.toggle('is-open', o); vl.classList.toggle('is-open', o); pn.setAttribute('aria-hidden', o ? 'false' : 'true');
    bg.setAttribute('aria-expanded', o ? 'true' : 'false'); bg.querySelector('use').setAttribute('href', o ? '#i-x' : '#i-menu'); document.body.classList.toggle('lock', o);
    bg.style.position = 'relative'; bg.style.zIndex = 96;
  };
  bg.addEventListener('click', function () { setP(!pn.classList.contains('is-open')); });
  vl.addEventListener('click', function () { setP(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setP(false); });
  window.addEventListener('resize', function () { if (innerWidth > 1000) setP(false); });
  var seg = $$('.panel .seg button'), pls = $$('.panel ul');
  seg.forEach(function (b) { b.addEventListener('click', function () { var g = b.getAttribute('data-g'); seg.forEach(function (x) { x.classList.toggle('is-on', x === b); }); pls.forEach(function (u) { u.hidden = u.getAttribute('data-g') !== g; }); }); });

  /* reveal */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .06, rootMargin: '0px 0px -30px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-visible'); });

  /* hero slider */
  var slides = $$('.slide'), dots = $$('.hero__d button');
  if (slides.length) {
    var si = 0, st, DUR = 6500, hero = $('#hero');
    var show = function (i) {
      si = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === si); });
      dots.forEach(function (d, k) { d.classList.remove('is-on', 'done'); if (k < si) d.classList.add('done'); });
      void dots[si].offsetWidth; dots[si].style.setProperty('--dur', DUR + 'ms'); dots[si].classList.add('is-on');
      clearTimeout(st); if (!reduce) st = setTimeout(function () { show(si + 1); }, DUR);
    };
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    $('#hPrev').addEventListener('click', function () { show(si - 1); }); $('#hNext').addEventListener('click', function () { show(si + 1); });
    var sx = 0; hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(si + (d < 0 ? 1 : -1)); }, { passive: true });
    show(0);
  }

  /* about tabs */
  $$('[data-tabs]').forEach(function (w) {
    var tabs = $$('.tabs__l button', w), ps = $$('.tabs__p article', w);
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { tabs.forEach(function (x, k) { x.classList.toggle('is-on', k === i); x.setAttribute('aria-selected', k === i ? 'true' : 'false'); }); ps.forEach(function (p, k) { p.hidden = k !== i; }); }); });
  });

  /* testimonials */
  var tm = $('[data-tm]');
  if (tm) {
    var qs = $$('blockquote', tm), ds = $$('.tm__d button', tm), ti = 0, tt;
    var tshow = function (i) { ti = (i + qs.length) % qs.length; qs.forEach(function (q, k) { q.classList.toggle('is-on', k === ti); }); ds.forEach(function (d, k) { d.classList.toggle('is-on', k === ti); }); clearTimeout(tt); if (!reduce) tt = setTimeout(function () { tshow(ti + 1); }, 6000); };
    ds.forEach(function (d, k) { d.addEventListener('click', function () { tshow(k); }); }); tshow(0);
  }

  /* courses accordion + search + hash */
  var acc = $('#acc');
  if (acc) {
    var items = $$('.acc__i', acc);
    var setI = function (it, o) { it.classList.toggle('is-open', o); $('.acc__h', it).setAttribute('aria-expanded', o ? 'true' : 'false'); };
    items.forEach(function (it) { $('.acc__h', it).addEventListener('click', function () { var o = !it.classList.contains('is-open'); items.forEach(function (x) { setI(x, false); }); setI(it, o); }); });
    $('#expAll').addEventListener('click', function () { items.forEach(function (x) { setI(x, true); }); });
    $('#colAll').addEventListener('click', function () { items.forEach(function (x) { setI(x, false); }); });
    $('#cq').addEventListener('input', function () {
      var q = this.value.trim().toLowerCase(), n = 0;
      items.forEach(function (it) { var ok = !q || it.getAttribute('data-t').indexOf(q) > -1; it.hidden = !ok; if (ok) { n++; it.classList.add('is-visible'); if (q) setI(it, true); } });
      $('#cNone').hidden = n > 0;
    });
    var hit = function () { var h = location.hash.replace('#', ''), el = h && document.getElementById(h); if (el && el.classList.contains('acc__i')) { items.forEach(function (x) { setI(x, false); }); setI(el, true); el.classList.add('is-visible'); setTimeout(function () { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, 350); } };
    hit(); window.addEventListener('hashchange', hit);
  }
  $$('[data-ptabs]').forEach(function (w) {
    var tabs = $$('.ptabs__l button', w), ps = $$('.ptabs__p', w);
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { tabs.forEach(function (x, k) { x.classList.toggle('is-on', k === i); x.setAttribute('aria-selected', k === i ? 'true' : 'false'); }); ps.forEach(function (p, k) { p.hidden = k !== i; }); }); });
  });

  /* lightbox */
  var lb = $('#lb'), li = $('#lbImg'), lc = $('#lbCap'), grp = [], gi = 0;
  var rd = function () { var a = grp[gi]; li.src = a.getAttribute('href'); li.alt = a.getAttribute('data-cap') || ''; lc.textContent = a.getAttribute('data-cap') || ''; $('.lb__n--p', lb).style.display = $('.lb__n--n', lb).style.display = grp.length < 2 ? 'none' : ''; };
  var step = function (d) { gi = (gi + d + grp.length) % grp.length; rd(); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-zoom]');
    if (a) { e.preventDefault(); var sc = a.closest('[data-lbg]') || a.parentNode; grp = $$('a[data-zoom]', sc); if (grp.indexOf(a) < 0) grp = [a]; gi = grp.indexOf(a); rd(); if (lb.showModal) lb.showModal(); return; }
    if (e.target === lb || e.target.closest('#lb [data-close]')) lb.close();
    if (e.target.closest('#lb [data-prev]')) step(-1);
    if (e.target.closest('#lb [data-next]')) step(1);
  });
  document.addEventListener('keydown', function (e) { if (!lb.open) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  var tx = 0; lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); }, { passive: true });

  /* video dialog (loads YouTube on demand) */
  var vd = $('#vd'), vg = $('#vdG');
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-yt]');
    if (b) { vg.innerHTML = b.getAttribute('data-yt').split(',').map(function (id) { return '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="Video" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'; }).join(''); if (vd.showModal) vd.showModal(); return; }
    if (e.target === vd || e.target.closest('[data-vclose]')) vd.close();
  });
  vd.addEventListener('close', function () { vg.innerHTML = ''; });

  /* enquiry form → mailto */
  var f = $('#cform');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault(); var ok = true;
    $$('.field', f).forEach(function (w) {
      var i = $('input,textarea', w), bad = i.hasAttribute('required') && !i.value.trim();
      if (!bad && i.name === 'name' && i.value.trim().length < 4) bad = true;
      if (!bad && i.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
      w.classList.toggle('has-error', bad); if (bad) ok = false;
    });
    if (!ok) return;
    var v = function (k) { return f.elements[k].value.trim(); };
    window.location.href = 'mailto:ummbyte@gmail.com?subject=' + encodeURIComponent('Enquiry: ' + v('course')) + '&body=' + encodeURIComponent('Name: ' + v('name') + '\nEmail: ' + v('email') + '\nContact: ' + v('contact') + '\nCourse: ' + v('course') + '\nQualification: ' + v('qual') + '\n\n' + v('message'));
    $('.form__st', f).textContent = 'Opening your e-mail app…';
  });
})();
