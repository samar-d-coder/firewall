/* Particle title — "MARATHI HOMIES" as thousands of drifting canvas particles.
   Vanilla port of the Particle Logo effect (Dot, bydot.co): the words are
   drawn offscreen in Baloo 2 and sampled; every particle gets a home point
   inside the letterforms. Particles shimmer, a share streams out along a
   leaning axis and fades back home, they gather into the words on load, and
   the pointer brushes them aside. Transparent canvas — it sits on the blue
   checker menu. Pauses offscreen; holds still with prefers-reduced-motion. */
(function () {
  "use strict";
  var canvas = document.getElementById("particleTitle");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var LINES = ["MARATHI", "HOMIES"];
  var SAMPLE_W = 1024, SAMPLE_H = 512;
  /* weighted palette: mostly white, with Smash-Karts gold / sky / orange sparks */
  var PALETTE = ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFC93C", "#FFC93C", "#AEE1FF", "#FF9D3C"];
  var SETTINGS = {
    flowAngle: 62,      /* stream direction in degrees (leans right) */
    flow: 0.38,         /* share of particles that drift out and return */
    flowLength: 0.9,    /* how far they drift, relative to the title block */
    spread: 1,          /* how wide the stream fans out */
    speed: 0.32,        /* speed of the flow */
    particleSize: 1.15, /* particle size in px (before per-particle variance) */
    shimmer: true,      /* particles glitter */
    interactive: true,  /* pointer brushes particles aside */
    intro: true         /* particles gather into the words when they appear */
  };

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var width = 0, height = 0;
  var time = 0, prev = 0, raf = 0;
  var visible = true, ready = false, cancelled = false;
  var pointer = null;
  var count = 0, sampled = 0;
  var hx = null, hy = null, rnd = [], ox = null, oy = null, colIdx = null;
  var blockAspect = 2.2; /* updated after sampling: text width / two-line height */
  var burstStart = -1; /* performance.now() when the PLAY burst began; -1 = idle */

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* Draw the words offscreen and collect the points inside the letterforms.
     Normalised: hx spans -0.5..0.5 across the text width,
     hy spans -0.5..0.5 across the two-line block height. */
  function sampleText() {
    var sc = document.createElement("canvas");
    sc.width = SAMPLE_W; sc.height = SAMPLE_H;
    var sctx = sc.getContext("2d", { willReadFrequently: true });
    if (!sctx) return new Float32Array(0);
    function setFont(size) { sctx.font = "800 " + size + "px \"Baloo 2\", sans-serif"; }
    function textW(t) { var m = sctx.measureText(t); return (m && m.width) || 0; }
    var size = 210;
    setFont(size);
    var widest = Math.max(textW(LINES[0]), textW(LINES[1]));
    if (widest > 980) { size = Math.floor(size * 980 / widest); setFont(size); }
    var blockW = Math.max(textW(LINES[0]), textW(LINES[1])); /* widest line */
    var lineH = size * 0.98;
    var blockH = lineH * 2;
    if (blockW > 0 && blockH > 0) blockAspect = blockW / blockH;
    sctx.fillStyle = "#fff";
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    var cx = SAMPLE_W / 2, cy = SAMPLE_H / 2;
    sctx.fillText(LINES[0], cx, cy - lineH / 2);
    sctx.fillText(LINES[1], cx, cy + lineH / 2);
    var img = sctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H);
    if (!img || !img.data || !blockW) return new Float32Array(0);
    var data = img.data;
    var pts = [];
    for (var y = 0; y < SAMPLE_H; y++) {
      for (var x = 0; x < SAMPLE_W; x++) {
        if (data[(y * SAMPLE_W + x) * 4 + 3] > 120) {
          pts.push((x - cx) / blockW, (y - cy) / blockH);
        }
      }
    }
    return Float32Array.from(pts);
  }

  function seedParticles(pts) {
    var n = pts.length / 2;
    if (n < 2) return false;
    sampled = n;
    var rect = canvas.getBoundingClientRect();
    var w0 = rect.width || window.innerWidth;
    var h0 = rect.height || window.innerHeight;
    count = Math.round(clamp(w0 * h0 / 130, 4500, 12000));
    hx = new Float32Array(count); hy = new Float32Array(count);
    ox = new Float32Array(count); oy = new Float32Array(count);
    colIdx = new Uint8Array(count);
    rnd = [];
    for (var r = 0; r < 7; r++) rnd.push(new Float32Array(count));
    for (var i = 0; i < count; i++) {
      var k = Math.floor(Math.random() * n);
      hx[i] = pts[k * 2] + (Math.random() - 0.5) / SAMPLE_W;
      hy[i] = pts[k * 2 + 1] + (Math.random() - 0.5) / SAMPLE_H;
      for (var j = 0; j < 7; j++) rnd[j][i] = Math.random();
      var c = Math.random();
      colIdx[i] = c < 0.62 ? (Math.random() * 4) | 0
        : c < 0.82 ? 4 + ((Math.random() * 2) | 0)
        : c < 0.93 ? 6 : 7;
    }
    return true;
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    width = rect.width; height = rect.height;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce && ready) draw(0);
  }

  function draw(dt) {
    ctx.clearRect(0, 0, width, height);
    if (!ready || !width) return;
    /* fit the two-line block: at most 94% wide and 54% tall, centred a touch above middle */
    var logoW = Math.min(width * 0.94, height * 0.54 * blockAspect);
    var logoH = logoW / blockAspect;
    var cx = width / 2;
    var cy = height * (width < height ? 0.42 : 0.40);
    var unit = logoH * 1.25; /* flow / intro scale, like the component's logo scalar */
    var a = (SETTINGS.flowAngle * Math.PI) / 180;
    var ax = Math.cos(a), ay = -Math.sin(a);
    var px = -ay, py = ax;
    var motion = !reduce;
    var introT = (SETTINGS.intro && motion) ? time / 2.2 : 1;
    var pr = Math.max(0.4, SETTINGS.particleSize);
    var push = SETTINGS.interactive && pointer && motion;
    var reach = Math.max(42, logoH * 0.26);
    var relax = Math.exp(-dt * 3);
    var lastColor = "";
    var bursting = burstStart >= 0 && !reduce;
    var bt = bursting ? clamp((performance.now() - burstStart) / 1050, 0, 1) : 0;

    for (var i = 0; i < count; i++) {
      var r0 = rnd[0][i], r1 = rnd[1][i], r2 = rnd[2][i], r3 = rnd[3][i];
      var r4 = rnd[4][i], r5 = rnd[5][i], r6 = rnd[6][i];
      var x = cx + hx[i] * logoW;
      var y = cy + hy[i] * logoH;
      var alpha = 0.5 + r0 * 0.5;

      /* PLAY burst: every particle rockets outward from its letterform,
         filling the whole screen, then fades as the wipe takes over */
      if (bursting) {
        var be = 1 - Math.pow(1 - bt, 3);
        var bang = Math.atan2(hy[i], hx[i]) + (r6 - 0.5) * 0.9;
        var bdist = (0.35 + r2 * 0.95) * Math.max(width, height) * 0.62 * be;
        x += Math.cos(bang) * bdist;
        y += Math.sin(bang) * bdist - be * 34 * r4;
        alpha *= 1 - Math.max(0, (bt - 0.55) / 0.45);
      }

      /* drifting particles: rest in place, flow out along the axis, fade back home */
      if (!bursting && motion && r1 < SETTINGS.flow) {
        var period = (5 + r2 * 5) / Math.max(0.1, SETTINGS.speed);
        var u = (time / period + r3) % 1;
        var rest = 0.45;
        if (u >= rest) {
          var p = (u - rest) / (1 - rest);
          var along = hx[i] * ax + hy[i] * ay + (r4 - 0.5) * 0.25;
          var side = along >= 0 ? 1 : -1;
          var dist = Math.pow(p, 1.35) * SETTINGS.flowLength * unit * (0.35 + r5 * 0.95);
          var fan = (r6 - 0.5) * (0.35 + p) * unit * 0.75 * SETTINGS.spread;
          var wave = Math.sin(time * 0.7 + r2 * 9 + p * 4) * p * unit * 0.03;
          x += side * dist * ax + (fan + wave) * px;
          y += side * dist * ay + (fan + wave) * py;
          alpha *= Math.pow(1 - p, 1.1);
        } else if (u < 0.06) {
          alpha *= u / 0.06;
        }
      }

      /* glitter: each particle catches the light at its own rhythm */
      if (!bursting && SETTINGS.shimmer && motion) {
        var w = Math.sin(time * (0.8 + r4 * 2.6) + r5 * 40);
        alpha *= r6 > 0.92 ? 0.35 + 0.65 * Math.pow(Math.max(0, w), 6) * 1.6 : 0.6 + 0.4 * w;
      }

      /* gather into the words when they appear: in from the stream along the axis */
      if (!bursting && introT < 1) {
        var t = clamp((introT - r3 * 0.35) / 0.65, 0, 1);
        var e = 1 - Math.pow(1 - t, 3);
        var side2 = r4 < 0.5 ? -1 : 1;
        var far = unit * (0.7 + r5 * 1.4);
        var sx = cx + hx[i] * logoW + side2 * far * ax + (r6 - 0.5) * unit * px;
        var sy = cy + hy[i] * logoH + side2 * far * ay + (r6 - 0.5) * unit * py;
        x = sx + (x - sx) * e;
        y = sy + (y - sy) * e;
        alpha *= t;
      }

      /* the pointer brushes particles aside; they ease back */
      if (!bursting && motion) {
        if (push) {
          var dx = x + ox[i] - pointer.x;
          var dy = y + oy[i] - pointer.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < reach * reach && d2 > 0.01) {
            var d = Math.sqrt(d2);
            var f = (1 - d / reach) * reach * 0.12;
            ox[i] += (dx / d) * f;
            oy[i] += (dy / d) * f;
          }
        }
        ox[i] *= relax;
        oy[i] *= relax;
        x += ox[i];
        y += oy[i];
      }

      if (alpha < 0.02) continue;
      var col = PALETTE[colIdx[i]];
      if (col !== lastColor) { ctx.fillStyle = col; lastColor = col; }
      ctx.globalAlpha = Math.min(1, alpha);
      var sz = pr * (0.55 + r0 * 1.15) * (bursting ? 1 + bt * 1.6 : 1);
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;
    if (bursting && bt >= 1) burstStart = -1;
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!visible) { prev = now; return; }
    var dt = prev ? Math.min(0.05, (now - prev) / 1000) : 0;
    prev = now;
    if (ready) time += dt;
    draw(dt);
  }

  function boot() {
    if (cancelled) return;
    var pts = sampleText();
    if (seedParticles(pts)) {
      ready = true;
      if (reduce) draw(0);
    }
    resize();
  }

  /* sample with the real Baloo faces once loaded; never block forever */
  var fontReady = null;
  if (document.fonts && document.fonts.load) {
    fontReady = document.fonts.load("800 100px \"Baloo 2\"").catch(function () {});
  }
  Promise.race([
    fontReady || Promise.resolve(),
    new Promise(function (res) { setTimeout(res, 1600); })
  ]).then(boot).catch(boot);

  resize();
  if (window.ResizeObserver) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener("resize", resize);
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }).observe(canvas);
  }

  /* pointer brush — listened on the landing stage (the centre layer sits above the canvas) */
  var stage = document.getElementById("viewHome") || canvas;
  stage.addEventListener("pointermove", function (e) {
    var rect = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  });
  stage.addEventListener("pointerleave", function () { pointer = null; });

  if (!reduce) raf = requestAnimationFrame(tick);

  window.MHParticleTitle = {
    burst: function () { if (!reduce && ready) burstStart = performance.now(); },
    restart: function () { time = 0; burstStart = -1; if (reduce && ready) draw(0); },
    get points() { return sampled; },
    get ready() { return ready; }
  };

  window.addEventListener("pagehide", function () {
    cancelled = true;
    cancelAnimationFrame(raf);
  });
})();
