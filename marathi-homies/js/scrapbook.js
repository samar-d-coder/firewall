/* Scrapbook layer — cartoon gang stickers (each person cut from the home
   cartoon art, white sticker outline baked in) scattered all over the WE
   page background: hero corners, down the sides of the rail and calendar,
   to the footer. Pure decoration (aria-hidden, pointer-events none);
   the section content sits above it. */
(function () {
  "use strict";
  var layer = document.getElementById("scrapbookLayer");
  if (!layer) return;

  /* [file, side offset, top % of page height, width, rotation deg, flip, opacity] */
  var STICKERS = [
    ["sticker-05.png", "left:-16px",  5,    "clamp(80px,12vw,155px)",  -7, 0, 0.95],
    ["sticker-17.png", "right:-12px", 3.5,  "clamp(76px,11vw,145px)",   6, 1, 0.95],
    ["sticker-01.png", "left:1.5%",   15,   "clamp(66px,9vw,122px)",    -5, 0, 0.90],
    ["sticker-15.png", "right:2%",    14.5, "clamp(68px,9.5vw,128px)",   7, 0, 0.90],
    ["sticker-06.png", "left:-20px",  26.5, "clamp(84px,12.5vw,165px)", -4, 0, 0.92],
    ["sticker-11.png", "right:-16px", 29.5, "clamp(72px,10.5vw,140px)",  8, 0, 0.90],
    ["sticker-08.png", "right:1%",    34.5, "clamp(70px,10vw,134px)",   -6, 0, 0.88],
    ["sticker-03.png", "left:0.5%",   37,   "clamp(64px,9vw,118px)",     6, 0, 0.85],
    ["sticker-13.png", "right:1%",    40,   "clamp(66px,9.5vw,124px)",  -6, 0, 0.88],
    ["sticker-09.png", "left:-10px",  46.5, "clamp(78px,11.5vw,150px)",  3, 0, 0.92],
    ["sticker-20.png", "right:-18px", 47.5, "clamp(80px,12vw,158px)",   -5, 0, 0.92],
    ["sticker-02.png", "left:-14px",  56,   "clamp(70px,10vw,132px)",    7, 0, 0.88],
    ["sticker-14.png", "right:-12px", 58,   "clamp(74px,10.5vw,138px)", -8, 0, 0.90],
    ["sticker-04.png", "left:-18px",  65,   "clamp(78px,11vw,148px)",    4, 0, 0.90],
    ["sticker-12.png", "right:0.5%",  67,   "clamp(72px,10vw,136px)",    5, 0, 0.88],
    ["sticker-07.png", "left:1.5%",   74,   "clamp(62px,8.5vw,112px)",   8, 0, 0.85],
    ["sticker-16.png", "right:-16px", 75,   "clamp(70px,10vw,130px)",   -7, 0, 0.90],
    ["sticker-10.png", "left:-8px",   82,   "clamp(66px,9.5vw,124px)",  -4, 0, 0.88],
    ["sticker-18.png", "right:-10px", 83,   "clamp(70px,10vw,134px)",    6, 0, 0.90],
    ["sticker-19.png", "left:0.5%",   90,   "clamp(76px,11vw,146px)",   -6, 0, 0.92]
  ];

  STICKERS.forEach(function (s) {
    var img = document.createElement("img");
    img.src = "/assets/stickers/" + s[0];
    img.alt = "";
    img.className = "scrapbook-sticker";
    img.draggable = false;
    img.loading = "lazy";
    img.style.cssText =
      s[1] + ";top:" + s[2] + "%;width:" + s[3] +
      ";transform:rotate(" + s[4] + "deg)" + (s[5] ? " scaleX(-1)" : "") +
      ";--op:" + s[6];
    layer.appendChild(img);
  });

  window.MHScrapbook = { count: STICKERS.length };
})();
