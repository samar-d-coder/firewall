/* Birthday Archive — codenames board, seasonal calendar, member modal. */
(function () {
  "use strict";
  var MEMBERS = window.MH_MEMBERS;
  var MONTHS = window.MH_MONTHS;
  var MH = window.MH;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";

  function pad(n) { return ("0" + n).slice(-2); }
  function membersInMonth(monthId) {
    return MEMBERS.filter(function (m) { return m.month === monthId; })
      .sort(function (a, b) {
        if (a.day == null && b.day == null) return 0;
        if (a.day == null) return 1;
        if (b.day == null) return -1;
        return a.day - b.day;
      });
  }
  function monthsWithMembers() {
    return MONTHS.filter(function (mo) { return membersInMonth(mo.id).length > 0; });
  }

  /* ---------------- SEASONAL CALENDAR ---------------- */
  var tabsEl = document.getElementById("monthTabs");
  var panelEl = document.getElementById("seasonPanel");
  var tilesEl = document.getElementById("seasonTiles");
  var emptyEl = document.getElementById("seasonEmpty");
  var seasonFx = null;
  var currentMonth = null;

  tabsEl.innerHTML = MONTHS.map(function (mo) {
    var n = membersInMonth(mo.id).length;
    return '<button type="button" role="tab" class="month-tab" data-month="' + mo.id + '" style="--accent:' + mo.accent + '" aria-selected="false">' +
      '<span class="mt-num">MONTH ' + mo.num + '</span>' +
      '<span class="mt-name">' + mo.name + '</span>' +
      '<span class="mt-count">' + (n ? n + (n === 1 ? " BIRTHDAY" : " BIRTHDAYS") : "EMPTY ARCHIVE") + "</span></button>";
  }).join("");

  function tileHTML(m, mo) {
    var dayLabel = m.day != null ? pad(m.day) : "––";
    var sub = m.day != null ? mo.name.toUpperCase() + " " + mo.num : "DATE NOT ON RECORD";
    return '<button type="button" class="date-tile' + (m.day == null ? " no-date" : "") + '" data-id="' + m.id + '">' +
      '<span class="dt-photo"><img src="' + m.profileImage + '" alt="Photo of ' + m.name + '" loading="lazy">' +
      '<span class="dt-daychip">' + dayLabel + "<small>" + mo.num + "</small></span></span>" +
      '<span class="dt-body">' +
      '<span class="dt-name">' + m.name + "</span>" +
      '<span class="dt-meta">' + MH.code(m) + " // " + sub + "</span>" +
      '<span class="dt-open">OPEN FILE →</span></span></button>';
  }

  var SEASON_BG = { january: "winter", february: "spring", march: "spring", april: "summer",
    may: "summer", june: "monsoon", july: "monsoon", august: "monsoon", september: "monsoon",
    october: "autumn", november: "autumn", december: "winter" };

  function selectMonth(monthId, animate) {
    var mo = MH.monthById(monthId);
    if (!mo || monthId === currentMonth && animate === false) return;
    currentMonth = monthId;

    tabsEl.querySelectorAll(".month-tab").forEach(function (t) {
      var active = t.dataset.month === monthId;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });

    panelEl.style.setProperty("--m-accent", mo.accent);
    panelEl.style.setProperty("--m-deep", mo.deep);
    panelEl.style.setProperty("--m-glow", mo.glow);
    panelEl.style.setProperty("--m-bg", 'url("/assets/backgrounds/season-' + (SEASON_BG[monthId] || "spring") + '.jpg")');
    document.getElementById("seasonGhost").textContent = mo.num;
    document.getElementById("seasonKicker").textContent = "SEASON " + mo.num + " — " + mo.season.toUpperCase();
    document.getElementById("seasonName").textContent = mo.name.toUpperCase();
    document.getElementById("seasonNote").textContent = mo.note;

    var list = membersInMonth(monthId);
    document.getElementById("seasonCount").textContent = list.length
      ? list.length + (list.length === 1 ? " BIRTHDAY ON RECORD" : " BIRTHDAYS ON RECORD")
      : "EMPTY ARCHIVE";

    tilesEl.innerHTML = list.map(function (m) { return tileHTML(m, mo); }).join("");
    emptyEl.hidden = list.length > 0;
    document.getElementById("seasonEmptyText").textContent =
      "No birthdays on record in " + mo.name + ". The drawer is empty — for now. When a date is added to the archive, it will appear here.";

    /* seasonal particles */
    if (seasonFx) seasonFx.stop();
    seasonFx = window.MHParticles.seasonal(
      document.getElementById("seasonCanvas"), mo.particle,
      { accent: mo.accent, glow: mo.glow }
    );
    seasonFx.start();

    if (hasGsap && !reduced && animate !== false) {
      var headBits = panelEl.querySelectorAll(".season-head > *, .season-ghost");
      if (headBits.length) {
        gsap.fromTo(headBits,
          { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power3.out", clearProps: "transform" });
      }
      var tileEls = tilesEl.querySelectorAll(".date-tile");
      if (tileEls.length) {
        gsap.fromTo(tileEls,
          { opacity: 0, y: 26, rotateX: 8 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.55, stagger: 0.07, ease: "power3.out", clearProps: "transform", delay: 0.1 });
      }
      if (!emptyEl.hidden) {
        gsap.fromTo(emptyEl, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", clearProps: "transform" });
      }
    }
    panelEl.scrollTop = 0;
  }

  tabsEl.addEventListener("click", function (e) {
    var tab = e.target.closest(".month-tab");
    if (tab) selectMonth(tab.dataset.month, true);
  });

  /* default month = month of the next upcoming birthday */
  function nextBirthdayMonth() {
    var now = new Date();
    var todayM = now.getMonth() + 1, todayD = now.getDate();
    var dated = MEMBERS.filter(function (m) { return m.day != null; }).map(function (m) {
      return { id: m.month, m: parseInt(mhMonthNum(m.month), 10), d: m.day };
    }).sort(function (a, b) { return a.m - b.m || a.d - b.d; });
    for (var i = 0; i < dated.length; i++) {
      if (dated[i].m > todayM || (dated[i].m === todayM && dated[i].d >= todayD)) return dated[i].id;
    }
    return dated[0].id;
  }
  function mhMonthNum(id) { return MH.monthById(id).num; }

  tilesEl.addEventListener("click", function (e) {
    var tile = e.target.closest(".date-tile");
    if (tile) openMember(tile.dataset.id);
  });

  /* ---------------- MEMBER MODAL ---------------- */
  var modal = document.getElementById("memberModal");
  var lastFocus = null;
  var openMemberId = null;

  function openMember(id) {
    var m = MH.memberById(id);
    if (!m) return;
    var mo = MH.monthById(m.month);
    openMemberId = id;
    lastFocus = document.activeElement;

    modal.querySelector(".member-card-panel").style.setProperty("--accent", mo.accent);
    var photo = document.getElementById("memberModalPhoto");
    photo.src = m.profileImage;
    photo.alt = "Photograph of " + m.name;
    document.getElementById("memberModalCode").textContent = MH.code(m) + " // " + m.month.toUpperCase();
    document.getElementById("memberModalEyebrow").textContent = "FILE " + MH.code(m) + " — DECLASSIFIED";
    document.getElementById("memberModalName").textContent = m.name;
    var dateEl = document.getElementById("memberModalDate");
    dateEl.textContent = m.day != null ? "BORN " + pad(m.day) + " " + mo.name.toUpperCase() : "DATE NOT ON RECORD";
    dateEl.classList.toggle("no-date", m.day == null);
    document.getElementById("memberModalSeason").textContent = mo.name + " — " + mo.season + " SEASON // MONTH " + mo.num;
    document.getElementById("memberModalDesc").textContent =
      m.description || "No notes filed in this record yet. The file is waiting for its first memory — add one in members-data.js when the time comes.";
    document.getElementById("memberModalPhotoPath").textContent = m.profileImage;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (hasGsap && !reduced) {
      gsap.fromTo(".modal-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.3 });
      gsap.fromTo(modal.querySelector(".modal-card"),
        { opacity: 0, y: 34, rotateX: 4 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" });
    }
    modal.querySelector(".modal-close").focus();
  }

  function closeMember() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  modal.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) closeMember();
  });
  document.getElementById("memberModalBoardBtn").addEventListener("click", function () {
    var id = openMemberId;
    closeMember();
    if (id && window.MHLanyard) window.MHLanyard.focusMember(id, true);
  });

  var navCountEl = document.getElementById("navCount");
  if (navCountEl) navCountEl.textContent = MEMBERS.length;

  /* ---------------- init ---------------- */
  selectMonth(nextBirthdayMonth(), false);

  window.MHArchive = {
    openMember: openMember,
    closeMember: closeMember,
    selectMonth: selectMonth,
    isMemberModalOpen: function () { return !modal.hidden; }
  };
})();
