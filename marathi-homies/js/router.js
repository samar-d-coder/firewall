/* Router — landing → one scroll page (rail → calendar),
   SK Moments lives on its own page, reached with a wipe transition. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";
  var hasST = hasGsap && typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  var landing = document.getElementById("viewHome");
  var page = document.getElementById("viewArchive");
  var skPage = document.getElementById("viewSk");
  var nav = document.getElementById("topnav");
  var progress = document.getElementById("scrollProgress");
  var wipe = document.getElementById("wipe");
  var wipeBlack = wipe.querySelector(".wipe-black");
  var wipeRed = wipe.querySelector(".wipe-red");
  var wipeLabel = wipe.querySelector(".wipe-label");
  var current = "home";
  var pageFxReady = false;
  var skFxReady = false;
  var animating = false;

  function setHash(h) {
    if (window.location.hash !== h) {
      history.replaceState(null, "", h || window.location.pathname + window.location.search);
    }
  }
  function setActiveNav(view) {
    document.querySelectorAll(".topnav-links a").forEach(function (a) {
      a.classList.toggle("is-active", a.dataset.nav === view);
    });
  }
  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function swapToPage() {
    landing.hidden = true;
    skPage.hidden = true;
    page.hidden = false;
    nav.classList.add("show");
    current = "page";
    initPageFx();
  }
  function swapToSk() {
    landing.hidden = true;
    page.hidden = true;
    skPage.hidden = false;
    nav.classList.add("show");
    current = "sk";
    initSkFx();
    if (hasGsap && !reduced) {
      gsap.fromTo(".sk-hero-inner > *",
        { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity" });
    }
  }
  function swapToHome() {
    page.hidden = true;
    skPage.hidden = true;
    landing.hidden = false;
    nav.classList.remove("show");
    current = "home";
    window.scrollTo(0, 0);
    if (window.MHLanding) window.MHLanding.reset();
  }

  function wipeTo(midFn, label, after) {
    if (!hasGsap || reduced) { midFn(); if (after) after(); return; }
    animating = true;
    wipeLabel.textContent = label || "";
    var tl = gsap.timeline({ onComplete: function () { animating = false; } });
    tl.set([wipeBlack, wipeRed], { scaleY: 0, transformOrigin: "top" })
      .set(wipeRed, { transformOrigin: "bottom" })
      .to(wipeBlack, { scaleY: 1, duration: 0.38, ease: "power3.inOut" }, 0)
      .to(wipeRed, { scaleY: 1, duration: 0.38, ease: "power3.inOut" }, 0.07)
      .to(wipeLabel, { opacity: 1, duration: 0.2 }, 0.3)
      .add(function () { midFn(); }, 0.5)
      .to(wipeLabel, { opacity: 0, duration: 0.2 }, 0.62)
      .set(wipeBlack, { transformOrigin: "bottom" })
      .set(wipeRed, { transformOrigin: "top" })
      .to([wipeBlack, wipeRed], { scaleY: 0, duration: 0.42, ease: "power3.inOut", stagger: 0.06 }, 0.68)
      .add(function () { if (after) after(); }, 0.75);
  }

  /* ---------- scroll fx: the long page ---------- */
  function initPageFx() {
    if (pageFxReady) {
      if (hasST) setTimeout(function () { window.ScrollTrigger.refresh(); }, 60);
      return;
    }
    pageFxReady = true;
    if (!hasGsap || reduced) return;

    gsap.fromTo(".archive-hero-inner > *",
      { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.09, ease: "power3.out", clearProps: "transform,opacity" });

    if (!hasST) return;
    var ST = window.ScrollTrigger;

    gsap.utils.toArray("#viewArchive [data-pop]").forEach(function (el) {
      gsap.fromTo(el,
        { opacity: 0, y: 70, rotate: -1.2, scale: 0.97 },
        {
          opacity: 1, y: 0, rotate: 0, scale: 1, duration: 0.9, ease: "back.out(1.3)",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 88%", once: true }
        });
    });

    var heroImg = document.querySelector(".archive-hero > img");
    if (heroImg) {
      gsap.set(heroImg, { scale: 1.18 });
      gsap.fromTo(heroImg, { yPercent: -7 }, {
        yPercent: 7, ease: "none",
        scrollTrigger: { trigger: ".archive-hero", start: "top bottom", end: "bottom top", scrub: true }
      });
    }
    window.addEventListener("load", function () { ST.refresh(); });
  }

  /* ---------- scroll fx: SK page (lazy — its triggers need it visible) ---------- */
  function initSkFx() {
    if (skFxReady) {
      if (hasST) setTimeout(function () { window.ScrollTrigger.refresh(); }, 60);
      return;
    }
    skFxReady = true;
    if (!hasGsap || reduced || !hasST) return;
    var ST = window.ScrollTrigger;

    gsap.utils.toArray("#viewSk [data-pop]").forEach(function (el) {
      gsap.fromTo(el,
        { opacity: 0, y: 60, rotate: -1, scale: 0.97 },
        {
          opacity: 1, y: 0, rotate: 0, scale: 1, duration: 0.85, ease: "back.out(1.4)",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 90%", once: true }
        });
    });

    var heroImg = document.querySelector(".sk-hero > img");
    if (heroImg) {
      gsap.set(heroImg, { scale: 1.18 });
      gsap.fromTo(heroImg, { yPercent: -7 }, {
        yPercent: 7, ease: "none",
        scrollTrigger: { trigger: ".sk-hero", start: "top bottom", end: "bottom top", scrub: true }
      });
    }
    setTimeout(function () { ST.refresh(); }, 80);
  }

  /* ---------- progress + spy ---------- */
  function onScroll() {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progress.style.transform = "scaleX(" + ratio + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && current === "page") setActiveNav("archive");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    var spyEl = document.getElementById("lanyardSection");
    if (spyEl) spy.observe(spyEl);
  }

  /* ---------- public show() ---------- */
  function show(view, opts) {
    opts = opts || {};
    if (animating) return;

    if (view === "home") {
      if (current === "home") return;
      setHash("");
      wipeTo(swapToHome, "THE INCURSION");
      return;
    }

    if (view === "sk") {
      setHash("#sk");
      setActiveNav("sk");
      function openAfter() {
        if (opts.openSkId && window.MHSk) {
          setTimeout(function () { window.MHSk.openMember(opts.openSkId, false); }, reduced ? 80 : 350);
        }
      }
      if (current === "sk") { window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); openAfter(); return; }
      if (current === "home" || !hasGsap || reduced) {
        if (current === "home") swapToPage();
        swapToSk();
        openAfter();
        return;
      }
      wipeTo(swapToSk, "SK MOMENTS", openAfter);
      return;
    }

    /* archive (the scroll page) */
    setHash("#archive");
    setActiveNav("archive");
    if (current === "home") {
      swapToPage();
      window.scrollTo(0, 0);
      if (opts.openMemberId && window.MHArchive) window.MHArchive.openMember(opts.openMemberId);
      return;
    }
    if (current === "sk") {
      wipeTo(function () { swapToPage(); scrollToSection("lanyardSection"); }, "BIRTHDAY ARCHIVE");
      return;
    }
    if (!opts.fromEnter) scrollToSection("lanyardSection");
    if (opts.openMemberId && window.MHArchive) window.MHArchive.openMember(opts.openMemberId);
  }

  document.querySelectorAll("[data-nav]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      show(a.dataset.nav);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (window.MHArchive && window.MHArchive.isMemberModalOpen()) window.MHArchive.closeMember();
    else if (window.MHSk && window.MHSk.isOpen()) window.MHSk.closeMember();
  });

  var initial = (window.location.hash || "").replace("#", "");
  if (initial === "sk") { swapToSk(); setActiveNav("sk"); }
  else if (initial === "archive") { swapToPage(); setTimeout(function () { show("archive"); }, 80); }

  window.MHRouter = { show: show, current: function () { return current; } };
})();
