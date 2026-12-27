#!/usr/bin/env python3
"""Generate placeholder profile cards + kart sprites for every member.

Reads the canonical database in js/members-data.js (never duplicates it).
Run from the marathi-homies/ directory:
    python3 tools/generate_placeholders.py [--font-dir /path/to/ttfs]
Replace assets/members/<id>/profile.jpg with a real photo at any time —
the site needs no code changes.
"""
import argparse, os, random, re, sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
DATA = os.path.join(ROOT, "js", "members-data.js")

MONTH_ACCENT = {
    "january": "#9fb6c9", "february": "#c2454f", "march": "#d98a3d",
    "april": "#e0a53c", "may": "#e05a26", "june": "#4d7fa8",
    "july": "#3d5a73", "august": "#7d9b4e", "september": "#6f8f6a",
    "october": "#c96a2e", "november": "#bf9450", "december": "#8fa8bf",
}


def load_members():
    text = open(DATA, encoding="utf-8").read()
    blocks = re.findall(r"\{\s*id:\s*\"([^\"]+)\",\s*name:\s*\"([^\"]+)\",\s*month:\s*\"([^\"]+)\",\s*day:\s*(null|\d+),\s*kartColor:\s*\"([^\"]+)\"", text)
    return [
        {"id": i, "name": n, "month": mo, "day": None if d == "null" else int(d), "kartColor": c}
        for i, n, mo, d, c in blocks
    ]


def find_font(font_dir, candidates):
    from PIL import ImageFont
    for name in candidates:
        p = os.path.join(font_dir, name)
        if os.path.exists(p):
            return p
    # fall back to any DejaVu on the system
    for base in ("/usr/share/fonts", "/usr/local/share/fonts"):
        for dirpath, _, files in os.walk(base):
            for f in files:
                if f.lower().startswith("dejavusans") and "bold" in f.lower():
                    return os.path.join(dirpath, f)
    return None


def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def initials(name):
    words = [w for w in re.split(r"[\s&]+", name) if w]
    if len(words) == 1:
        return words[0][:2].upper()
    return "".join(w[0] for w in words[:3]).upper()


def make_profile(m, idx, fonts):
    from PIL import Image, ImageDraw, ImageFont
    W, H = 900, 1150
    accent = hex2rgb(MONTH_ACCENT[m["month"]])
    rng = random.Random(hash(m["id"]) & 0xFFFF)
    img = Image.new("RGB", (W, H), (23, 24, 26))
    px = img.load()
    # grain speckle
    for _ in range(9000):
        x, y = rng.randrange(W), rng.randrange(H)
        v = rng.randrange(-14, 15)
        r, g, b = px[x, y]
        px[x, y] = (max(0, min(255, r + v)), max(0, min(255, g + v)), max(0, min(255, b + v)))
    d = ImageDraw.Draw(img, "RGBA")
    # halftone dot grid, faint, upper area
    for gy in range(60, 520, 34):
        for gx in range(60, W - 40, 34):
            d.ellipse([gx, gy, gx + 5, gy + 5], fill=(235, 228, 210, 26))
    # silhouette
    cx = W // 2
    d.ellipse([cx - 150, 300, cx + 150, 600], fill=(38, 39, 42, 255))
    d.pieslice([cx - 310, 580, cx + 310, 1180], 180, 360, fill=(38, 39, 42, 255))
    # accent offset initials behind
    f_init = ImageFont.truetype(fonts["display"], 340)
    txt = initials(m["name"])
    bbox = d.textbbox((0, 0), txt, font=f_init)
    tw = bbox[2] - bbox[0]
    d.text(((W - tw) // 2 + 10, 330 + 8), txt, font=f_init, fill=accent + (255,))
    d.text(((W - tw) // 2, 330), txt, font=f_init, fill=(232, 225, 208, 255))
    # top meta
    f_mono = ImageFont.truetype(fonts["mono"], 30)
    f_mono_s = ImageFont.truetype(fonts["mono"], 24)
    d.rectangle([0, 0, W, 10], fill=accent)
    d.text((48, 44), "MARATHI HOMIES // ARCHIVE", font=f_mono_s, fill=(198, 190, 168, 255))
    d.text((48, 88), "PHOTOGRAPH — TO BE FILED", font=f_mono_s, fill=(140, 132, 114, 255))
    code = f"MH-{idx + 1:03d}"
    tw2 = d.textbbox((0, 0), code, font=f_mono)[2]
    d.text((W - 48 - tw2, 40), code, font=f_mono, fill=accent)
    # hazard stripes + name block
    y0 = H - 245
    for i in range(-2, 22):
        x = i * 90
        d.polygon([(x, y0 + 46), (x + 44, y0 + 46), (x + 44 - 46, y0), (x - 46, y0)], fill=accent + (220,) if i % 2 else (30, 30, 33, 255))
    f_name = ImageFont.truetype(fonts["head"], 68)
    name_up = m["name"].upper()
    tw3 = d.textbbox((0, 0), name_up, font=f_name)[2]
    if tw3 > W - 80:
        size = int(68 * (W - 80) / tw3)
        f_name = ImageFont.truetype(fonts["head"], size)
        tw3 = d.textbbox((0, 0), name_up, font=f_name)[2]
    d.text(((W - tw3) // 2, y0 + 64), name_up, font=f_name, fill=(238, 232, 216, 255))
    if m["day"] is not None:
        date_txt = f"{m['day']:02d} {m['month'].upper()}"
    else:
        date_txt = "DATE NOT ON RECORD"
    tw4 = d.textbbox((0, 0), date_txt, font=f_mono_s)[2]
    d.text(((W - tw4) // 2, y0 + 150), date_txt, font=f_mono_s, fill=accent)
    return img


def make_kart(m, idx, fonts):
    from PIL import Image, ImageDraw, ImageFont
    W, H = 1000, 620
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    c = hex2rgb(m["kartColor"])
    dark = (24, 24, 28, 255)
    cream = (240, 234, 220, 255)
    # ground shadow
    d.ellipse([120, 470, 900, 545], fill=(0, 0, 0, 70))
    # speed lines
    for i, (x, y, ln) in enumerate([(70, 250, 150), (40, 310, 190), (85, 370, 120)]):
        d.rounded_rectangle([x, y, x + ln, y + 14], 7, fill=c + (120,))
    # rear spoiler
    d.polygon([(232, 205), (278, 205), (305, 445), (248, 445)], fill=dark)
    d.rounded_rectangle([150, 150, 360, 205], 14, fill=c + (255,), outline=dark, width=6)
    d.rectangle([150, 185, 360, 205], fill=dark)
    # exhaust
    d.rounded_rectangle([180, 380, 300, 410], 12, fill=(150, 152, 158, 255), outline=dark, width=5)
    # body
    d.polygon([(250, 430), (330, 330), (560, 320), (760, 380), (880, 425), (860, 470), (300, 478)], fill=c + (255,))
    d.polygon([(250, 430), (330, 330), (560, 320), (760, 380), (880, 425), (860, 470), (300, 478)], outline=dark)
    # nose cone
    d.polygon([(640, 365), (880, 425), (860, 470), (620, 450)], fill=cream)
    d.polygon([(640, 365), (880, 425), (860, 470), (620, 450)], outline=dark)
    # side pod + number plate
    d.rounded_rectangle([380, 378, 620, 458], 18, fill=dark)
    d.rounded_rectangle([438, 385, 562, 451], 12, fill=cream)
    f_num = ImageFont.truetype(fonts["display"], 60)
    num = str(idx + 1)
    tw = d.textbbox((0, 0), num, font=f_num)[2]
    d.text((500 - tw // 2, 388), num, font=f_num, fill=dark[:3])
    # seat
    d.polygon([(330, 330), (410, 325), (400, 430), (345, 435)], fill=dark)
    # driver torso
    d.polygon([(395, 335), (455, 300), (500, 330), (470, 420), (410, 425)], fill=(32, 33, 38, 255), outline=dark)
    d.polygon([(415, 335), (455, 305), (485, 330), (460, 360), (430, 355)], fill=c + (255,))
    # helmet
    hx, hy, hr = 478, 252, 62
    d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=c + (255,), outline=dark, width=6)
    d.pieslice([hx - hr, hy - hr, hx + hr, hy + hr], 330, 30, fill=cream)
    d.rounded_rectangle([hx + 2, hy - 14, hx + hr - 4, hy + 16], 12, fill=dark)
    d.rectangle([hx - hr + 6, hy + 18, hx + hr - 6, hy + 30], fill=cream)
    # steering
    d.line([(500, 350), (560, 370)], fill=dark, width=10)
    d.ellipse([545, 335, 600, 390], outline=dark, width=10)
    # wheels
    def wheel(cx, cy, r):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(20, 20, 23, 255), outline=dark, width=5)
        d.ellipse([cx - r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55], fill=(180, 183, 190, 255))
        d.ellipse([cx - r * 0.28, cy - r * 0.28, cx + r * 0.28, cy + r * 0.28], fill=c + (255,))
        for a in (0, 90, 180, 270):
            import math
            x2 = cx + int(r * 0.5 * math.cos(math.radians(a)))
            y2 = cy + int(r * 0.5 * math.sin(math.radians(a)))
            d.line([(cx, cy), (x2, y2)], fill=(60, 61, 66, 255), width=6)
    wheel(330, 445, 78)   # rear
    wheel(790, 452, 60)   # front
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--font-dir", default=os.path.join(ROOT, "assets", "fonts"))
    args = ap.parse_args()
    members = load_members()
    if not members:
        sys.exit("No members parsed from members-data.js — check format.")
    fonts = {
        "display": find_font(args.font_dir, ["Anton.ttf", "anton-latin.woff2"]),
        "head": find_font(args.font_dir, ["Oswald600.ttf", "oswald-600.woff2"]),
        "mono": find_font(args.font_dir, ["SpaceMono.ttf", "spacemono-400.woff2"]),
    }
    if any(v is None for v in fonts.values()):
        sys.exit(f"Could not find TTF fonts in {args.font_dir}. Pass --font-dir with Anton/Oswald/SpaceMono TTFs.")
    for idx, m in enumerate(members):
        prof_dir = os.path.join(ROOT, "assets", "members", m["id"])
        gal_dir = os.path.join(prof_dir, "gallery")
        os.makedirs(gal_dir, exist_ok=True)
        keep = os.path.join(gal_dir, ".gitkeep")
        if not os.path.exists(keep):
            open(keep, "w").close()
        prof_path = os.path.join(prof_dir, "profile.jpg")
        make_profile(m, idx, fonts).save(prof_path, quality=88)
        kart_path = os.path.join(ROOT, "assets", "karts", f"{m['id']}.png")
        os.makedirs(os.path.dirname(kart_path), exist_ok=True)
        make_kart(m, idx, fonts).save(kart_path)
        print(f"{m['id']}: profile + kart")
    print(f"Done — {len(members)} members.")


if __name__ == "__main__":
    main()
