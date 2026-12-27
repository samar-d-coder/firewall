/* Router — landing → one long scroll page (rail → calendar).
   SK Moments page removed; the whole post-home experience is kart-themed. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";
  var hasST = hasGsap && typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  var landing = document.getElementById("viewHome");
  var page = document.getElementById("viewArchive");
  var nav = document.getElementById("topnav");
  var progress = document.getElementById("scrollProgress");
  var scrollKart = document.getElementById("scrollKart");
  var wipe = document.getElementById("wipe");
  var wipeBlack = wipe.querySelector(".wipe-black");
  var wipeRed = wipe.querySelector(".wipe-red");
  var wipeLabel = wipe.querySelector(".wipe-label");
  var current = "home";
  var fxReady = false;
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
    page.hidden = false;
    nav.classList.add("show");
    current = "page";
    initScrollFx();
  }
  function swapToHome() {
    page.hidden = true;
    landing.hidden = false;
    nav.classList.remove("show");
    current = "home";
    window.scrollTo(0, 0);
    if (window.MHLanding) window.MHLanding.reset();
  }

  function wipeTo(midFn, label) {
    if (!hasGsap || reduced) { midFn(); return; }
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
      .to([wipeBlack, wipeRed], { scaleY: 0, duration: 0.42, ease: "power3.inOut", stagger: 0.06 }, 0.68);
  }

  /* ---------- scroll fx for the long page ---------- */
  function initScrollFx() {
    if (fxReady) {
      if (hasST) setTimeout(function () { window.ScrollTrigger.refresh(); }, 60);
      return;
    }
    fxReady = true;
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

  /* ---------- progress ---------- */
  function onScroll() {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progress.style.transform = "scaleX(" + ratio + ")";
    if (scrollKart && !reduced) {
      var kw = scrollKart.offsetWidth || 110;
      var maxX = Math.max(0, window.innerWidth - kw - 34);
      scrollKart.style.transform = "translate3d(" + (10 + ratio * maxX) + "px, 0, 0)";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* comic smoke puffs trailing the scroll kart: PUFF! BOOM! KABOOSH! */
  if (scrollKart && !reduced) {
    var puffWords = ["PUFF!", "BOOM!", "KABOOSH!", "POOF!"];
    var puffIdx = 0;
    setInterval(function () {
      if (document.hidden || current !== "page") return;
      puffIdx++;
      var puff = document.createElement("span");
      var plain = puffIdx % 3 === 0;
      puff.className = "smoke-puff" + (plain ? " plain" : "");
      if (!plain) {
        var word = puffWords[(puffIdx - 1) % puffWords.length];
        puff.textContent = word;
        if (word === "BOOM!" || word === "KABOOSH!") puff.classList.add("boom");
      }
      puff.addEventListener("animationend", function () { puff.remove(); });
      setTimeout(function () { if (puff.parentNode) puff.remove(); }, 1500);
      scrollKart.appendChild(puff);
    }, 780);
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
    if (view === "sk") return; /* SK page removed */

    /* archive — the one scroll page */
    setHash("#archive");
    setActiveNav("archive");
    if (current === "home") {
      swapToPage();
      window.scrollTo(0, 0);
      if (opts.openMemberId && window.MHArchive) window.MHArchive.openMember(opts.openMemberId);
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
  });

  var initial = (window.location.hash || "").replace("#", "");
  if (initial === "archive" || initial === "sk") {
    swapToPage();
    setTimeout(function () { show("archive"); }, 80);
  }

  window.MHRouter = { show: show, current: function () { return current; } };
})();
