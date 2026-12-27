/* Home kart clash — seven named karts face off across the landing:
   nunu + edgevelocity (flagged) on the left, honourpills, arthurus, jimmy,
   yash and rabbitholdscarrotright charging in from the right.
   Hand-drawn flat SVG karts (driver, finned engine, exhaust, spoked wheels,
   spoilers, per-kart decals). Loop: idle bob + exhaust puffs -> rev shake ->
   both sides lunge -> starburst + comic smoke explosion + screen shake ->
   rebound. Still under prefers-reduced-motion. */
(function () {
  "use strict";
  var scene = document.getElementById("kartScene");
  if (!scene) return;
  var landing = document.getElementById("viewHome");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var DECALS = {
    star: '<path d="M0,-9 L2.6,-3.2 8.8,-2.8 4,1.6 5.6,7.6 0,4.4 -5.6,7.6 -4,1.6 -8.8,-2.8 -2.6,-3.2 Z" fill="#FFFFFF"/>',
    bolt: '<path d="M3,-10 L-5,2 L0,2 L-3,10 L6,-3 L1,-3 Z" fill="#FFFFFF"/>',
    capsule: '<g transform="rotate(-35)"><rect x="-9" y="-5" width="18" height="10" rx="5" fill="#FFFFFF"/><path d="M0,-5 L4,-5 A5,5 0 0 1 4,5 L0,5 Z" fill="#FF5D73"/></g>',
    sword: '<g><rect x="-1.6" y="-11" width="3.2" height="13" rx="1.4" fill="#E8EEF5"/><path d="M-1.6,-11 L0,-14.5 L1.6,-11 Z" fill="#E8EEF5"/><rect x="-5.5" y="2" width="11" height="3" rx="1.5" fill="#F2C14E"/><rect x="-1.4" y="5" width="2.8" height="5" rx="1.2" fill="#7A4A21"/><circle cx="0" cy="11.5" r="2" fill="#F2C14E"/></g>',
    chequer: '<g><rect x="-7.5" y="-5" width="5" height="5" fill="#22252C"/><rect x="-2.5" y="-5" width="5" height="5" fill="#FFFFFF"/><rect x="2.5" y="-5" width="5" height="5" fill="#22252C"/><rect x="-7.5" y="0" width="5" height="5" fill="#FFFFFF"/><rect x="-2.5" y="0" width="5" height="5" fill="#22252C"/><rect x="2.5" y="0" width="5" height="5" fill="#FFFFFF"/></g>',
    leaf: '<path d="M-7,7 C-7,-3 0,-8 8,-8 C8,2 2,8 -7,7 Z" fill="#EAF7DC"/><path d="M-5.5,5.5 C-2,1.5 1.5,-2 5.5,-5.5" stroke="#4C7A35" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
    carrot: '<g transform="rotate(24)"><path d="M0,11 C-5,3 -4,-5 0,-7 C4,-5 5,3 0,11 Z" fill="#FF8A2A"/><path d="M-1.5,-6 C-4,-10 -6,-11 -8,-12 M0,-7 L0,-13 M1.5,-6 C4,-10 6,-11 8,-12" stroke="#3FAE5A" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>'
  };

  var KARTS = [
    { name: "nunu",                   side: "left",  color: "#E23B3B", dark: "#B02323", flag: "#E23B3B", flagEdge: "#8F1D1D", flagDur: "1.9s", decal: "star",    num: 7,  pos: { left: "3%",  bottom: "13%" },    width: "clamp(84px, 17vw, 208px)",  lunge: "15vw", bob: "3.4s",  z: 3 },
    { name: "edgevelocity",           side: "left",  color: "#FF8A2A", dark: "#CF630F", flag: "#2B84E8", flagEdge: "#14509E", flagDur: "2.3s", decal: "bolt",    num: 24, pos: { left: "9.5%", bottom: "22%" },   width: "clamp(76px, 15vw, 184px)",  lunge: "12vw", bob: "2.7s",  z: 2 },
    { name: "honourpills",            side: "right", color: "#7A5FB0", dark: "#5B448C", flag: null,        decal: "capsule", num: 11, pos: { right: "33%", bottom: "20.5%" }, width: "clamp(68px, 13vw, 168px)",  lunge: "-15vw", bob: "4.1s", z: 2 },
    { name: "arthurus",               side: "right", color: "#35A06F", dark: "#22744E", flag: null,        decal: "sword",   num: 9,  pos: { right: "24%", bottom: "14.5%" },  width: "clamp(72px, 14vw, 180px)",  lunge: "-12vw", bob: "3.2s", z: 3 },
    { name: "jimmy",                  side: "right", color: "#E05A26", dark: "#B03F14", flag: null,        decal: "chequer", num: 23, pos: { right: "16%", bottom: "21.5%" }, width: "clamp(68px, 12.5vw, 162px)", lunge: "-13vw", bob: "4.5s", z: 2 },
    { name: "yash",                   side: "right", color: "#6AA84F", dark: "#4C7A35", flag: null,        decal: "leaf",    num: 15, pos: { right: "8%",  bottom: "13%" },    width: "clamp(78px, 15vw, 192px)",  lunge: "-11vw", bob: "2.9s", z: 4 },
    { name: "rabbitholdscarrotright", side: "right", color: "#FF7AA8", dark: "#D94F85", flag: null,        decal: "carrot",  num: 99, pos: { right: "12.5%", bottom: "26%" }, width: "clamp(68px, 12.5vw, 160px)", lunge: "-10vw", bob: "3.8s", z: 1 }
  ];

  /* flag in the scroll-kart style (the footer kart on the WE page):
     brown pole, gold ball finial, bordered cloth, name in white Baloo */
  function flagGroup(k) {
    if (!k.flag) return "";
    var len = Math.round(Math.min(46, Math.max(24, k.name.length * 6.4)));
    return '<g class="flag-wave" style="animation-duration:' + (k.flagDur || "1.9s") + '">' +
      '<rect x="9" y="10" width="4.5" height="55" rx="2" fill="#8A5A30"/>' +
      '<rect x="9" y="10" width="2" height="55" rx="1" fill="#A8703C"/>' +
      '<path d="M13.5,12 C32,5 48,15 67,8 L67,28 C48,35 32,25 13.5,32 Z" fill="' + k.flag + '" stroke="' + k.flagEdge + '" stroke-width="2"/>' +
      '<text x="18" y="23.5" font-size="11" font-weight="800" fill="#FFFFFF" font-family="Baloo 2, sans-serif" textLength="' + len + '" lengthAdjust="spacingAndGlyphs">' + k.name + '</text>' +
      '<circle cx="11.2" cy="9" r="4" fill="#FFD23E" stroke="#B96A00" stroke-width="1.8"/></g>';
  }

  /* one detailed flat kart, facing right (the right-hand crew is flipped in CSS) */
  function kartSVG(k) {
    var C = k.color, D = k.dark;
    return '<svg viewBox="0 0 230 140" aria-hidden="true" focusable="false">' +
      flagGroup(k) +
      /* rear spoiler on struts */
      '<rect x="30" y="38" width="6" height="27" rx="2" fill="#26282E"/>' +
      '<rect x="53" y="35" width="6" height="30" rx="2" fill="#26282E"/>' +
      '<path d="M14,28 L66,21 L68,32 L16,39 Z" fill="' + D + '"/>' +
      '<path d="M19,30 L62,24" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      /* exhaust pipe + muffler (tip marked for smoke spawns) */
      '<path d="M54,68 C42,60 32,52 25,45" fill="none" stroke="#9AA5B1" stroke-width="6" stroke-linecap="round"/>' +
      '<g transform="rotate(-32 24 42)"><rect x="10" y="36" width="30" height="12" rx="6" fill="#C3CCD6" stroke="#8A939E" stroke-width="2"/><ellipse cx="14.5" cy="42" rx="3" ry="5" fill="#59616B"/></g>' +
      '<circle class="exhaust-tip" cx="15" cy="40" r="4" fill="#000000" fill-opacity="0"/>' +
      /* engine block with cooling fins + airbox */
      '<rect x="38" y="62" width="31" height="27" rx="5" fill="#3A4048"/>' +
      '<rect x="44" y="53" width="19" height="11" rx="3" fill="#4A515B"/>' +
      '<path d="M42,70 L65,70 M42,77 L65,77 M42,84 L65,84" stroke="#262B32" stroke-width="2.5"/>' +
      /* body: pod + nose cone, cel-shaded */
      '<path d="M28,100 C28,88 40,82 58,80 L96,76 C122,73 136,78 152,83 C178,90 200,96 208,103 C213,109 206,115 195,115 L98,115 C62,115 28,111 28,100 Z" fill="' + C + '"/>' +
      '<path d="M98,115 L195,115 C206,115 213,109 208,103 C182,112 122,113 98,109 Z" fill="' + D + '" fill-opacity=".55"/>' +
      '<path d="M152,85 C178,91 198,97 205,103" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="197" cy="97" rx="5" ry="4" fill="#FFE9A8" stroke="#C9932B" stroke-width="1.6"/>' +
      /* floor pan */
      '<path d="M26,112 L204,112 L198,123 L34,123 Z" fill="#26282E"/>' +
      /* racing seat */
      '<path d="M63,80 C58,58 64,38 77,31 L97,36 C89,50 87,64 89,81 Z" fill="#2B2F36"/>' +
      '<path d="M70,72 C67,56 71,43 79,38 L90,41 C84,52 83,63 84,74 Z" fill="#3B424D"/>' +
      '<rect x="88" y="76" width="24" height="10" rx="4" fill="#343941"/>' +
      /* driver: shoulders, arm to the wheel, striped helmet + visor */
      '<path d="M90,74 C92,60 100,51 111,48 L126,54 C131,64 129,72 125,79 L108,82 Z" fill="#23262D"/>' +
      '<path d="M103,51 L119,58" stroke="' + C + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M122,58 C132,62 140,66 147,70" stroke="#23262D" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<circle cx="112" cy="37" r="15" fill="#F2F5F9"/>' +
      '<path d="M100,30 C105,21 119,21 124,30 L121,35 C116,29 108,29 103,35 Z" fill="' + C + '"/>' +
      '<rect x="100" y="36" width="25" height="7" rx="3.5" fill="#1D2733"/>' +
      /* steering column + wheel */
      '<path d="M126,82 L148,68" stroke="#1D2733" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="150" cy="66" rx="11" ry="6.5" transform="rotate(-24 150 66)" fill="none" stroke="#1D2733" stroke-width="4"/>' +
      /* number roundel + decal */
      '<circle cx="118" cy="96" r="12" fill="#FFFFFF" stroke="' + D + '" stroke-width="2"/>' +
      '<text x="118" y="101" text-anchor="middle" font-size="13" font-weight="800" fill="#22303F" font-family="Baloo 2, sans-serif">' + k.num + '</text>' +
      '<g transform="translate(158,95)">' + (DECALS[k.decal] || "") + '</g>' +
      /* spoked wheels (spin on the lunge) */
      '<g class="wheel"><circle cx="54" cy="108" r="23" fill="#23242A"/><circle cx="54" cy="108" r="13" fill="#D7DEE8"/><path d="M54,108 L54,97 M54,108 L44.5,113.5 M54,108 L63.5,113.5 M54,108 L47,100 M54,108 L61,100" stroke="#9AA5B1" stroke-width="3.4" stroke-linecap="round" fill="none"/><circle cx="54" cy="108" r="5" fill="#7D8794"/></g>' +
      '<g class="wheel"><circle cx="182" cy="112" r="18" fill="#23242A"/><circle cx="182" cy="112" r="10" fill="#D7DEE8"/><path d="M182,112 L182,103.5 M182,112 L174.5,116.5 M182,112 L189.5,116.5" stroke="#9AA5B1" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="182" cy="112" r="4" fill="#7D8794"/></g>' +
      /* front fender arc + bumpers */
      '<path d="M161,106 A21,21 0 0 1 203,106" fill="none" stroke="' + C + '" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="6" y="100" width="30" height="9" rx="4.5" fill="#26282E"/>' +
      '<rect x="198" y="106" width="24" height="8" rx="4" transform="rotate(7 210 110)" fill="#26282E"/>' +
      '</svg>';
  }

  function build() {
    KARTS.forEach(function (k, idx) {
      var el = document.createElement("div");
      el.className = "home-kart";
      el.style.zIndex = String(k.z);
      if (k.pos.left) el.style.left = k.pos.left; else el.style.right = k.pos.right;
      el.style.bottom = k.pos.bottom;
      el.style.width = k.width;
      el.style.setProperty("--lunge", k.lunge);
      el.innerHTML =
        '<div class="kart-lunge" style="transition-delay:' + (idx * 0.06).toFixed(2) + 's"><div class="kart-bob" style="animation-delay:' + (idx * -0.43).toFixed(2) + 's;animation-duration:' + k.bob + '">' +
        '<div class="kart-plate">' + k.name + '</div>' +
        '<div class="kart-sprite' + (k.side === "right" ? " flip" : "") + '">' + kartSVG(k) + '</div>' +
        '</div></div>';
      scene.appendChild(el);
      k.el = el;
      k.tipEl = el.querySelector(".exhaust-tip");
      k.spriteEl = el.querySelector(".kart-sprite");
    });
  }

  /* ---------- smoke, words, bursts ---------- */
  var WORDS = ["BAM!", "SMASH!", "CLASH!", "WHAM!", "CRASH!", "THWACK!"];
  function toScene(clientX, clientY) {
    var r = scene.getBoundingClientRect();
    return { x: clientX - r.left, y: clientY - r.top };
  }
  function spawnPuff(x, y, size, drift) {
    var puff = document.createElement("div");
    puff.className = "smoke-puff";
    puff.style.left = x + "px";
    puff.style.top = y + "px";
    puff.style.width = size + "px";
    puff.style.height = size + "px";
    puff.style.setProperty("--drift", (drift || 0) + "px");
    scene.appendChild(puff);
    setTimeout(function () { puff.remove(); }, 1250);
  }
  function exhaustPuff(k) {
    if (!k.tipEl) return;
    var r = k.tipEl.getBoundingClientRect();
    var p = toScene(r.left + r.width / 2, r.top + r.height / 2);
    var drift = (Math.random() * 24 - 12) + (k.side === "left" ? -16 : 16);
    spawnPuff(p.x, p.y, 13 + Math.random() * 12, drift);
  }
  function spawnWord(x, y) {
    var w = document.createElement("div");
    w.className = "smoke-word";
    w.textContent = WORDS[(Math.random() * WORDS.length) | 0];
    w.style.left = x + "px";
    w.style.top = y + "px";
    w.style.setProperty("--rot", ((Math.random() * 16 - 8) | 0) + "deg");
    scene.appendChild(w);
    setTimeout(function () { w.remove(); }, 1000);
  }
  function spawnBurst(x, y) {
    var b = document.createElement("div");
    b.className = "burst-star";
    b.innerHTML = '<span class="burst-outer"></span><span class="burst-inner"></span>';
    b.style.left = x + "px";
    b.style.top = y + "px";
    scene.appendChild(b);
    setTimeout(function () { b.remove(); }, 650);
  }
  function clash() {
    var a = KARTS[0], b = KARTS[2]; /* nunu's nose meets honourpills' nose */
    var ra = a.spriteEl.getBoundingClientRect();
    var rb = b.spriteEl.getBoundingClientRect();
    var p = toScene((ra.right + rb.left) / 2, (ra.top + ra.height * 0.55 + rb.top + rb.height * 0.55) / 2);
    spawnBurst(p.x, p.y);
    spawnWord(p.x, p.y - 52);
    for (var i = 0; i < 9; i++) {
      spawnPuff(p.x + (Math.random() * 130 - 65), p.y + (Math.random() * 60 - 30), 20 + Math.random() * 26, Math.random() * 70 - 35);
    }
    KARTS.forEach(exhaustPuff);
    if (landing) {
      landing.classList.remove("clash-shake");
      void landing.offsetWidth; /* restart the shake */
      landing.classList.add("clash-shake");
      setTimeout(function () { landing.classList.remove("clash-shake"); }, 380);
    }
  }

  /* ---------- the loop: idle -> rev -> lunge -> CLASH -> rebound ---------- */
  function later(fn, ms) { setTimeout(fn, ms); }
  function cycle() {
    if (landing && landing.hidden) { later(cycle, 900); return; }
    scene.classList.add("is-revving");
    KARTS.forEach(function (k) { if (Math.random() < 0.8) exhaustPuff(k); });
    later(function () {
      scene.classList.remove("is-revving");
      scene.classList.add("is-lunging");
      later(function () {
        clash();
        later(function () {
          scene.classList.remove("is-lunging");
          later(cycle, 4200 + Math.random() * 1800);
        }, 760);
      }, 640);
    }, 980);
  }
  function idlePuffs() {
    if (landing && !landing.hidden) {
      exhaustPuff(KARTS[(Math.random() * KARTS.length) | 0]);
    }
    later(idlePuffs, 1500 + Math.random() * 2200);
  }

  build();
  if (!reduced) {
    later(cycle, 2000);      /* let the particle intro have its moment first */
    later(idlePuffs, 1300);
  }

  window.MHHomeKarts = {
    clashNow: function () { if (!reduced) clash(); },
    smashNow: function () {
      if (reduced) return;
      scene.classList.add("is-lunging");
      setTimeout(function () {
        clash();
        setTimeout(function () { scene.classList.remove("is-lunging"); }, 640);
      }, 620);
    },
    count: KARTS.length,
    names: KARTS.map(function (k) { return k.name; })
  };
})();
