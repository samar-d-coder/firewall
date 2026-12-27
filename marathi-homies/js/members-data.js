/* ============================================================
   MARATHI HOMIES — CENTRAL MEMBER DATABASE
   ------------------------------------------------------------
   This is the ONLY place member information lives.
   To replace a photograph: overwrite the file at
   assets/members/<id>/profile.jpg with your own image
   (same filename) — no code changes needed.
   To add gallery photos: drop files into
   assets/members/<id>/gallery/ and list them in `gallery`.
   ============================================================ */

window.MH_MONTHS = [
  { id: "january",   name: "January",   num: "01", season: "Winter",           particle: "snow",   accent: "#9fb6c9", deep: "#16202b", glow: "#d7e6f5", note: "Cold light, frosted silver, winter textures." },
  { id: "february",  name: "February",  num: "02", season: "Deep Heart",       particle: "petals", accent: "#c2454f", deep: "#2a1218", glow: "#e88a94", note: "Deep red and burgundy. Quiet, not sweet." },
  { id: "march",     name: "March",     num: "03", season: "Early Summer",     particle: "dust",   accent: "#d98a3d", deep: "#2b1d0e", glow: "#f2c078", note: "Dusty orange sunlight, first heat of the year." },
  { id: "april",     name: "April",     num: "04", season: "Summer Heat",      particle: "dust",   accent: "#e0a53c", deep: "#2e2210", glow: "#f7d789", note: "Warm cream light and faded orange afternoons." },
  { id: "may",       name: "May",       num: "05", season: "High Summer",      particle: "embers", accent: "#e05a26", deep: "#2e1408", glow: "#ff9a55", note: "Burnt orange. Heat rising off the road." },
  { id: "june",      name: "June",      num: "06", season: "Monsoon",          particle: "rain",   accent: "#4d7fa8", deep: "#0e1c28", glow: "#9cc4e4", note: "First rain on glass, dark blue skies." },
  { id: "july",      name: "July",      num: "07", season: "Heavy Monsoon",    particle: "rain",   accent: "#3d5a73", deep: "#0b1620", glow: "#7fa3bf", note: "Deep blue-grey. Rain that does not stop." },
  { id: "august",    name: "August",    num: "08", season: "Late Summer",      particle: "dust",   accent: "#7d9b4e", deep: "#1c2612", glow: "#c9b458", note: "Earthy green and muted saffron warmth." },
  { id: "september", name: "September", num: "09", season: "Late Monsoon",     particle: "drizzle",accent: "#6f8f6a", deep: "#16211a", glow: "#a9c4a2", note: "Cloudy skies, muted green, wet streets." },
  { id: "october",   name: "October",   num: "10", season: "Autumn",           particle: "leaves", accent: "#c96a2e", deep: "#26150a", glow: "#eda85c", note: "Burnt orange, dark brown, golden hour." },
  { id: "november",  name: "November",  num: "11", season: "Post-Monsoon",     particle: "leaves", accent: "#bf9450", deep: "#241a0d", glow: "#e3c07e", note: "Muted gold in warm evening light." },
  { id: "december",  name: "December",  num: "12", season: "Winter",           particle: "snow",   accent: "#8fa8bf", deep: "#131d28", glow: "#c8dcf0", note: "Dark blue frost, silver edges, still air." }
];

/* day: number, or null when no date was provided. Never invent a date. */
window.MH_MEMBERS = [
  { id: "drushti",       name: "Drushti",         month: "february",  day: 19,   kartColor: "#c2454f", profileImage: "/assets/members/drushti/profile.jpg",       kartImage: "/assets/karts/drushti.png",       gallery: [], description: "" },
  { id: "tanimau",       name: "Tanimau",         month: "february",  day: 25,   kartColor: "#2e7f9e", profileImage: "/assets/members/tanimau/profile.jpg",       kartImage: "/assets/karts/tanimau.png",       gallery: [], description: "" },
  { id: "akash",         name: "Akash",           month: "february",  day: 29,   kartColor: "#e0a53c", profileImage: "/assets/members/akash/profile.jpg",         kartImage: "/assets/karts/akash.png",         gallery: [], description: "" },

  { id: "vedant-bhosle", name: "Vedant Bhosle",   month: "march",     day: 3,    kartColor: "#d98a3d", profileImage: "/assets/members/vedant-bhosle/profile.jpg", kartImage: "/assets/karts/vedant-bhosle.png", gallery: [], description: "" },
  { id: "yash-g",        name: "Yash G",          month: "march",     day: 22,   kartColor: "#7d9b4e", profileImage: "/assets/members/yash-g/profile.jpg",        kartImage: "/assets/karts/yash-g.png",        gallery: [], description: "" },
  { id: "sujal",         name: "Sujal",           month: "march",     day: 31,   kartColor: "#8a5fb0", profileImage: "/assets/members/sujal/profile.jpg",         kartImage: "/assets/karts/sujal.png",         gallery: [], description: "" },

  { id: "dr-vineet",     name: "Dr Vineet",       month: "april",     day: 2,    kartColor: "#3d9970", profileImage: "/assets/members/dr-vineet/profile.jpg",     kartImage: "/assets/karts/dr-vineet.png",     gallery: [], description: "" },
  { id: "samarjeet",     name: "Samarjeet",       month: "april",     day: 14,   kartColor: "#d94f70", profileImage: "/assets/members/samarjeet/profile.jpg",     kartImage: "/assets/karts/samarjeet.png",     gallery: [], description: "" },
  { id: "babasaheb",     name: "Babasaheb",       month: "april",     day: null, kartColor: "#5b7fa6", profileImage: "/assets/members/babasaheb/profile.jpg",     kartImage: "/assets/karts/babasaheb.png",     gallery: [], description: "" },

  { id: "jimmy",         name: "Jimmy",           month: "may",       day: 23,   kartColor: "#e05a26", profileImage: "/assets/members/jimmy/profile.jpg",         kartImage: "/assets/karts/jimmy.png",         gallery: [], description: "" },
  { id: "shiv",          name: "Shiv",            month: "may",       day: 15,   kartColor: "#c9a227", profileImage: "/assets/members/shiv/profile.jpg",          kartImage: "/assets/karts/shiv.png",          gallery: [], description: "" },

  { id: "nishant",       name: "Nishant",         month: "june",      day: 23,   kartColor: "#4d7fa8", profileImage: "/assets/members/nishant/profile.jpg",       kartImage: "/assets/karts/nishant.png",       gallery: [], description: "" },
  { id: "yuvraj-uma",    name: "Yuvraj & Uma",    month: "june",      day: 2,    kartColor: "#9e4d7f", profileImage: "/assets/members/yuvraj-uma/profile.jpg",    kartImage: "/assets/karts/yuvraj-uma.png",    gallery: [], description: "" },
  { id: "bharti",        name: "Bharti",          month: "june",      day: 24,   kartColor: "#2e8f86", profileImage: "/assets/members/bharti/profile.jpg",        kartImage: "/assets/karts/bharti.png",        gallery: [], description: "" },
  { id: "kk",            name: "KK",              month: "june",      day: 14,   kartColor: "#b04d3d", profileImage: "/assets/members/kk/profile.jpg",            kartImage: "/assets/karts/kk.png",            gallery: [], description: "" },
  { id: "prachi",        name: "Prachi",          month: "june",      day: 19,   kartColor: "#6a9e4d", profileImage: "/assets/members/prachi/profile.jpg",        kartImage: "/assets/karts/prachi.png",        gallery: [], description: "" },

  { id: "tejal",         name: "Tejal",           month: "august",    day: 16,   kartColor: "#d98a3d", profileImage: "/assets/members/tejal/profile.jpg",         kartImage: "/assets/karts/tejal.png",         gallery: [], description: "" },

  { id: "gargi",         name: "Gargi",           month: "september", day: 22,   kartColor: "#7d9b4e", profileImage: "/assets/members/gargi/profile.jpg",         kartImage: "/assets/karts/gargi.png",         gallery: [], description: "" },

  { id: "akshay-gandhi", name: "Akshay & Gandhi", month: "october",   day: null, kartColor: "#c96a2e", profileImage: "/assets/members/akshay-gandhi/profile.jpg", kartImage: "/assets/karts/akshay-gandhi.png", gallery: [], description: "" },
  { id: "soham",         name: "Soham",           month: "october",   day: 29,   kartColor: "#4d7fa8", profileImage: "/assets/members/soham/profile.jpg",         kartImage: "/assets/karts/soham.png",         gallery: [], description: "" },
  { id: "vaishnavi",     name: "Vaishnavi",       month: "october",   day: 29,   kartColor: "#3da8c9", profileImage: "/assets/members/vaishnavi/profile.jpg",     kartImage: "/assets/karts/vaishnavi.png",     gallery: [], description: "" },
  { id: "anagha",        name: "Anagha",          month: "october",   day: 31,   kartColor: "#a84d8f", profileImage: "/assets/members/anagha/profile.jpg",        kartImage: "/assets/karts/anagha.png",        gallery: [], description: "" },

  { id: "ayush",         name: "Ayush",           month: "november",  day: 1,    kartColor: "#bf9450", profileImage: "/assets/members/ayush/profile.jpg",         kartImage: "/assets/karts/ayush.png",         gallery: [], description: "" },
  { id: "abhishek",      name: "Abhishek",        month: "november",  day: 2,    kartColor: "#3d9970", profileImage: "/assets/members/abhishek/profile.jpg",      kartImage: "/assets/karts/abhishek.png",      gallery: [], description: "" },
  { id: "sahas-rick",    name: "Sahas & Rick",    month: "november",  day: 27,   kartColor: "#d94f70", profileImage: "/assets/members/sahas-rick/profile.jpg",    kartImage: "/assets/karts/sahas-rick.png",    gallery: [], description: "" }
];

/* Derived helpers — no member data is duplicated anywhere else. */
window.MH = {
  monthById: function (id) { return window.MH_MONTHS.find(function (m) { return m.id === id; }); },
  memberById: function (id) { return window.MH_MEMBERS.find(function (m) { return m.id === id; }); },
  code: function (member) {
    var i = window.MH_MEMBERS.indexOf(member);
    return "MH-" + ("00" + (i + 1)).slice(-3);
  },
  dateLabel: function (member) {
    if (member.day == null) return "DATE NOT ON RECORD";
    var m = window.MH.monthById(member.month);
    return ("0" + member.day).slice(-2) + " " + m.name.toUpperCase();
  }
};
