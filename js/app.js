/* Nerhadou pitch. Campaign copy comes only from data/campaign.js. Runs from file://, no libraries. */
(function () {
  'use strict';
  var C = window.C, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/nerhadou/g, '<bdi dir="ltr">nerhadou</bdi>'); }
  function ps(a) { return a.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''); }
  function br(a) { return a.map(esc).join('<br>'); }
  function bg(n, eager) { return '<div class="bgi" data-px><img src="assets/' + n + '.jpg" alt=""' + (eager ? '' : ' loading="lazy"') + '></div>'; }
  function words(t) { return t.split(/\s+/).map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' '); }

  function cover(n, img, title, extra) {
    return '<section class="stage cover t' + n + '" id="d' + n + '" data-stop>' + bg(img) + (extra || '') +
      '<div class="copy"><div class="num">0' + n + '</div><h2>' + br(title) + '</h2></div></section>';
  }
  function beat(name, a, punch) {
    return '<div class="beat" data-stop><h3>' + name + '</h3><div class="txt" data-lit>' + a.map(function (t, i) {
      return '<p' + (punch && i === a.length - 1 ? ' class="punch"' : '') + '>' + words(t) + '</p>';
    }).join('') + '</div></div>';
  }
  function think(n, img, h) { return '<section class="think t' + n + '"><div class="under"><img src="assets/' + img + '.jpg" alt="" loading="lazy"></div>' + h + '</section>'; }
  function lines(s) {
    return s.map(function (l) {
      return l.k === 'say' ? '<div class="say rv"><b>' + esc(l.who) + '</b><span>' + br(l.t) + '</span></div>' : '<p class="act rv">' + esc(l.t) + '</p>';
    }).join('');
  }
  function scene(n, img, title, cap, s, demo) {
    return '<section class="scene t' + n + '" data-stop><div class="wash"><img src="assets/' + img + '.jpg" alt="" loading="lazy"></div>' +
      '<div class="still"><figure><img src="assets/' + img + '.jpg" alt="' + title + '" loading="lazy"></figure>' +
      (title ? '<div class="cap"><h3>' + title + '</h3><p>' + esc(cap) + '</p></div>' : '') + '</div>' +
      '<div class="lines">' + lines(s) + (demo ? '<div class="demo rv"><small>DEMO</small>' + ps(demo) + '</div>' : '') + '</div></section>';
  }
  function song(n, img, ly, extra) {
    return '<section class="song t' + n + '" data-stop style="--h:' + (ly.length * 34 + 100) + 'vh"><div class="pin">' + bg(img) + (extra || '') + '<div class="roll">' + ps(ly) + '</div></div></section>';
  }
  function end(label, a) { return '<section class="endcard" data-stop><div><img class="pack" data-spin src="assets/pack.png" alt="علبة نرهافلكس"><small>' + label + '</small>' + ps(a) + '</div></section>'; }

  var fire = '<canvas class="fx" aria-hidden="true"></canvas>';
  var a = C.d1, b = C.d2, c = C.d3, d = C.d4, h = '';
  var doors = [[1, 'd1c1', a.concept, '52% 50%'], [2, 'd2', b.concept, '53% 50%'], [3, 'd3', c.concept, '38% 50%'], [4, 'd4', d.demo, '72% 50%']];

  h += '<section class="stage" id="hero" data-stop>' + bg('hero', 1) + fire + '<div class="copy"><h1>حملة <em>نرهافلكس</em></h1><p>أربعة اتجاهات إبداعية لدوا الحموضة من <bdi dir="ltr">Nerhadou</bdi></p></div><span class="note">الصور تخيّلية لتوضيح الأفكار</span></section>';
  h += ACTS.html.receipt(doors.map(function (o) { return [o[0], o[2].map(esc).join(' ')]; }));

  h += cover(1, 'd1c1', a.concept) + think(1, 'hero', beat('INSIGHT', a.insight, 1) + beat('RATIONALE', a.rationale) + beat('IDEA', a.idea)) + ACTS.html.cloche();
  a.copies.forEach(function (k) { h += scene(1, k.img, k.title, k.scene, k.script, k.demo); });
  h += end('CAMPAIGN LINE', a.line);

  h += cover(2, 'd2', b.concept, fire) + think(2, 'd2', beat('INSIGHT', b.insight) + beat('RATIONALE', b.rationale) + beat('IDEA', b.idea));
  h += scene(2, 'd2a', '', '', b.open, null) + song(2, 'd2', b.lyrics, fire) + ACTS.html.fire() + scene(2, 'd2b', '', '', b.end, null) + end('DEMO', b.demo);

  h += cover(3, 'd3', c.concept) + think(3, 'd3', beat('INSIGHT', c.insight)) + song(3, 'd3', c.lyrics, '<div class="calm">' + bg('d3b') + '</div>') + end('DEMO', c.demo);

  h += cover(4, 'd4', [d.hook], '<div class="siren"></div>') + think(4, 'd4', beat('INSIGHT', d.insight) + beat('IDEA', d.idea.concat(d.line))) + ACTS.html.wall();
  h += scene(4, 'd4', 'COPY 1', d.script[0].t, d.script.slice(1), null) + end('DEMO', d.demo) + '<section class="stage cover t4 more" data-stop>' + bg('d4b') + '<div class="siren"></div><div class="copy"><div>' + ps(d.more) + '</div></div></section>';

  h += '<section id="close" data-stop><h2>أربعة اتجاهات</h2>' + doors.map(function (o) {
    return '<a href="#d' + o[0] + '"><b>0' + o[0] + '</b><span>' + o[2].map(esc).join(' ') + '</span></a>';
  }).join('') + '</section>';

  $('#main').innerHTML = h;
  $('#links').innerHTML = [1, 2, 3, 4].map(function (n) { return '<a href="#d' + n + '" aria-label="الاتجاه ' + n + '">0' + n + '</a>'; }).join('');

  $('#d3').classList.add('torch');
  ACTS.init();

  /* reveals */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('.rv').forEach(function (e) { io.observe(e); });

  /* scroll-linked motion */
  var px = $$('[data-px]'), scenes = $$('.scene'), spin = $$('[data-spin]'), links = $$('#links a'), closeEl = $('#close');
  var lit = $$('[data-lit]').map(function (e) { return { e: e, w: $$('.w', e) }; });
  var songs = $$('.song').map(function (e) { var p = $$('.roll p', e); return { e: e, r: $('.roll', e), p: p, cur: -1, fix: p.findIndex(function (q) { return /نرهافلكس/.test(q.textContent); }) }; });
  var covers = [1, 2, 3, 4].map(function (n) { return $('#d' + n); });
  var mx = 0, my = 0, busy = false;

  function tick() {
    busy = false;
    var H = innerHeight, now = -1;
    $('#bar').style.transform = 'scaleX(' + clamp(scrollY / (document.documentElement.scrollHeight - H)) + ')';
    if (!calm) px.forEach(function (e) {
      var r = e.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      var p = r.top / H;
      e.style.transform = 'translate3d(' + (mx * -14) + 'px,' + (p * -5 * H / 100 + my * -10) + 'px,0) scale(' + (1.03 + Math.abs(p) * 0.09) + ')';
    });
    lit.forEach(function (o) {
      var r = o.e.getBoundingClientRect();
      if (r.bottom < -H || r.top > H * 1.2) return;
      var n = clamp((H * 0.86 - r.top) / (r.height + H * 0.3)) * o.w.length;
      o.w.forEach(function (w, i) { w.classList.toggle('lit', i < n); });
    });
    scenes.forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      e.style.setProperty('--z', (1.12 - 0.12 * clamp(-r.top / (r.height - H))).toFixed(4));
    });
    songs.forEach(function (s) {
      var r = s.e.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      var n = Math.min(s.p.length - 1, Math.floor(clamp(-r.top / (r.height - H)) * s.p.length));
      if (n === s.cur) return;
      s.cur = n;
      s.p.forEach(function (p, i) { p.classList.toggle('on', i === n); });
      s.r.style.transform = 'translate3d(0,' + -(s.p[n].offsetTop + s.p[n].offsetHeight / 2) + 'px,0)';
      s.e.classList.toggle('relief', s.fix > -1 && n >= s.fix);
    });
    spin.forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.bottom > -H && r.top < H * 1.5) e.style.transform = 'rotate(' + (r.top / H - 0.2) * -16 + 'deg)';
    });
    covers.forEach(function (v, i) { if (v.getBoundingClientRect().top < H * 0.4) now = i; });
    if (closeEl.getBoundingClientRect().top < H * 0.4) now = -1;
    links.forEach(function (l, i) { l.classList.toggle('on', i === now); });
    document.body.classList.toggle('deep', scrollY > H * 0.5);
  }
  function req() { if (!busy) { busy = true; requestAnimationFrame(tick); } }
  function remeasure() { songs.forEach(function (s) { s.cur = -1; }); req(); }
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; req(); }, { passive: true });
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', remeasure);
  if (document.fonts) document.fonts.ready.then(remeasure);
  tick();

  /* embers */
  if (!calm) $$('canvas.fx').forEach(function (cv) {
    var g = cv.getContext('2d'), P = [], on = false, W, Hh, i;
    function size() { W = cv.width = cv.clientWidth; Hh = cv.height = cv.clientHeight; }
    function mk(any) { return { x: Math.random() * W, y: any ? Math.random() * Hh : Hh + 10, r: 0.6 + Math.random() * 2.4, v: 0.4 + Math.random() * 1.7, s: Math.random() * 6, l: 0.3 + Math.random() * 0.7 }; }
    function run() {
      if (!on) return;
      g.clearRect(0, 0, W, Hh);
      g.globalCompositeOperation = 'lighter';
      P.forEach(function (p, k) {
        p.y -= p.v; p.s += 0.03; p.x += Math.sin(p.s) * 0.5;
        if (p.y < -10) { P[k] = mk(); return; }
        g.globalAlpha = p.l * clamp(p.y / Hh * 1.3);
        g.fillStyle = p.r > 2 ? '#ffd27a' : '#ff7a24';
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
      });
      requestAnimationFrame(run);
    }
    new IntersectionObserver(function (es) {
      var v = es[es.length - 1].isIntersecting;
      if (v && !on) { size(); if (!P.length) for (i = 0; i < 70; i++) P.push(mk(1)); on = true; run(); } else if (!v) on = false;
    }).observe(cv);
    addEventListener('resize', size);
  });

  /* presenting: arrows move to the next stop, or one screen inside long scenes */
  function go(dir) {
    var y = scrollY, H = innerHeight, step = H * 0.8, t;
    var s = $$('[data-stop]').map(function (e) { return Math.round(e.getBoundingClientRect().top + y - (e.classList.contains('beat') ? H * 0.22 : 0)); });
    if (dir > 0 && ACTS.trigger()) return;
    if (dir > 0) t = Math.min.apply(0, s.filter(function (v) { return v > y + 8; }).concat(y + step));
    else t = Math.max.apply(0, s.filter(function (v) { return v < y - 8; }).concat(y - step));
    scrollTo({ top: t, behavior: calm ? 'auto' : 'smooth' });
  }
  function full() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }
  function jump(el) { el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && e.target === document.body)) { e.preventDefault(); go(1); }
    else if (k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); go(-1); }
    else if (/^[1-4]$/.test(k)) jump(covers[k - 1]);
    else if (k === 'f') full();
  });
  $('#fs').onclick = full;
  $$('a[href^="#"]').forEach(function (l) { l.addEventListener('click', function (e) { e.preventDefault(); jump($(l.getAttribute('href'))); }); });
})();
