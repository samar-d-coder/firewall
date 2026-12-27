/* Lanyard rail — every member hangs as a badge on a horizontal rail.
   Swipe/drag to travel, pull a badge down to stretch its reel,
   click to flip it (birthday + photo on the front, file details on the back).
   Spring physics ported from the reference component, in vanilla JS. */
(function () {
  "use strict";
  var stage = document.getElementById("lanyardStage");
  var dotsEl = document.getElementById("lbDots");
  var cap1 = document.getElementById("lbCap1");
  var cap2 = document.getElementById("lbCap2");
  if (!stage || !window.MH_MEMBERS) return;

  var MEMBERS = window.MH_MEMBERS;
  var MH = window.MH;
  var n = MEMBERS.length;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var MAX_W = 124, EM = 11.2, PERSPECTIVE = 900, MAX_STRETCH = 64;
  var SWING_K = 28, SWING_DAMP = 2.2, LAG = 0.12, REEL_K = 220, REEL_ZETA = 0.5;
  var REST_Y = [9, -10, 7, -8, 10, -7, 8, -9];
  var REST_Z = [-1.6, 1.2, -2, 1.5, -1, 1.8, -1.3, 2];
  var DROPS = [6, 20, 0, 13, 22, 4, 16, 9];
  var HINT_FLIP = "Click or press Enter to flip the badge";
  var HINT_BACK = "Click again or press Esc to turn it back";

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function pad2(v) { return ("0" + v).slice(-2); }
  function hash(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function prng(seed) {
    var a = seed || 1;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function qrPath(seed) {
    var size = 21, next = prng(seed), d = "";
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var corner = [[0, 0], [size - 7, 0], [0, size - 7]].some(function (c) {
        return x >= c[0] && x < c[0] + 7 && y >= c[1] && y < c[1] + 7;
      });
      var quiet = (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
      var on;
      if (corner) on = Math.max(Math.abs(x - (corner ? 0 : 0)), 0) !== -1 && !(Math.abs(x - 3) === 2 && Math.abs(y - 3) === 2) && !(Math.abs(x - (size - 4)) === 2 && Math.abs(y - 3) === 2) && !(Math.abs(x - 3) === 2 && Math.abs(y - (size - 4)) === 2);
      else if (quiet) on = false;
      else if (x === 6 || y === 6) on = (x + y) % 2 === 0;
      else on = next() > 0.52;
      if (on) d += "M" + x + " " + y + "h1v1h-1z";
    }
    return d;
  }
  function barcode(seed) {
    var next = prng(seed ^ 0x9e3779b9), x = 0, d = "";
    while (x < 92) {
      var w = 1 + Math.floor(next() * 3);
      d += "M" + x + " 0h" + w + "v20h-" + w + "z";
      x += w + 1 + Math.floor(next() * 2.2);
    }
    return { d: d, width: x };
  }
  function soft(distance, max) {
    var knee = max * 0.75;
    if (distance <= knee) return distance;
    return knee + (max - knee) * (1 - Math.exp(-(distance - knee) / (max - knee)));
  }

  /* ---------------- geometry ---------------- */
  var geo = null;
  function geometry(W) {
    var u = W / MAX_W;
    var H = Math.round(W * 1.82); /* tall vertical badge */
    var railR = Math.max(3, 4.2 * u);
    var railY = 14 + railR;
    var ring = 9 * u;
    var pivotY = railY + ring * 0.8;
    var strapW = Math.max(8, 11 * u);
    var crimp = 6 * u;
    var reel = 21 * u;
    var cordRest = 12 * u;
    var clipH = 13 * u;
    var clipW = 30 * u;
    var base = 56 * u;
    var straps = [], reelTops = [], clipTops = [], cardTops = [], pendulum = [], swingK = [], couple = [];
    var restLength = 0;
    for (var i = 0; i < n; i++) {
      var len = base + (DROPS[i % DROPS.length] || 0) * u;
      straps.push(len);
      var reelTop = pivotY + len + crimp * 0.6;
      reelTops.push(reelTop);
      var clipTop = reelTop + reel * 0.82 + cordRest;
      clipTops.push(clipTop);
      var cardTop = clipTop + clipH * 0.62;
      cardTops.push(cardTop);
      var pend = cardTop + H / 2 - pivotY;
      pendulum.push(pend);
      restLength = pend;
    }
    for (var j = 0; j < n; j++) {
      swingK.push((SWING_K * restLength) / pendulum[j]);
      couple.push((0.25 * 57.3) / pendulum[j]);
    }
    var bottom = 0;
    cardTops.forEach(function (t) { bottom = Math.max(bottom, t + H); });
    return {
      W: W, H: H, u: u, railR: railR, railY: railY, ring: ring, pivotY: pivotY,
      strapW: strapW, crimp: crimp, reel: reel, cordRest: cordRest, clipH: clipH, clipW: clipW,
      straps: straps, reelTops: reelTops, clipTops: clipTops, cardTops: cardTops, pendulum: pendulum,
      swingK: swingK, couple: couple,
      maxStretch: Math.round(MAX_STRETCH * Math.min(1, W / 118)),
      height: Math.ceil(bottom + 16 * u + 8)
    };
  }

  function layoutTargets(width, W, center) {
    var pitch = W * 1.2;
    var total = pitch * n;
    var cyclic = n > 2 && total >= width + W * 2;
    var xs = [];
    for (var i = 0; i < n; i++) {
      var k = i - center;
      if (cyclic) {
        k = ((k % n) + n) % n;
        if (k >= n / 2) k -= n;
      }
      xs.push(width / 2 + k * pitch);
    }
    return { xs: xs, total: cyclic ? total : 0 };
  }

  /* ---------------- simulation state ---------------- */
  var S = {
    x: [], vx: [], px: [], tx: [], sw: [], vsw: [], beta: [],
    ry: [], vry: [], tr: [], rz: [], vrz: [], tz: [],
    lift: [], vlift: [], tl: [], pop: [], vpop: [], tp: [],
    st: [], vst: [],
    drag: -1, pull: -1, free: 0, last: 0, raf: 0
  };
  var stageW = 1100;
  var cyclic = true;
  var activeIdx = MEMBERS.findIndex(function (m) { return m.id === "vaishnavi"; });
  if (activeIdx < 0) activeIdx = 0;
  var flippedIdx = -1;
  var focusIdx = activeIdx;
  var interacted = false;
  var playing = !reduced;
  var apTimer = null;
  var suppressClickUntil = 0;
  var P = { id: -1, index: -1, x: 0, y: 0, mode: "", kind: "", lastX: 0, lastY: 0, lastT: 0, v: 0, swipe: 0, hoverX: 0, hoverT: 0, hoverHit: -1 };

  /* ---------------- build badges ---------------- */
  var railEl = document.getElementById("lbRail");
  var parts = [];

  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  function svgPath(d, viewBox, cls) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("aria-hidden", "true");
    if (cls) svg.setAttribute("class", cls);
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "currentColor");
    svg.appendChild(path);
    return svg;
  }

  MEMBERS.forEach(function (m, i) {
    var mo = MH.monthById(m.month);
    var seed = hash(m.id + ":" + m.name);
    var bars = barcode(seed);
    var digits = String(seed % 1000000000).padStart(9, "0");
    var accent = mo.accent;

    var slot = el("div", "lb-slot", stage);
    slot.style.setProperty("--tone", accent);
    slot.dataset.lanyard = i;

    var ring = el("span", "lb-ring", slot);
    ring.setAttribute("aria-hidden", "true");

    var swing = el("span", "lb-swing", slot);
    var shadowStrap = el("span", "lb-strap-shadow", swing);
    var strap = el("span", "lb-strap", swing);
    el("span", "lb-strap-stitch", strap);
    var crimpEl = el("span", "lb-crimp", swing);
    crimpEl.setAttribute("aria-hidden", "true");
    var reelEl = el("span", "lb-reel", swing);
    reelEl.setAttribute("aria-hidden", "true");
    var cord = el("span", "lb-cord", swing);
    cord.setAttribute("aria-hidden", "true");

    var hang = el("span", "lb-hang", swing);
    var shadowWrap = el("span", "lb-shadowwrap", hang);
    shadowWrap.setAttribute("aria-hidden", "true");
    var shadow = el("span", "lb-shadow", shadowWrap);

    var cardOffset = 0; /* set in layoutStatic */
    var badge = document.createElement("button");
    badge.type = "button";
    badge.className = "lb-badge";
    badge.dataset.badge = i;
    badge.setAttribute("aria-label", m.name + ", " + MH.dateLabel(m));
    badge.setAttribute("aria-pressed", "false");
    badge.tabIndex = i === activeIdx ? 0 : -1;
    hang.appendChild(badge);

    var flip = el("span", "lb-flip", badge);
    /* front */
    var front = el("span", "lb-face lb-face-front", flip);
    var b1 = el("span", "lb-band tall", front); b1.setAttribute("aria-hidden", "true");
    var hole1 = el("span", "lb-hole", front); hole1.setAttribute("aria-hidden", "true");
    var photo = el("span", "lb-photo", front);
    var photoIn = el("span", "lb-photo-in", photo);
    photoIn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="15" r="7" fill="currentColor"/><path d="M6 38c1.5-8 7-12 14-12s12.5 4 14 12z" fill="currentColor"/></svg>';
    var img = document.createElement("img");
    img.src = m.profileImage;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    img.addEventListener("error", function () { img.remove(); });
    photoIn.appendChild(img);
    var nameEl = el("span", "lb-name", front); nameEl.textContent = m.name;
    var roleEl = el("span", "lb-role", front); roleEl.textContent = MH.dateLabel(m).replace("DATE NOT ON RECORD", "Birthday not on record");
    var teamEl = el("span", "lb-team", front); teamEl.textContent = mo.name + " · " + mo.season;
    var barcodeWrap = el("span", "lb-barcode", front);
    var bcSvg = svgPath(bars.d, "0 0 " + bars.width + " 20");
    bcSvg.setAttribute("preserveAspectRatio", "none");
    barcodeWrap.appendChild(bcSvg);
    var digitsEl = el("span", "lb-digits", barcodeWrap); digitsEl.textContent = digits;

    /* back */
    var back = el("span", "lb-face lb-face-back", flip);
    var b2 = el("span", "lb-band", back); b2.setAttribute("aria-hidden", "true");
    var hole2 = el("span", "lb-hole", back); hole2.setAttribute("aria-hidden", "true");
    var backName = el("span", "lb-back-name", back); backName.textContent = m.name;
    var backRole = el("span", "lb-back-role", back); backRole.textContent = MH.dateLabel(m);
    var bio = el("span", "lb-back-bio", back);
    bio.textContent = m.description || (m.day != null
      ? "Birthday on record: " + MH.dateLabel(m) + ". File " + MH.code(m) + " is open and waiting for its first memory."
      : "Birthday not on record yet. File " + MH.code(m) + " is open and waiting for its first memory.");
    var tags = el("span", "lb-tags", back);
    [MH.code(m), mo.name.toUpperCase(), "KART #" + (i + 1)].forEach(function (t) {
      var chip = el("span", "lb-tag", tags); chip.textContent = t;
    });
    var qr = svgPath(qrPath(seed), "-1 -1 23 23", "lb-qr");
    back.appendChild(qr);
    var shade = el("span", "lb-shade", flip);
    shade.setAttribute("aria-hidden", "true");
    var edgeL = el("span", "lb-edge lb-edge-l", flip); edgeL.setAttribute("aria-hidden", "true");
    var edgeR = el("span", "lb-edge lb-edge-r", flip); edgeR.setAttribute("aria-hidden", "true");

    /* clip (above card) */
    var clip = el("span", "lb-clip", hang);
    clip.setAttribute("aria-hidden", "true");
    var clipTopEl = el("span", "lb-clip-top", clip);
    var clipHole = el("span", "lb-clip-hole", clip);

    /* back-face action links (overlay, shown when turned) */
    var links = el("span", "lb-links", hang);
    var linksInner = el("span", "lb-links-inner", links);
    var openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "lb-link-btn";
    openBtn.textContent = "OPEN FILE →";
    openBtn.addEventListener("pointerdown", function (e) { e.stopPropagation(); stopAutoplay(); });
    openBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (window.MHArchive) window.MHArchive.openMember(m.id);
    });
    var skBtn = document.createElement("button");
    skBtn.type = "button";
    skBtn.className = "lb-link-btn";
    skBtn.textContent = "SK FILE →";
    skBtn.addEventListener("pointerdown", function (e) { e.stopPropagation(); stopAutoplay(); });
    skBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (window.MHRouter) window.MHRouter.show("sk", { openSkId: m.id });
    });
    linksInner.appendChild(openBtn);
    linksInner.appendChild(skBtn);

    badge.addEventListener("focus", function () {
      focusIdx = i;
      if (P.id < 0) { stopAutoplay(); setActive(i); }
    });
    badge.addEventListener("click", function (e) {
      if (Date.now() < suppressClickUntil) return;
      if (e.detail === 0 || activeIdx === i) toggle(i);
      else setActive(i);
    });

    parts.push({
      slot: slot, ring: ring, swing: swing, shadowStrap: shadowStrap, strap: strap, crimp: crimpEl,
      reel: reelEl, cord: cord, hang: hang, shadowWrap: shadowWrap, shadow: shadow,
      badge: badge, flip: flip, clip: clip, links: links
    });
  });

  /* dots */
  var dots = MEMBERS.map(function (m, i) {
    var d = document.createElement("button");
    d.type = "button";
    d.className = "lb-dot";
    d.setAttribute("aria-label", "Show " + m.name);
    d.addEventListener("click", function () { stopAutoplay(); setActive(i); });
    dotsEl.appendChild(d);
    return d;
  });

  /* ---------------- static layout from geometry ---------------- */
  function layoutStatic() {
    var g = geo, W = g.W, u = g.u, base = W / EM;
    stage.style.height = g.height + "px";
    railEl.style.top = (g.railY - g.railR) + "px";
    railEl.style.height = (g.railR * 2) + "px";
    parts.forEach(function (p, i) {
      p.slot.style.width = W + "px";
      p.slot.style.height = g.height + "px";
      p.slot.style.zIndex = (10 + i);
      var ringSize = g.ring * 2;
      p.ring.style.width = ringSize + "px";
      p.ring.style.height = ringSize + "px";
      p.ring.style.left = (W / 2 - ringSize / 2) + "px";
      p.ring.style.top = (g.railY - g.ring) + "px";
      p.ring.style.borderWidth = Math.max(1.6, 2.2 * u) + "px";
      p.swing.style.transformOrigin = (W / 2) + "px " + g.pivotY + "px";

      p.shadowStrap.style.left = (W / 2 - g.strapW / 2 + 3 * u) + "px";
      p.shadowStrap.style.top = (g.pivotY + 3) + "px";
      p.shadowStrap.style.width = g.strapW + "px";
      p.shadowStrap.style.height = g.straps[i] + "px";
      p.strap.style.left = (W / 2 - g.strapW / 2) + "px";
      p.strap.style.top = (g.pivotY - 2) + "px";
      p.strap.style.width = g.strapW + "px";
      p.strap.style.height = (g.straps[i] + 2) + "px";
      p.crimp.style.left = (W / 2 - g.strapW / 2 - 1.5) + "px";
      p.crimp.style.top = (g.pivotY + g.straps[i] - g.crimp * 0.4) + "px";
      p.crimp.style.width = (g.strapW + 3) + "px";
      p.crimp.style.height = g.crimp + "px";
      p.reel.style.left = (W / 2 - g.reel / 2) + "px";
      p.reel.style.top = g.reelTops[i] + "px";
      p.reel.style.width = g.reel + "px";
      p.reel.style.height = g.reel + "px";
      p.cord.style.left = (W / 2 - 0.75) + "px";
      p.cord.style.top = (g.reelTops[i] + g.reel * 0.82) + "px";
      p.cord.style.height = g.cordRest + "px";

      var cardOffset = g.cardTops[i] - g.clipTops[i];
      p.hang.style.top = g.clipTops[i] + "px";
      p.hang.style.width = W + "px";
      p.hang.style.height = (cardOffset + g.H) + "px";
      p.hang.style.transformOrigin = (W / 2) + "px 0px";
      p.shadowWrap.style.top = cardOffset + "px";
      p.shadowWrap.style.width = W + "px";
      p.shadowWrap.style.height = g.H + "px";
      p.shadowWrap.style.filter = "blur(" + Math.max(4, 8 * u) + "px)";
      p.badge.style.top = cardOffset + "px";
      p.badge.style.width = W + "px";
      p.badge.style.height = g.H + "px";
      p.badge.style.fontSize = base + "px";
      p.clip.style.left = (W / 2 - g.clipW / 2) + "px";
      p.clip.style.top = "0px";
      p.clip.style.width = g.clipW + "px";
      p.clip.style.height = (g.clipH + 10 * u) + "px";
      p.clip.querySelector(".lb-clip-top").style.height = g.clipH + "px";
      var ch = p.clip.querySelector(".lb-clip-hole");
      ch.style.top = (g.clipH * 0.14) + "px";
      ch.style.width = ch.style.height = (g.clipH * 0.34) + "px";
      var plastic = p.clip.querySelector(".lb-clip-top");
      plastic.style.background = "linear-gradient(180deg, #e8eaf0, #9aa0ae 55%, #6d7280)";
      /* connector from clip into the card slot */
      p.links.style.top = cardOffset + "px";
      p.links.style.width = W + "px";
      p.links.style.height = g.H + "px";
      p.links.style.fontSize = base + "px";
    });
  }

  function retarget(teleport) {
    var lay = layoutTargets(stageW, geo.W, activeIdx);
    cyclic = lay.total > 0;
    for (var i = 0; i < n; i++) {
      var tx = lay.xs[i];
      if (teleport && cyclic && Math.abs(tx - S.tx[i]) > lay.total / 2) {
        S.x[i] = tx; S.vx[i] = 0; S.px[i] = 0;
      }
      S.tx[i] = tx + (P.mode === "swipe" ? P.swipe : 0);
    }
  }

  function applyTargets() {
    for (var i = 0; i < n; i++) {
      var front = flippedIdx === i || activeIdx === i;
      S.tr[i] = flippedIdx === i ? 180 : activeIdx === i ? 0 : REST_Y[i % REST_Y.length];
      S.tz[i] = front ? 0 : REST_Z[i % REST_Z.length];
      S.tl[i] = front ? 1 : 0;
      S.tp[i] = flippedIdx === i ? 1 : 0;
    }
  }

  function snapAll() {
    var now = performance.now();
    for (var i = 0; i < n; i++) {
      if (now > S.free) { S.x[i] = S.tx[i]; S.vx[i] = 0; S.px[i] = 0; }
      S.sw[i] = 0; S.vsw[i] = 0; S.beta[i] = 0;
      if (i !== S.pull) { S.st[i] = 0; S.vst[i] = 0; }
      S.ry[i] = S.tr[i]; S.vry[i] = 0;
      S.rz[i] = S.tz[i]; S.vrz[i] = 0;
      S.lift[i] = S.tl[i]; S.vlift[i] = 0;
      S.pop[i] = S.tp[i]; S.vpop[i] = 0;
      paint(i);
    }
  }

  function springArr(arr, vel, target, i, k, zeta, h) {
    var v = vel[i] || 0, x = arr[i] || 0;
    var next = v + (-k * (x - target) - 2 * zeta * Math.sqrt(k) * v) * h;
    vel[i] = next;
    arr[i] = x + next * h;
  }

  function paint(i) {
    var p = parts[i], g = geo;
    if (!p || !g) return;
    p.slot.style.transform = "translate3d(" + (S.x[i] - g.W / 2).toFixed(2) + "px,0,0)";
    var sw = S.sw[i] || 0;
    p.swing.style.transform = "rotate(" + sw.toFixed(3) + "deg)";
    var st = S.st[i] || 0;
    p.cord.style.transform = "scaleY(" + Math.max(0.12, (g.cordRest + st) / g.cordRest).toFixed(4) + ")";
    var lift = S.lift[i] || 0, pop = S.pop[i] || 0;
    p.hang.style.transform =
      "translate3d(0," + (st - 4 * lift).toFixed(2) + "px,0)" +
      " rotate(" + ((((S.beta[i] || 0) - sw) * 0.55 + (S.rz[i] || 0))).toFixed(3) + "deg)" +
      " scale(" + (1 + 0.08 * pop).toFixed(4) + ")";
    var ry = S.ry[i] || 0;
    var facing = Math.abs(Math.cos(ry * Math.PI / 180));
    p.flip.style.transform = "perspective(" + PERSPECTIVE + "px) rotateY(" + ry.toFixed(2) + "deg)";
    p.flip.style.setProperty("--shade", ((1 - facing) * 0.45).toFixed(3));
    p.slot.classList.toggle("links-on", Math.abs(ry - 180) < 24);
    p.shadow.style.transform =
      "translate3d(" + (g.W * 0.045 + lift * 3 * g.u).toFixed(2) + "px," + (g.H * 0.03 + lift * 7 * g.u).toFixed(2) + "px,0)" +
      " scale(" + (Math.max(0.12, facing) * (1 + 0.03 * lift + 0.05 * pop)).toFixed(3) + "," + (1 + 0.03 * lift + 0.05 * pop).toFixed(3) + ")";
  }

  function step(now) {
    var dt = S.last ? Math.min(0.1, (now - S.last) / 1000) : 1 / 60;
    S.last = now;
    var sub = Math.max(3, Math.ceil(dt / 0.006));
    var h = dt / sub;
    var busy = false;
    for (var k = 0; k < sub; k++) {
      for (var i = 0; i < n; i++) {
        if (i !== S.drag) {
          var restoring = now > S.free;
          var ax = restoring
            ? -130 * (S.x[i] - S.tx[i]) - 2 * Math.sqrt(130) * 0.86 * (S.vx[i] || 0)
            : -3.2 * (S.vx[i] || 0);
          S.vx[i] = (S.vx[i] || 0) + ax * h;
          S.x[i] += S.vx[i] * h;
        }
      }
      for (var m = 0; m < n; m++) {
        var dv = (S.vx[m] || 0) - (S.px[m] || 0);
        S.px[m] = S.vx[m] || 0;
        if (m !== S.pull) {
          var vsw = clamp((S.vsw[m] || 0) + geo.couple[m] * clamp(dv, -900, 900), -90, 90);
          var next = vsw + (-geo.swingK[m] * (S.sw[m] || 0) - SWING_DAMP * vsw) * h;
          S.vsw[m] = next;
          S.sw[m] = clamp((S.sw[m] || 0) + next * h, -18, 18);
        }
        S.beta[m] += ((S.sw[m] || 0) - (S.beta[m] || 0)) * Math.min(1, h / LAG);
        springArr(S.ry, S.vry, S.tr[m], m, 170, 0.62, h);
        springArr(S.rz, S.vrz, S.tz[m], m, 120, 0.8, h);
        springArr(S.lift, S.vlift, S.tl[m], m, 200, 0.75, h);
        springArr(S.pop, S.vpop, S.tp[m], m, 160, 0.55, h);
        if (m !== S.pull) {
          springArr(S.st, S.vst, 0, m, REEL_K, REEL_ZETA, h);
          S.st[m] = Math.max(-geo.cordRest * 0.85, S.st[m]);
        }
      }
    }
    for (var j = 0; j < n; j++) {
      paint(j);
      if (
        Math.abs(S.vx[j] || 0) > 0.4 || (now > S.free && Math.abs(S.x[j] - S.tx[j]) > 0.25) ||
        Math.abs((S.ry[j] || 0) - S.tr[j]) > 0.05 || Math.abs(S.vry[j] || 0) > 0.05 ||
        Math.abs((S.rz[j] || 0) - S.tz[j]) > 0.02 || Math.abs(S.vrz[j] || 0) > 0.05 ||
        Math.abs((S.lift[j] || 0) - S.tl[j]) > 0.002 || Math.abs(S.vlift[j] || 0) > 0.01 ||
        Math.abs((S.pop[j] || 0) - S.tp[j]) > 0.002 || Math.abs(S.vpop[j] || 0) > 0.01 ||
        Math.abs(S.sw[j] || 0) > 0.02 || Math.abs(S.vsw[j] || 0) > 0.05 || Math.abs((S.beta[j] || 0) - (S.sw[j] || 0)) > 0.01 ||
        Math.abs(S.st[j] || 0) > 0.05 || Math.abs(S.vst[j] || 0) > 0.1
      ) busy = true;
    }
    if (S.drag >= 0 || S.pull >= 0 || now < S.free) busy = true;
    if (busy) { S.raf = requestAnimationFrame(step); }
    else { S.raf = 0; S.last = 0; snapAll(); }
  }

  function kick() {
    if (reduced) { cancelAnimationFrame(S.raf); S.raf = 0; snapAll(); return; }
    if (!S.raf) { S.last = 0; S.raf = requestAnimationFrame(step); }
  }
  function impulse(i, amount) {
    if (reduced || i < 0 || i >= n) return;
    S.vsw[i] = (S.vsw[i] || 0) + amount;
    kick();
  }
  function tug(i, amount) {
    if (reduced || i < 0 || i >= n) return;
    S.vst[i] = (S.vst[i] || 0) + amount;
    kick();
  }

  /* ---------------- state changes ---------------- */
  function updateCaption() {
    var i = activeIdx;
    var m = MEMBERS[i];
    cap1.textContent = m.name + " — " + MH.dateLabel(m);
    cap2.textContent = flippedIdx === i ? HINT_BACK : HINT_FLIP;
  }
  function updateDots() {
    dots.forEach(function (d, i) {
      d.classList.toggle("is-active", i === activeIdx);
      if (i === activeIdx) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
    parts.forEach(function (p, i) {
      p.badge.tabIndex = i === (flippedIdx !== -1 ? flippedIdx : activeIdx) ? 0 : -1;
      p.badge.setAttribute("aria-pressed", flippedIdx === i ? "true" : "false");
      p.slot.style.zIndex = flippedIdx === i ? 40 : activeIdx === i ? 30 : 10 + (i % 20);
      p.slot.classList.toggle("is-flipped", flippedIdx === i);
    });
  }
  function setActive(i) {
    i = ((i % n) + n) % n;
    if (i === activeIdx) { updateCaption(); return; }
    var prev = activeIdx;
    activeIdx = i;
    focusIdx = i;
    applyTargets();
    retarget(true);
    updateDots();
    updateCaption();
    impulse(((i - 1) % n + n) % n, 8);
    impulse((i + 1) % n, -8);
    impulse(((prev - 1) % n + n) % n, -6);
    impulse((prev + 1) % n, 6);
    kick();
  }
  function setFlipped(i) {
    if (i === flippedIdx) return;
    var old = flippedIdx;
    flippedIdx = i;
    applyTargets();
    updateDots();
    updateCaption();
    if (i !== -1) { impulse(i, i % 2 ? 9 : -9); tug(i, 70); }
    if (old !== -1) tug(old, 40);
    kick();
  }
  function toggle(i) {
    stopAutoplay();
    if (flippedIdx === i) setFlipped(-1);
    else { setActive(i); setFlipped(i); }
  }
  function stopAutoplay() {
    interacted = true;
    playing = false;
    if (apTimer) { clearTimeout(apTimer); apTimer = null; }
  }

  /* autoplay: front the badges one by one, flipping each */
  function apFront(i) {
    if (!playing) return;
    setActive(i);
    apTimer = setTimeout(function () { apFlip(i); }, 700);
  }
  function apFlip(i) {
    if (!playing) return;
    setFlipped(i);
    apTimer = setTimeout(function () {
      setFlipped(-1);
      apFront((i + 1) % n);
    }, 2800);
  }
  var apStarted = false;
  if ("IntersectionObserver" in window) {
    var apIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !apStarted && playing) {
          apStarted = true;
          apTimer = setTimeout(function () { apFlip(activeIdx); }, 1100);
          apIO.disconnect();
        }
      });
    }, { threshold: 0.25 });
    apIO.observe(stage);
  }

  /* ---------------- pointer interactions ---------------- */
  function nearest(clientX, clientY) {
    var r = stage.getBoundingClientRect();
    var x = clientX - r.left, y = clientY - r.top;
    if (y < geo.railY - 12) return null;
    var best = null, dist = Infinity;
    for (var i = 0; i < n; i++) {
      if (y > geo.cardTops[i] + geo.H + Math.max(0, S.st[i] || 0) + 8) continue;
      var d = Math.abs(x - S.x[i]);
      if (d < geo.W / 2 + 6 && d < dist) { best = i; dist = d; }
    }
    return best;
  }

  stage.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    var hit = nearest(e.clientX, e.clientY);
    P.id = e.pointerId;
    P.index = hit == null ? -1 : hit;
    P.x = e.clientX; P.y = e.clientY;
    P.mode = ""; P.kind = e.pointerType;
    P.lastX = e.clientX; P.lastY = e.clientY; P.lastT = e.timeStamp;
    P.v = 0; P.swipe = 0;
  });

  stage.addEventListener("pointermove", function (e) {
    var now = e.timeStamp;
    if (P.id === e.pointerId) {
      var dx = e.clientX - P.x, dy = e.clientY - P.y;
      if (!P.mode && Math.hypot(dx, dy) > 8) {
        if (Math.abs(dy) > Math.abs(dx)) P.mode = dy > 0 && P.index >= 0 ? "pull" : "none";
        else P.mode = "swipe";
        if (P.mode !== "none") {
          stopAutoplay();
          try { stage.setPointerCapture(e.pointerId); } catch (err) {}
        }
        if (P.mode === "pull") S.pull = P.index;
      }
      var elapsed = Math.max(1, now - P.lastT);
      P.v = P.v * 0.6 + ((e.clientX - P.lastX) / elapsed) * 0.4;
      P.lastX = e.clientX; P.lastY = e.clientY; P.lastT = now;

      if (P.mode === "pull" && P.index >= 0) {
        var i = P.index;
        S.st[i] = soft(Math.max(0, dy), geo.maxStretch);
        S.vst[i] = 0;
        var angle = clamp(-Math.atan2(dx, geo.pendulum[i] + S.st[i]) * 180 / Math.PI, -16, 16);
        S.vsw[i] = ((angle - (S.sw[i] || 0)) / elapsed) * 1000 * 0.5;
        S.sw[i] = angle;
        if (reduced) paint(i); else kick();
      } else if (P.mode === "swipe") {
        P.swipe = dx;
        retarget(false);
        kick();
      }
      return;
    }
    if (e.pointerType !== "mouse" || P.id >= 0) return;
    var hit = nearest(e.clientX, e.clientY);
    var hoverV = (e.clientX - P.hoverX) / Math.max(1, now - P.hoverT);
    P.hoverX = e.clientX; P.hoverT = now;
    if (hit !== null && hit !== P.hoverHit) impulse(hit, clamp(-hoverV * 22, -24, 24));
    P.hoverHit = hit == null ? -1 : hit;
    if (hit !== null && hit !== activeIdx) { stopAutoplay(); setActive(hit); }
  });

  function finishPointer(e, cancelled) {
    if (P.id !== e.pointerId) return;
    var wasMode = P.mode, idx = P.index;
    P.id = -1;
    if (wasMode === "pull") {
      S.pull = -1;
      kick();
      return;
    }
    if (wasMode === "swipe") {
      var dx = e.clientX - P.x;
      var by = Math.abs(dx) > 40 || Math.abs(P.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
      P.swipe = 0;
      if (by !== 0) setActive(activeIdx + by);
      else retarget(true);
      kick();
      return;
    }
    if (cancelled || wasMode || idx < 0) return;
    stopAutoplay();
    suppressClickUntil = Date.now() + 350;
    if (activeIdx !== idx) setActive(idx);
    else toggle(idx);
  }
  stage.addEventListener("pointerup", function (e) { finishPointer(e, false); });
  stage.addEventListener("pointercancel", function (e) { finishPointer(e, true); });
  stage.addEventListener("pointerleave", function (e) {
    if (e.pointerType === "mouse") P.hoverHit = -1;
  });

  stage.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (flippedIdx !== -1) { e.preventDefault(); setFlipped(-1); }
      return;
    }
    var target = e.target;
    var badgeIdx = target && target.dataset ? target.dataset.badge : undefined;
    if (e.key === "ArrowDown") {
      if (badgeIdx === undefined) return;
      e.preventDefault();
      stopAutoplay();
      tug(Number(badgeIdx), 300);
      return;
    }
    if (["ArrowRight", "ArrowLeft", "Home", "End"].indexOf(e.key) === -1) return;
    e.preventDefault();
    stopAutoplay();
    var next = e.key === "Home" ? 0 : e.key === "End" ? n - 1
      : clamp(activeIdx + (e.key === "ArrowRight" ? 1 : -1), 0, n - 1);
    setActive(next);
    parts[next].badge.focus({ preventScroll: true });
  });

  /* ---------------- measure + init ---------------- */
  function measure() {
    var w = stage.clientWidth || stageW;
    if (Math.abs(w - stageW) < 0.5 && geo) return;
    stageW = w;
    var W = Math.round(clamp(w * 0.3, 96, 118) * 4) / 4;
    geo = geometry(W);
    layoutStatic();
    applyTargets();
    retarget(false);
    /* fresh snap so badges land exactly on their spots after a resize */
    for (var i = 0; i < n; i++) { S.x[i] = S.tx[i]; S.vx[i] = 0; S.px[i] = 0; }
    snapAll();
  }

  geo = geometry(118);
  layoutStatic();
  applyTargets();
  retarget(false);
  for (var qi = 0; qi < n; qi++) {
    S.x[qi] = S.tx[qi]; S.vx[qi] = 0; S.px[qi] = 0;
    S.sw[qi] = 0; S.vsw[qi] = 0; S.beta[qi] = 0; S.st[qi] = 0; S.vst[qi] = 0;
    S.ry[qi] = S.tr[qi]; S.vry[qi] = 0; S.rz[qi] = S.tz[qi]; S.vrz[qi] = 0;
    S.lift[qi] = S.tl[qi]; S.vlift[qi] = 0; S.pop[qi] = S.tp[qi]; S.vpop[qi] = 0;
  }
  snapAll();
  updateDots();
  updateCaption();
  measure();

  /* gentle intro sway once measured */
  if (!reduced) {
    MEMBERS.forEach(function (m, i) {
      setTimeout(function () { impulse(i, (i % 2 ? -1 : 1) * (15 - (i % 4) * 2)); }, 60 + i * 70);
    });
  }

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () { measure(); });
    ro.observe(stage);
  } else {
    window.addEventListener("resize", measure);
  }
  window.addEventListener("load", function () { measure(); });

  window.MHLanyard = {
    setActive: setActive,
    toggle: toggle,
    active: function () { return activeIdx; },
    flipped: function () { return flippedIdx; },
    count: n,
    focusMember: function (id, flipIt) {
      var i = MEMBERS.findIndex(function (m) { return m.id === id; });
      if (i < 0) return;
      stopAutoplay();
      setActive(i);
      if (flipIt) setFlipped(i);
      var sec = document.getElementById("lanyardSection");
      if (sec) sec.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      setTimeout(function () { parts[i].badge.focus({ preventScroll: true }); }, reduced ? 50 : 650);
    }
  };
})();
