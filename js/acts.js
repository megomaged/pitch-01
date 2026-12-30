/* Acts: each direction performs its own idea. Pure canvas/WebGL, works from file://.
   ACTS.html(name) returns markup; ACTS.init() wires it; ACTS.trigger() plays the act on screen and returns true if it did. */
window.ACTS = (function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  var N = 'نرهافلكس';

  /* every line below is lifted from the brief */
  var html = {
    receipt: function (rows) {
      return '<section class="order" id="order" data-stop><div class="bgi" data-px><img src="assets/hero.jpg" alt=""></div><div class="slot"></div><div class="paper"><div class="roll-out">' +
        '<header><strong>نرهافلكس</strong><span>أربعة اتجاهات إبداعية</span></header>' +
        rows.map(function (o) { return '<a href="#d' + o[0] + '" class="t' + o[0] + '"><b>' + o[0] + '</b><span>' + o[1] + '</span></a>'; }).join('') +
        '<div class="tablet-row"><img class="mini" src="assets/pack.png" alt=""><span>رقاقة ' + N + ' للحموضة<br>رقاقة لكل واحد بعد الأكل</span></div>' +
        '<footer>بالهنا والشفا</footer></div></div></section>';
    },
    cloche: function () {
      return act('cloche', '<div class="fit"><img src="assets/a1.jpg" alt=""><img class="dome" src="assets/dome.png" alt=""></div><div class="glint"></div><p class="after">إيه ده؟</p>');
    },
    fire: function () {
      return act('burn', '<div class="fit"><img src="assets/d2.jpg" alt=""><img class="late" src="assets/d2b.jpg" alt=""></div><canvas class="flames"></canvas><p class="before">أنا صدري قايد نار</p><img class="tab" src="assets/pack.png" alt=""><p class="after">' + N + '<br>هيطفيها</p>');
    },
    wall: function () {
      return act('wall', '<div class="fit"><img src="assets/d4.jpg" alt=""></div><div class="siren"></div><canvas class="shards"></canvas><p class="before">نار نااااااار</p><p class="after">أوعى الطريق<br>أوعى الطريق</p>');
    }
  };
  function act(n, inner) { return '<section class="act-stage ' + n + '" data-act="' + n + '" data-stop tabindex="0">' + inner + '</section>'; }

  /* ---- fire: fbm flames, u = strength 0..1 ---- */
  function Fire(cv) {
    var g = cv.getContext('webgl', { premultipliedAlpha: false, alpha: true });
    if (!g) return null;
    var fs = 'precision highp float;uniform vec2 r;uniform float t,u;' +
      'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'float b(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return v;}' +
      'void main(){vec2 p=gl_FragCoord.xy/r;float s=r.x/r.y;vec2 q=vec2(p.x*s*2.6,p.y*1.7-t*.95);' +
      'vec2 w=vec2(b(q+vec2(0.,t*.2)),b(q+vec2(5.2,1.3)));float f=b(q+w*1.7);' +
      'float edge=abs(p.x-.5)*2.;float top=(.42+.5*edge*edge)*u*1.35;' +
      'float d=f*1.25-p.y/max(top,.001)*.72+.18*u;float a=smoothstep(.16,.5,d);' +
      'vec3 c=mix(vec3(.55,.03,0.),vec3(1.,.32,.02),smoothstep(.2,.5,d));c=mix(c,vec3(1.,.74,.18),smoothstep(.45,.78,d));c=mix(c,vec3(1.,.97,.75),smoothstep(.8,1.1,d));' +
      'gl_FragColor=vec4(c,a*smoothstep(0.,.06,u));}';
    function sh(k, s) { var o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }
    var pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, fs));
    g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
    var ur = g.getUniformLocation(pr, 'r'), ut = g.getUniformLocation(pr, 't'), uu = g.getUniformLocation(pr, 'u');
    return function (t, u) {
      var w = Math.round(cv.clientWidth * 0.6), h = Math.round(cv.clientHeight * 0.6);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      g.viewport(0, 0, w, h); g.uniform2f(ur, w, h); g.uniform1f(ut, t); g.uniform1f(uu, u); g.drawArrays(g.TRIANGLES, 0, 3);
    };
  }
  function burn(el) {
    var draw = Fire(el.querySelector('canvas')), on = false, u = 0, t0 = performance.now();
    if (!draw) return;
    function loop(now) {
      if (!on) return;
      var goal = el.classList.contains('done') ? 0 : 1;
      u += (goal - u) * (goal ? 0.012 : 0.05);
      draw((now - t0) / 1000, u < 0.004 && !goal ? 0 : u);
      requestAnimationFrame(loop);
    }
    new IntersectionObserver(function (es) {
      var v = es[es.length - 1].isIntersecting;
      if (v && !on) { on = true; requestAnimationFrame(loop); } else if (!v) { on = false; u = 0; }
    }, { threshold: 0.25 }).observe(el);
  }

  /* ---- wall: the calm lunch is drawn on a canvas, then breaks from the point where the truck comes in ---- */
  function wall(el) {
    var cv = el.querySelector('canvas'), g = cv.getContext('2d'), im = new Image(), W, H, k, ox, oy, raf = 0;
    function size() {
      W = cv.width = el.clientWidth; H = cv.height = el.clientHeight;
      k = Math.max(W / im.width, H / im.height); ox = (W - im.width * k) / 2; oy = (H - im.height * k) / 2;
    }
    function whole() { if (!im.width) return; size(); g.setTransform(1, 0, 0, 1, 0, 0); if (el.classList.contains('done')) g.clearRect(0, 0, W, H); else g.drawImage(im, ox, oy, im.width * k, im.height * k); }
    el.reset = function () { cancelAnimationFrame(raf); whole(); };
    im.onload = whole; im.src = 'assets/d4a.jpg';
    addEventListener('resize', whole);
    el.play = function () {
      if (calm) { whole(); return; }
      size();
      var cx = ox + im.width * k * 0.72, cy = oy + im.height * k * 0.3, R = Math.hypot(W, H), rings = [0, 0.07, 0.15, 0.26, 0.42, 0.66, 1.05], A = 15, pts = [], S = [], i, j;
      for (i = 0; i < rings.length; i++) { pts[i] = []; for (j = 0; j < A; j++) { var an = (j + (i % 2) * 0.5 + (i && i < 6 ? Math.random() * 0.5 - 0.25 : 0)) / A * 6.2832, rr = rings[i] * R * (i && i < 6 ? 0.85 + Math.random() * 0.3 : 1); pts[i][j] = [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]; } }
      function add(a, b, c, ring) {
        var x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, f = 900 + Math.random() * 900;
        S.push({ p: [a, b, c], x: x, y: y, vx: dx / d * f, vy: dy / d * f * 0.7 - 260, r: (Math.random() - 0.5) * 7, z: Math.random() * 1.6, w: 0.34 + ring * 0.055 + Math.random() * 0.05 });
      }
      for (i = 0; i < rings.length - 1; i++) for (j = 0; j < A; j++) { var q = (j + 1) % A; add(pts[i][j], pts[i + 1][j], pts[i + 1][q], i); if (i) add(pts[i][j], pts[i + 1][q], pts[i][q], i); }
      var t0 = performance.now();
      cancelAnimationFrame(raf);
      (function loop() {
        var t = (performance.now() - t0) / 1000, live = 0;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
        S.forEach(function (s) {
          var e = Math.max(0, t - s.w), X = s.vx * e, Y = s.vy * e + 1500 * e * e, sc = 1 + s.z * e;
          if (s.y + Y > H * 1.7 || e > 2) return;
          live++;
          g.setTransform(1, 0, 0, 1, 0, 0); g.translate(s.x + X, s.y + Y); g.rotate(s.r * e); g.scale(sc, sc); g.translate(-s.x, -s.y);
          g.save(); g.beginPath(); g.moveTo(s.p[0][0], s.p[0][1]); g.lineTo(s.p[1][0], s.p[1][1]); g.lineTo(s.p[2][0], s.p[2][1]); g.closePath();
          g.clip(); g.drawImage(im, ox, oy, im.width * k, im.height * k);
          if (e) { g.fillStyle = 'rgba(20,6,2,' + Math.min(0.45, e * 0.7) + ')'; g.fillRect(0, 0, W, H); }
          g.restore();
          if (t > (s.w - 0.34) * 0.8) { g.strokeStyle = e ? 'rgba(255,240,215,.85)' : 'rgba(35,14,6,.85)'; g.lineWidth = e ? 2.5 : 2; g.stroke(); }
        });
        if (live) raf = requestAnimationFrame(loop);
      })();
    };
  }

  /* ---- dark room: the pointer is the only light; drifts by itself until the mouse moves ---- */
  function torch(el) {
    var x = 0.4, y = 0.32, tx = x, ty = y, last = -9999, on = false;
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; last = performance.now(); });
    function loop(n) {
      if (!on) return;
      if (n - last > 3500) { tx = 0.36 + Math.sin(n / 2100) * 0.17; ty = 0.34 + Math.sin(n / 1400) * 0.12; }
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      el.style.setProperty('--x', (x * 100).toFixed(2) + '%'); el.style.setProperty('--y', (y * 100).toFixed(2) + '%');
      requestAnimationFrame(loop);
    }
    if (calm) return;
    new IntersectionObserver(function (es) { var v = es[es.length - 1].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(loop); } else if (!v) on = false; }).observe(el);
  }

  function fire(el) { if (el.classList.contains('done')) return false; el.classList.add('done'); if (el.play) el.play(); return true; }
  return {
    html: html,
    init: function () {
      $$('[data-act]').forEach(function (el) {
        if (el.dataset.act === 'burn') burn(el);
        if (el.dataset.act === 'wall') wall(el);
        el.addEventListener('click', function () { fire(el); });
        /* replay when the presenter comes back to it */
        new IntersectionObserver(function (es) { if (!es[es.length - 1].isIntersecting && el.classList.contains('done')) { el.classList.remove('done'); if (el.reset) el.reset(); } }).observe(el);
      });
      $$('.torch').forEach(torch);
      var o = document.getElementById('order');
      new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) o.classList.add('print'); }, { threshold: 0.45 }).observe(o);
    },
    trigger: function () {
      var hit = $$('[data-act]').filter(function (el) { return Math.abs(el.getBoundingClientRect().top) < innerHeight * 0.15; })[0];
      return hit ? fire(hit) : false;
    }
  };
})();
