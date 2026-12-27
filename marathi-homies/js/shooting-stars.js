/* Shooting stars over the home space backdrop — occasional bright streaks
   with glowing trails crossing the Earth-smash sky. Pauses while the
   archive is open; off under prefers-reduced-motion. */
(function () {
  "use strict";
  var canvas = document.getElementById("shootingStars");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  var landing = document.getElementById("viewHome");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var W = 0, H = 0, prev = 0, elapsed = 0, nextIn = 1.1, spawned = 0;
  var streaks = [];

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = rect.width; H = rect.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn() {
    var fromLeft = Math.random() < 0.5;
    var dir = fromLeft ? 1 : -1;
    var spd = 430 + Math.random() * 280;
    streaks.push({
      x: W * (fromLeft ? 0.12 + Math.random() * 0.4 : 0.5 + Math.random() * 0.42),
      y: H * (0.03 + Math.random() * 0.3),
      vx: dir * spd * 0.92,
      vy: spd * (0.3 + Math.random() * 0.16),
      age: 0,
      life: 0.75 + Math.random() * 0.35
    });
    spawned++;
  }

  function drawStreak(s) {
    var k = s.age / s.life;
    if (k >= 1) return;
    var fade = Math.sin(Math.PI * Math.min(1, k * 1.12));
    var tail = 0.17; /* seconds of trail */
    var tx = s.x - s.vx * tail, ty = s.y - s.vy * tail;
    var grad = ctx.createLinearGradient(tx, ty, s.x, s.y);
    if (grad && grad.addColorStop) {
      grad.addColorStop(0, "rgba(160,210,255,0)");
      grad.addColorStop(0.7, "rgba(200,230,255," + (0.55 * fade).toFixed(2) + ")");
      grad.addColorStop(1, "rgba(255,255,255," + (0.95 * fade).toFixed(2) + ")");
      ctx.strokeStyle = grad;
    } else {
      ctx.strokeStyle = "rgba(255,255,255," + (0.8 * fade).toFixed(2) + ")";
    }
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255," + (0.95 * fade).toFixed(2) + ")";
    ctx.fill();
  }

  function tick(now) {
    requestAnimationFrame(tick);
    var dt = prev ? Math.min(0.05, (now - prev) / 1000) : 0;
    prev = now;
    if (!W || (landing && landing.hidden)) {
      ctx.clearRect(0, 0, W, H);
      streaks = [];
      return;
    }
    elapsed += dt;
    if (elapsed >= nextIn) {
      elapsed = 0;
      nextIn = 2.6 + Math.random() * 3.8;
      spawn();
    }
    ctx.clearRect(0, 0, W, H);
    streaks = streaks.filter(function (s) {
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      return s.age < s.life;
    });
    streaks.forEach(drawStreak);
  }

  window.MHShootingStars = {
    get streaks() { return spawned; }
  };

  if (reduce) return;
  resize();
  if (window.ResizeObserver) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener("resize", resize);
  }
  requestAnimationFrame(tick);
})();
