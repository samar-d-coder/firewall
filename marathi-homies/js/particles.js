/* Seasonal particle engine — snow, rain, embers, leaves, petals, dust.
   One lightweight canvas loop per surface. Stops when hidden/replaced. */
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function make(canvas, type, palette) {
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, raf = null, parts = [], running = false;

    function resize() {
      var r = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function count() {
      var base = Math.round((W * H) / 22000);
      if (type === "rain") return Math.min(150, base * 2);
      if (type === "drizzle") return Math.min(80, base);
      return Math.max(24, Math.min(110, base));
    }

    function spawn(anywhere) {
      var p = { x: Math.random() * W, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.04 };
      switch (type) {
        case "snow":
          p.y = anywhere ? Math.random() * H : -10;
          p.r = 1 + Math.random() * 2.6; p.vy = 0.35 + Math.random() * 0.9;
          p.vx = (Math.random() - 0.5) * 0.35; p.drift = Math.random() * Math.PI * 2;
          p.color = palette.glow; p.alpha = 0.35 + Math.random() * 0.55;
          break;
        case "rain": case "drizzle":
          p.y = anywhere ? Math.random() * H : -30;
          p.len = type === "rain" ? 14 + Math.random() * 16 : 8 + Math.random() * 9;
          p.vy = (type === "rain" ? 11 : 7) + Math.random() * 6; p.vx = -1.6;
          p.color = palette.glow; p.alpha = 0.18 + Math.random() * 0.35;
          break;
        case "embers":
          p.y = anywhere ? Math.random() * H : H + 6;
          p.r = 0.8 + Math.random() * 2.2; p.vy = -(0.5 + Math.random() * 1.3);
          p.vx = (Math.random() - 0.5) * 0.6; p.drift = Math.random() * Math.PI * 2;
          p.color = Math.random() < 0.5 ? palette.accent : palette.glow; p.alpha = 0.4 + Math.random() * 0.6;
          break;
        case "leaves": case "petals":
          p.y = anywhere ? Math.random() * H : -14;
          p.w = 5 + Math.random() * 7; p.h = p.w * 0.55;
          p.vy = 0.5 + Math.random() * 1.1; p.vx = (Math.random() - 0.5) * 0.9;
          p.drift = Math.random() * Math.PI * 2;
          p.color = Math.random() < 0.6 ? palette.accent : palette.glow; p.alpha = 0.35 + Math.random() * 0.5;
          break;
        default: /* dust */
          p.y = anywhere ? Math.random() * H : H + 5;
          p.r = 0.7 + Math.random() * 2; p.vy = -(0.15 + Math.random() * 0.45);
          p.vx = (Math.random() - 0.5) * 0.3; p.drift = Math.random() * Math.PI * 2;
          p.color = palette.glow; p.alpha = 0.15 + Math.random() * 0.4;
      }
      return p;
    }

    function step(p) {
      p.drift += 0.015;
      switch (type) {
        case "snow": p.x += p.vx + Math.sin(p.drift) * 0.4; p.y += p.vy; break;
        case "rain": case "drizzle": p.x += p.vx; p.y += p.vy; break;
        case "embers": p.x += p.vx + Math.sin(p.drift) * 0.5; p.y += p.vy; break;
        case "leaves": case "petals":
          p.x += p.vx + Math.sin(p.drift) * 0.8; p.y += p.vy; p.rot += p.vr + 0.01; break;
        default: p.x += p.vx + Math.sin(p.drift) * 0.25; p.y += p.vy;
      }
      if (p.y > H + 24 || p.y < -34 || p.x < -30 || p.x > W + 30) Object.assign(p, spawn(false));
      return p;
    }

    function draw(p) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      if (type === "rain" || type === "drizzle") {
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * 1.4, p.y + p.len); ctx.stroke();
      } else if (type === "leaves" || type === "petals") {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath(); ctx.ellipse(0, 0, p.w, p.h, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function frame() {
      if (!running) return;
      var r = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : null;
      if (r && (Math.abs(r.width - W) > 2 || Math.abs(r.height - H) > 2)) {
        resize();
        parts = [];
        var n = count();
        for (var i = 0; i < n; i++) parts.push(spawn(true));
      }
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) draw(step(parts[i]));
      raf = requestAnimationFrame(frame);
    }

    function start() {
      resize();
      parts = [];
      var n = count();
      for (var i = 0; i < n; i++) parts.push(spawn(true));
      if (reduced) { ctx.clearRect(0, 0, W, H); parts.forEach(draw); running = false; return; }
      if (!running) { running = true; raf = requestAnimationFrame(frame); }
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }

    window.addEventListener("resize", function () { if (running) { resize(); } });
    return { start: start, stop: stop };
  }

  window.MHParticles = {
    /* generic seasonal layer */
    seasonal: function (canvas, type, palette) { return make(canvas, type, palette); },
    /* slow drifting dust for the landing screen */
    dust: function (canvas) {
      return make(canvas, "dust", { glow: "#e8dcc0", accent: "#e8dcc0" });
    }
  };
})();
