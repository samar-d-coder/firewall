/* Snowfall over the WE hero — soft flakes drifting down in front of the
   stadium big screen. Pauses when the hero scrolls away; under
   prefers-reduced-motion a single still frame of flakes is drawn. */
(function () {
  "use strict";
  var canvas = document.getElementById("heroSnow");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, flakes = [], visible = true, raf = 0, prev = 0, time = 0, frames = 0;

  function seed() {
    var n = Math.round(Math.min(170, Math.max(55, (W * H) / 9000)));
    flakes = [];
    for (var i = 0; i < n; i++) {
      flakes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.9 + Math.random() * 2.4,
        s: 18 + Math.random() * 48,          /* fall speed px/s */
        ph: Math.random() * Math.PI * 2,     /* sway phase */
        sw: 10 + Math.random() * 22,         /* sway speed px/s */
        a: 0.3 + Math.random() * 0.65        /* alpha */
      });
    }
  }

  function drawFlake(f) {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255," + f.a.toFixed(2) + ")";
    ctx.fill();
  }

  function drawStatic() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) drawFlake(flakes[i]);
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = rect.width; H = rect.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    if (reduce) drawStatic();
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!visible || document.hidden) { prev = now; return; }
    var dt = prev ? Math.min(0.05, (now - prev) / 1000) : 0;
    prev = now;
    time += dt;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.s * dt;
      f.x += Math.sin(time * 0.9 + f.ph) * f.sw * dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      if (f.x > W + 5) f.x = -5; else if (f.x < -5) f.x = W + 5;
      drawFlake(f);
    }
    frames++;
  }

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
  if (!reduce) raf = requestAnimationFrame(tick);

  window.MHHeroSnow = {
    get frames() { return frames; }
  };
})();
