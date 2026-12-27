/* SK Moments — a race track map with every driver's kart on it.
   Click a kart (or a name in the list) to load that driver in the panel;
   FULL FILE opens the big driver card with the memory gallery. */
(function () {
  "use strict";
  var MEMBERS = window.MH_MEMBERS;
  var MH = window.MH;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";

  function pad(n) { return ("0" + n).slice(-2); }
  function driverNumber(m) { return MEMBERS.indexOf(m) + 1; }
  function dateLine(m) {
    var mo = MH.monthById(m.month);
    return m.day != null ? "BIRTHDAY — " + pad(m.day) + " " + mo.name.toUpperCase() : "BIRTHDAY — NOT ON RECORD";
  }

  /* marquee in the hero */
  var marqueeItems = MEMBERS.map(function (m) { return "<span><b>★</b> " + m.name.toUpperCase() + "</span>"; }).join("");
  var marqueeEl = document.getElementById("skMarquee");
  if (marqueeEl) marqueeEl.innerHTML = marqueeItems + marqueeItems;

  /* ---------------- track map ---------------- */
  var mapEl = document.getElementById("trkMap");
  var chipsEl = document.getElementById("trkChips");
  var panel = document.getElementById("trkPanel");
  var currentId = null;

  function pointOnTrack(t) {
    var path = mapEl ? mapEl.querySelector(".trk-svg path") : null;
    try {
    if (path && path.getTotalLength) {
      var totalLen = path.getTotalLength();
      var len = (((t % 1) + 1) % 1) * totalLen;
      var p = path.getPointAtLength(len);
      var p2 = path.getPointAtLength((len + 3) % totalLen);
      return { x: p.x, y: p.y, ang: Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI };
    }
    } catch (e) { /* fall through to the ellipse */ }
    /* fallback ellipse (also used where SVG geometry is unavailable) */
    var a = t * Math.PI * 2;
    var x = 500 + Math.cos(a) * 330, y = 330 + Math.sin(a) * 195;
    var dx = -Math.sin(a) * 330, dy = Math.cos(a) * 195;
    return { x: x, y: y, ang: Math.atan2(dy, dx) * 180 / Math.PI };
  }

  var kartBtns = {};
  var chips = {};

  MEMBERS.forEach(function (m, i) {
    var pt = pointOnTrack((i + 0.5) / MEMBERS.length);
    var mirrored = pt.ang > 90 || pt.ang < -90;
    var eff = mirrored ? pt.ang + 180 : pt.ang;
    var mir = mirrored ? -1 : 1;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "trk-kart";
    btn.dataset.id = m.id;
    btn.style.setProperty("--tx", (pt.x / 1000 * 100) + "%");
    btn.style.setProperty("--ty", (pt.y / 620 * 100) + "%");
    btn.style.setProperty("--rot", eff.toFixed(1) + "deg");
    btn.style.setProperty("--mir", String(mir));
    btn.style.setProperty("--tc", m.kartColor);
    btn.setAttribute("aria-label", "Select driver " + m.name + " on the track");

    var ring = document.createElement("span");
    ring.className = "trk-ring";
    ring.setAttribute("aria-hidden", "true");
    var imgWrap = document.createElement("span");
    imgWrap.className = "trk-kart-img";
    imgWrap.style.animationDelay = (i * 0.13) + "s";
    var img = document.createElement("img");
    img.src = m.kartImage;
    img.alt = "";
    img.draggable = false;
    img.loading = "lazy";
    imgWrap.appendChild(img);
    var tag = document.createElement("span");
    tag.className = "trk-tag";
    tag.textContent = m.name.toUpperCase();
    tag.style.transform = "translateX(-50%) rotate(" + (-eff).toFixed(1) + "deg) scaleX(" + mir + ") translateZ(18px)";
    btn.appendChild(ring);
    btn.appendChild(imgWrap);
    btn.appendChild(tag);
    btn.addEventListener("click", function () { selectMember(m.id); });
    (document.getElementById("trkTilt") || mapEl).appendChild(btn);
    kartBtns[m.id] = btn;

    var chip = document.createElement("button");
    chip.type = "button";
    chip.className = "trk-chip";
    chip.style.setProperty("--kc", m.kartColor);
    chip.dataset.id = m.id;
    var dot = document.createElement("i");
    chip.appendChild(dot);
    chip.appendChild(document.createTextNode(m.name));
    chip.addEventListener("click", function () { selectMember(m.id); });
    chipsEl.appendChild(chip);
    chips[m.id] = chip;
  });

  function selectMember(id, silent) {
    var m = MH.memberById(id);
    if (!m) return;
    var mo = MH.monthById(m.month);
    currentId = id;
    panel.style.setProperty("--kc", m.kartColor);

    var photo = document.getElementById("trkPhoto");
    photo.src = m.profileImage;
    photo.alt = "Photograph of " + m.name;
    document.getElementById("trkNum").textContent = driverNumber(m);
    document.getElementById("trkEyebrow").textContent = "DRIVER " + MH.code(m) + " // " + mo.season.toUpperCase();
    document.getElementById("trkName").textContent = m.name;
    var dateEl = document.getElementById("trkDate");
    dateEl.textContent = dateLine(m);
    dateEl.classList.toggle("no-date", m.day == null);
    var kartImg = document.getElementById("trkKartImg");
    kartImg.src = m.kartImage;
    kartImg.alt = m.name + "'s kart";
    document.getElementById("trkGalleryNote").textContent = m.gallery.length
      ? m.gallery.length + (m.gallery.length === 1 ? " MEMORY" : " MEMORIES") + " FILED — OPEN THE FULL FILE TO SEE THEM."
      : "NO MEMORIES FILED YET — DROP PHOTOS INTO assets/members/" + m.id + "/gallery/";

    Object.keys(kartBtns).forEach(function (k) {
      var on = k === id;
      kartBtns[k].classList.toggle("is-active", on);
      if (on) kartBtns[k].setAttribute("aria-current", "true");
      else kartBtns[k].removeAttribute("aria-current");
    });
    Object.keys(chips).forEach(function (k) {
      chips[k].classList.toggle("is-active", k === id);
    });
    var chip = chips[id];
    if (chip && chip.scrollIntoView) {
      try { chip.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "center", block: "nearest" }); } catch (e) {}
    }

    if (!silent && hasGsap && !reduced) {
      gsap.fromTo(panel.querySelectorAll(".trk-info > *, .trk-photo-wrap img"),
        { opacity: 0.25, x: 18 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity" });
    }
  }

  function stepDriver(dir) {
    var idx = MEMBERS.findIndex(function (m) { return m.id === currentId; });
    var next = MEMBERS[((idx + dir) % MEMBERS.length + MEMBERS.length) % MEMBERS.length];
    selectMember(next.id);
  }

  document.getElementById("trkPrev").addEventListener("click", function () { stepDriver(-1); });
  document.getElementById("trkNext").addEventListener("click", function () { stepDriver(1); });
  document.getElementById("trkOpenBtn").addEventListener("click", function () {
    if (currentId) openMember(currentId, false);
  });
  document.getElementById("trkBadgeBtn").addEventListener("click", function () {
    var id = currentId;
    if (!id || !window.MHRouter) return;
    window.MHRouter.show("archive");
    setTimeout(function () {
      if (window.MHLanyard) window.MHLanyard.focusMember(id, true);
    }, reduced ? 120 : 800);
  });

  /* ---------------- driver modal (full file + gallery) ---------------- */
  var modal = document.getElementById("skModal");
  var lastFocus = null;

  function fillGallery(m) {
    var gridEl = document.getElementById("skGalleryGrid");
    var hint = document.getElementById("skGalleryHint");
    document.getElementById("skGalleryCount").textContent = "// " + m.gallery.length + " FILED";
    if (m.gallery.length) {
      gridEl.innerHTML = m.gallery.map(function (src) {
        return '<span class="sk-gallery-item"><img src="' + src + '" alt="Memory of ' + m.name + '" loading="lazy"></span>';
      }).join("");
      hint.innerHTML = "Memories live in <code>assets/members/" + m.id + "/gallery/</code> — add a filename to the <code>gallery</code> list in <code>js/members-data.js</code> and it appears here automatically.";
    } else {
      var empty = "";
      for (var i = 0; i < 3; i++) empty += '<span class="sk-gallery-empty">MEMORY SLOT<br>EMPTY</span>';
      gridEl.innerHTML = empty;
      hint.innerHTML = "No memories filed yet. Drop photos into <code>assets/members/" + m.id + "/gallery/</code> and list them in <code>js/members-data.js</code> — they will appear here with no other changes.";
    }
  }

  function openMember(id, silent) {
    var m = MH.memberById(id);
    if (!m) return;
    currentId = id;
    selectMember(id, true);
    if (!silent) lastFocus = document.activeElement;
    var mo = MH.monthById(m.month);

    var panelEl = document.getElementById("skCardPanel");
    panelEl.style.setProperty("--kc", m.kartColor);

    var photo = document.getElementById("skModalPhoto");
    photo.src = m.profileImage;
    photo.alt = "Photograph of " + m.name;
    document.getElementById("skModalNumber").textContent = driverNumber(m);
    document.getElementById("skModalEyebrow").textContent = "DRIVER " + MH.code(m) + " // " + mo.season.toUpperCase();
    document.getElementById("skModalName").textContent = m.name;
    var dateEl = document.getElementById("skModalDate");
    dateEl.textContent = dateLine(m) + " // " + mo.name.toUpperCase();
    dateEl.classList.toggle("no-date", m.day == null);
    document.getElementById("skModalDesc").textContent =
      m.description || "No notes filed yet. This driver's story starts the moment the first memory lands in the gallery below.";
    var kart = document.getElementById("skModalKart");
    kart.src = m.kartImage;
    kart.alt = m.name + "'s kart";
    fillGallery(m);

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (hasGsap && !reduced && !silent) {
      gsap.fromTo(".modal-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.3 });
      gsap.fromTo(panelEl,
        { opacity: 0, y: 40, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.3)", clearProps: "transform" });
    }
    if (!silent) modal.querySelector(".modal-close").focus();
  }

  function closeMember() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function stepModalDriver(dir) {
    var idx = MEMBERS.findIndex(function (m) { return m.id === currentId; });
    var next = MEMBERS[(idx + dir + MEMBERS.length) % MEMBERS.length];
    openMember(next.id, true);
    if (hasGsap && !reduced) {
      gsap.fromTo("#skCardPanel .sk-modal-grid", { opacity: 0.2, x: dir * 24 },
        { opacity: 1, x: 0, duration: 0.35, ease: "power2.out", clearProps: "transform,opacity" });
    }
  }

  modal.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) closeMember();
  });
  document.getElementById("skModalPrev").addEventListener("click", function () { stepModalDriver(-1); });
  document.getElementById("skModalNext").addEventListener("click", function () { stepModalDriver(1); });

  /* init: start on the newest homie */
  var start = MEMBERS.find(function (m) { return m.id === "vaishnavi"; }) || MEMBERS[0];
  selectMember(start.id, true);

  window.MHSk = {
    openMember: openMember,
    closeMember: closeMember,
    selectMember: selectMember,
    selected: function () { return currentId; },
    isOpen: function () { return !modal.hidden; }
  };
})();
