/* Background song: start as soon as the site opens.
   Browsers block audible autoplay before any interaction, so we try
   immediately (works where engagement allows) and then on the first
   tap/click/keypress anywhere — including the PLAY button. */
(function () {
  "use strict";
  var audio = document.getElementById("bgSong");
  if (!audio) return;
  audio.volume = 0.55;

  function tryPlay() {
    var p = audio.play();
    if (p && p.catch) p.catch(function () { /* waiting for first interaction */ });
  }
  function kick() { tryPlay(); }
  function stopTrying() {
    window.removeEventListener("pointerdown", kick);
    window.removeEventListener("keydown", kick);
    window.removeEventListener("touchstart", kick);
  }

  tryPlay();
  audio.addEventListener("playing", stopTrying);
  window.addEventListener("pointerdown", kick);
  window.addEventListener("keydown", kick);
  window.addEventListener("touchstart", kick, { passive: true });
})();
