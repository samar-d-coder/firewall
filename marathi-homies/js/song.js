/* Background song + welcome popup.
   On the home screen a popup invites the visitor to start the music
   ("START THE MUSIC") — one tap plays the song and dismisses it.
   The song also tries to start on load and on the first tap/keypress
   anywhere (browser autoplay rules), and the MUSIC pill toggles it. */
(function () {
  "use strict";
  var audio = document.getElementById("bgSong");
  if (!audio) return;
  audio.volume = 0.55;

  var popup = document.getElementById("musicPopup");
  var startBtn = document.getElementById("musicStartBtn");
  var toggle = document.getElementById("musicToggle");
  var popupDone = false;
  var userPaused = false;

  function tryPlay() {
    var p = audio.play();
    if (p && p.catch) p.catch(function () { /* waiting for first interaction */ });
  }
  function kick() { if (!userPaused) tryPlay(); }
  function stopTrying() {
    window.removeEventListener("pointerdown", kick);
    window.removeEventListener("keydown", kick);
    window.removeEventListener("touchstart", kick);
  }
  function syncToggle() {
    if (!toggle) return;
    var on = !userPaused && !audio.paused;
    var lbl = toggle.querySelector(".music-toggle-label");
    if (lbl) lbl.textContent = on ? "♪ MUSIC ON" : "♪ MUSIC OFF";
    else toggle.textContent = on ? "♪ MUSIC ON" : "♪ MUSIC OFF";
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    toggle.classList.toggle("is-off", !on);
  }
  function dismissPopup(startMusic) {
    if (popupDone) return;
    popupDone = true;
    if (startMusic) { userPaused = false; tryPlay(); }
    if (popup) {
      popup.classList.add("is-leaving");
      setTimeout(function () {
        popup.hidden = true;
        popup.classList.remove("is-leaving");
      }, 320);
    }
    syncToggle();
  }

  /* welcome popup — home screen only (skipped when arriving straight at #archive) */
  var archiveView = document.getElementById("viewArchive");
  var onHome = !archiveView || archiveView.hidden;
  if (popup && startBtn && onHome) {
    setTimeout(function () {
      if (popupDone) return;
      popup.hidden = false;
      startBtn.focus();
    }, 450);
    startBtn.addEventListener("click", function () { dismissPopup(true); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !popup.hidden) dismissPopup(false);
    });
  } else {
    popupDone = true;
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      userPaused = !userPaused;
      if (userPaused) audio.pause(); else tryPlay();
      syncToggle();
    });
  }
  audio.addEventListener("play", syncToggle);
  audio.addEventListener("pause", syncToggle);
  audio.addEventListener("playing", stopTrying);

  tryPlay();
  syncToggle();
  window.addEventListener("pointerdown", kick);
  window.addEventListener("keydown", kick);
  window.addEventListener("touchstart", kick, { passive: true });
})();
