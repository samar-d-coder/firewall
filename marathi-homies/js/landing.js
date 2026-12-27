/* Landing — Smash Karts menu home: particle title intro, dust, parallax, PLAY kart launch. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";
  var landing = document.getElementById("viewHome");
  var media = document.getElementById("landingMedia");
  var center = landing.querySelector(".landing-center");
  var enterBtn = document.getElementById("enterBtn");
  var entering = false;

  /* the big title is the particle canvas (js/particle-title.js);
     the h1 stays in the DOM, visually hidden, for screen readers */

  /* ticker: every identity on record */
  var tickerItems = window.MH_MEMBERS.map(function (m) {
    return "<span><b>//</b> " + m.name.toUpperCase() + " — " + window.MH.dateLabel(m) + "</span>";
  }).join("");
  document.getElementById("landingTicker").innerHTML = tickerItems + tickerItems;

  /* dust particles */
  var dustFx = window.MHParticles.dust(document.getElementById("landingCanvas"));
  dustFx.start();

  function intro() {
    if (!hasGsap || reduced) return;
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(media, { scale: 1.14 }, { scale: 1, duration: 2.4, ease: "power2.out" }, 0)
      .fromTo("#particleTitle",
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: "power2.out", clearProps: "opacity" }, 0.35)
      .fromTo(".enter-btn", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, clearProps: "transform,opacity" }, 1.05)
      .fromTo(".landing-coords, .landing-ticker",
        { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.08 }, 0.7);
  }

  /* mouse parallax (fine pointers only) */
  if (!reduced && hasGsap && window.matchMedia("(pointer: fine)").matches) {
    var qx = gsap.quickTo(media, "x", { duration: 0.9, ease: "power3.out" });
    var qy = gsap.quickTo(media, "y", { duration: 0.9, ease: "power3.out" });
    var cx2 = gsap.quickTo(center, "x", { duration: 1.1, ease: "power3.out" });
    landing.addEventListener("mousemove", function (e) {
      if (entering) return;
      var nx = e.clientX / window.innerWidth - 0.5;
      var ny = e.clientY / window.innerHeight - 0.5;
      qx(nx * -22); qy(ny * -14); cx2(nx * 10);
    });
  }

  function finishEnter() {
    entering = false;
    window.MHRouter.show("archive", { fromEnter: true });
  }

  var playKart = document.getElementById("playKart");
  var playBurst = document.getElementById("playBurst");
  var checkerWipe = document.getElementById("checkerWipe");

  enterBtn.addEventListener("click", function () {
    if (entering) return;
    entering = true;
    if (!hasGsap || reduced) { finishEnter(); return; }

    var tl = gsap.timeline({ onComplete: finishEnter, defaults: { ease: "power3.in" } });
    /* 1 — chrome drains, the home karts smash, the particle title bursts over the screen */
    tl.to(".landing-coords, .landing-ticker",
        { opacity: 0, duration: 0.35, ease: "power2.out" }, 0)
      .to(".enter-btn", { opacity: 0, y: 16, duration: 0.25 }, 0)
      .call(function () { if (window.MHHomeKarts) window.MHHomeKarts.smashNow(); }, null, 0.05)
      .call(function () { if (window.MHParticleTitle) window.MHParticleTitle.burst(); }, null, 0.85)
      .to("#particleTitle", { duration: 0.35, ease: "power1.in", opacity: 0 }, 1.62)
      /* 2 — the kart launches clean across the screen */
      .fromTo(playKart, { opacity: 0, x: "-62vw" },
        { opacity: 1, x: "118vw", duration: 0.95, ease: "power2.in" }, 0.3)
      .to(playKart, { y: -12, duration: 0.08, ease: "sine.inOut", repeat: 9, yoyo: true }, 0.3)
      /* 3 — it smashes through centre frame: starburst + screen shake */
      .fromTo(playBurst, { opacity: 0, scale: 0.4, rotate: -10 },
        { opacity: 1, scale: 1.15, rotate: 8, duration: 0.18, ease: "back.out(2)" }, 0.95)
      .to(playBurst, { opacity: 0, scale: 1.55, duration: 0.3, ease: "power1.out" }, 1.2)
      .to(landing, { x: 6, duration: 0.05, repeat: 5, yoyo: true, ease: "power1.inOut" }, 0.95)
      .set(landing, { x: 0 }, 1.3)
      /* 4 — chequered-flag wipe covers, swaps the page, peels away */
      .fromTo(checkerWipe, { scaleY: 0, transformOrigin: "bottom" },
        { scaleY: 1, duration: 0.45, ease: "power3.inOut" }, 1.62)
      .add(finishEnter, 2.1)
      .set(checkerWipe, { transformOrigin: "top" }, 2.16)
      .to(checkerWipe, { scaleY: 0, duration: 0.5, ease: "power3.inOut" }, 2.2)
      .set([playKart, playBurst], { opacity: 0 }, 2.2);
  });

  function reset() {
    entering = false;
    if (hasGsap) {
      gsap.set(media, { clearProps: "transform,filter" });
      gsap.set("#particleTitle", { clearProps: "all" });
      if (window.MHParticleTitle) window.MHParticleTitle.restart();
      gsap.set(".landing-coords, .landing-ticker, .enter-btn", { clearProps: "all" });
      gsap.set([playKart, playBurst], { clearProps: "all" });
      gsap.set(landing, { clearProps: "transform" });
      gsap.set(checkerWipe, { clearProps: "transform" });
    }
    intro();
  }

  intro();

  window.MHLanding = { reset: reset, isVisible: function () { return !landing.hidden; } };
})();
