#!/usr/bin/env python3
"""Regenerate the landing background: cartoon two-Earths-smashing looping GIF.
Run from marathi-homies/:  python3 tools/make_earth_gif.py   (needs Pillow)
Generate a cartoon 'two Earths smashing' looping GIF at 2x supersampling."""
import math, random
from PIL import Image, ImageDraw, ImageFilter

W, H = 960, 540
SS = 2
SW, SH = W * SS, H * SS
N = 42
DUR = 70  # ms per frame -> ~2.94s loop
OUT = "assets/backgrounds/earth-smash.gif"  # run from marathi-homies/
POSTER = "assets/backgrounds/earth-smash-poster.jpg"
CONTACT = "/tmp/earth_contact.png"

random.seed(7)
CY = int(H * 0.23)          # collision height (final px)
R = 107                     # earth radius (final px)
START_X = 150               # left earth start centre x (final px)
IMPACT_OFF = 100            # centre offset from middle at impact

# ---------------- earth sprite ----------------
SPR_S = 640
RO = 288

def continent_layer(variant):
    cx = cy = SPR_S // 2
    # each continent: (fx, fy, r, [(dx_in_r, dy_in_r, r_scale), ...]) tight amoeba clusters
    GROUPS = [
        (-0.38, -0.28, 0.17, [(-0.8, -0.3, 0.62), (0.75, -0.45, 0.58), (-0.45, 0.65, 0.60), (0.5, 0.55, 0.55)]),
        (-0.22, 0.28, 0.14, [(-0.7, 0.3, 0.60), (0.3, 0.8, 0.62), (0.75, -0.2, 0.50)]),
        (0.12, -0.16, 0.15, [(-0.65, -0.55, 0.58), (0.7, -0.35, 0.60), (0.15, 0.8, 0.55), (-0.4, 0.6, 0.50)]),
        (0.52, -0.28, 0.15, [(0.8, 0.15, 0.55), (-0.75, 0.25, 0.52), (0.25, -0.75, 0.50)]),
        (0.42, 0.40, 0.10, [(-0.8, 0.3, 0.60), (0.6, -0.4, 0.55)]),
        (-0.48, 0.44, 0.08, [(0.7, 0.45, 0.58)]),
    ]
    circles = []
    for (fx, fy, fr, sats) in GROUPS:
        if variant == 1:
            fx = -fx + 0.02
            sats = [(-dx, dy, rs) for (dx, dy, rs) in sats]
        circles.append((fx, fy, fr))
        for (dx, dy, rs) in sats:
            circles.append((fx + dx * fr, fy + dy * fr, fr * rs))
    layer = Image.new("RGBA", (SPR_S, SPR_S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    ox, oy = RO * 0.03, RO * 0.035
    for fx, fy, fr in circles:
        x, y, r = cx + fx * RO + ox, cy + fy * RO + oy, fr * RO
        d.ellipse([x - r, y - r, x + r, y + r], fill=(18, 148, 72, 255))
    for fx, fy, fr in circles:
        x, y, r = cx + fx * RO, cy + fy * RO, fr * RO
        d.ellipse([x - r, y - r, x + r, y + r], fill=(52, 205, 120, 255))
    return layer

def make_earth(variant):
    cx = cy = SPR_S // 2
    layer = Image.new("RGBA", (SPR_S, SPR_S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for rr, a in [(1.10, 50), (1.05, 75)]:
        r = RO * rr
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(120, 205, 255, a))
    ocean = (31, 155, 240, 255) if variant == 0 else (18, 178, 208, 255)
    d.ellipse([cx - RO, cy - RO, cx + RO, cy + RO], fill=ocean)
    mask = Image.new("L", (SPR_S, SPR_S), 0)
    ImageDraw.Draw(mask).ellipse([cx - RO, cy - RO, cx + RO, cy + RO], fill=255)
    transparent = Image.new("RGBA", (SPR_S, SPR_S), (0, 0, 0, 0))
    shade = Image.new("RGBA", (SPR_S, SPR_S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    sd.ellipse([cx - RO * 1.2, cy - RO * 1.35, cx + RO * 0.35, cy - RO * 0.05], fill=(255, 255, 255, 80))
    sd.ellipse([cx - RO * 0.1, cy - RO * 0.05, cx + RO * 1.25, cy + RO * 1.3], fill=(8, 60, 150, 95))
    shade = shade.filter(ImageFilter.GaussianBlur(22))
    layer.alpha_composite(Image.composite(shade, transparent, mask))
    cont = continent_layer(variant)
    layer.alpha_composite(Image.composite(cont, transparent, mask))
    cap = Image.new("RGBA", (SPR_S, SPR_S), (0, 0, 0, 0))
    ImageDraw.Draw(cap).ellipse([cx - RO * 0.45, cy - RO * 1.16, cx + RO * 0.45, cy - RO * 0.70], fill=(255, 255, 255, 255))
    cap = cap.filter(ImageFilter.GaussianBlur(2))
    layer.alpha_composite(Image.composite(cap, transparent, mask))
    clouds = Image.new("RGBA", (SPR_S, SPR_S), (0, 0, 0, 0))
    cl = ImageDraw.Draw(clouds)
    for (fx, fy, fw) in [(-0.48, 0.10, 0.42), (0.14, -0.52, 0.46), (0.42, 0.24, 0.38), (-0.10, 0.54, 0.50), (0.58, -0.40, 0.30), (-0.56, -0.42, 0.28)]:
        x0, y0 = cx + fx * RO, cy + fy * RO
        wdt, hgt = fw * RO, 0.13 * RO
        cl.ellipse([x0 - wdt / 2, y0 - hgt / 2, x0 + wdt / 2, y0 + hgt / 2], fill=(255, 255, 255, 240))
        cl.ellipse([x0 - wdt * 0.20, y0 - hgt * 1.1, x0 + wdt * 0.20, y0 + hgt * 0.25], fill=(255, 255, 255, 240))
    clouds = clouds.filter(ImageFilter.GaussianBlur(3))
    layer.alpha_composite(Image.composite(clouds, transparent, mask))
    ImageDraw.Draw(layer).ellipse([cx - RO, cy - RO, cx + RO, cy + RO], outline=(10, 52, 120, 255), width=8)
    return layer

EARTH_A = make_earth(0)
EARTH_B = make_earth(1)
SPR = EARTH_A.size[0]

# ---------------- background stars ----------------
STARS = []
for _ in range(90):
    STARS.append((random.random() * W, random.random() * H * 0.85, random.uniform(4, 10), random.uniform(0, 6.28), random.choice([(255, 255, 255), (255, 230, 150), (180, 225, 255)])))

# spark particles (deterministic)
SPARKS = []
for i in range(46):
    ang = (i / 30) * math.pi * 2 + random.uniform(-0.1, 0.1)
    spd = random.uniform(190, 600)
    SPARKS.append((ang, spd, random.choice([(255, 255, 255), (255, 214, 64), (255, 145, 0), (120, 230, 255), (140, 240, 170)]), random.uniform(4, 11)))

def star_points(cx, cy, r_out, r_in, rot, spikes=4):
    pts = []
    for i in range(spikes * 2):
        r = r_out if i % 2 == 0 else r_in
        a = rot + i * math.pi / spikes
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def draw_bg(frame_idx, t):
    # deep-space backdrop: vertical gradient (ink navy -> indigo -> near-black)
    img = Image.new("RGBA", (SW, SH), (6, 8, 18, 255))
    d = ImageDraw.Draw(img)
    top_c, mid_c, bot_c = (13, 17, 46), (16, 24, 74), (4, 6, 16)
    for yy in range(SH):
        f = yy / max(1, SH - 1)
        if f < 0.55:
            k = f / 0.55
            col = tuple(int(top_c[i] + (mid_c[i] - top_c[i]) * k) for i in range(3))
        else:
            k = (f - 0.55) / 0.45
            col = tuple(int(mid_c[i] + (bot_c[i] - mid_c[i]) * k) for i in range(3))
        d.line([(0, yy), (SW, yy)], fill=col + (255,))
    # faint nebula clouds (purple / blue / teal), blurred soft
    neb = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    nd = ImageDraw.Draw(neb)
    nd.ellipse([SW * 0.55, -SH * 0.25, SW * 1.05, SH * 0.35], fill=(96, 70, 210, 52))
    nd.ellipse([-SW * 0.15, SH * 0.25, SW * 0.3, SH * 0.8], fill=(30, 120, 200, 44))
    nd.ellipse([SW * 0.3, SH * 0.45, SW * 0.75, SH * 0.95], fill=(20, 160, 180, 30))
    neb = neb.filter(ImageFilter.GaussianBlur(110))
    img.alpha_composite(neb)
    # tiny round stars everywhere
    d = ImageDraw.Draw(img)
    for (sx, sy, sr, ph, col) in STARS:
        rr = max(1.2, sr * 0.16 * SS)
        d.ellipse([sx * SS - rr, sy * SS - rr, sx * SS + rr, sy * SS + rr], fill=col + (190,))
    # soft starlight glow top-centre (moonlight)
    glow = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([SW * 0.22, -SH * 0.35, SW * 0.78, SH * 0.55], fill=(190, 210, 255, 30))
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    img.alpha_composite(glow)
    # twinkling stars
    d = ImageDraw.Draw(img)
    for (sx, sy, sr, ph, col) in STARS:
        pulse = 0.6 + 0.4 * math.sin(t * 3.2 + ph)
        rr = sr * SS * pulse
        a = int(150 * pulse)
        d.polygon([(x * SS, y * SS) for (x, y) in star_points(sx, sy, rr / SS, rr / SS * 0.28, ph)], fill=col + (a,))
    # little ringed planet, top-left decor
    px, py, pr = 86 * SS, 92 * SS, 30 * SS
    d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=(186, 140, 255, 255), outline=(84, 48, 176, 255), width=4 * SS)
    d.ellipse([px - pr * 0.95, py - pr * 1.05, px + pr * 0.1, py - pr * 0.25], fill=(230, 210, 255, 200))
    ring = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rd.ellipse([px - pr * 1.9, py - pr * 0.55, px + pr * 1.9, py + pr * 0.55], outline=(255, 213, 77, 255), width=6 * SS)
    ring = ring.rotate(-14, center=(px, py), resample=Image.BICUBIC)
    img.alpha_composite(ring)
    return img

def paste_earth(img, sprite, cx_f, cy_f, angle_deg, sx, sy):
    spr = sprite.resize((int(SPR * 0.74), int(SPR * 0.74)), Image.LANCZOS)
    spr = spr.rotate(angle_deg, resample=Image.BICUBIC, center=(spr.size[0] // 2, spr.size[1] // 2))
    if sx != 1.0 or sy != 1.0:
        spr = spr.resize((int(spr.size[0] * sx), int(spr.size[1] * sy)), Image.LANCZOS)
    x = int(cx_f * SS - spr.size[0] // 2)
    y = int(cy_f * SS - spr.size[1] // 2)
    img.alpha_composite(spr, (x, y))

IMPACT_I = int(0.42 * (N - 1))

def render(i):
    p = i / (N - 1)
    t = p * 3.0
    # positions
    if p < 0.42:
        q = p / 0.42
        e = q ** 1.6
        lx = START_X + (W / 2 - IMPACT_OFF - START_X) * e
        squash = 1.0
    elif p < 0.50:
        lx = W / 2 - IMPACT_OFF
        squash = 1.0 - 0.16 * ((p - 0.42) / 0.08)  # squash x on contact
    else:
        q = (p - 0.50) / 0.50
        e = 1 - (1 - q) ** 3
        lx = (W / 2 - IMPACT_OFF) + (START_X - (W / 2 - IMPACT_OFF)) * e
        squash = 1.0
    rx = W - lx
    # rolling rotation from travel (partial roll)
    travel = abs(lx - START_X)
    roll = travel / R * 57.3 * 0.40
    # shake just after impact
    shx = shy = 0
    if IMPACT_I <= i <= IMPACT_I + 6:
        amp = 16 * (1 - (i - IMPACT_I) / 7)
        shx = int(amp * math.sin(i * 12.9)); shy = int(amp * math.cos(i * 9.7))
    img = draw_bg(i, t)
    d = ImageDraw.Draw(img)
    # speed lines while approaching fast
    if p < 0.42:
        for side, ex in [(1, lx), (-1, rx)]:
            for k in range(4):
                ly = CY + (k - 1.5) * 34
                ln = (46 + 30 * k) * SS
                x0 = (ex - side * R) * SS
                x1 = x0 - side * ln
                d.line([x0, ly * SS, x1, (ly + 6) * SS], fill=(255, 255, 255, 120), width=5 * SS // 2)
    paste_earth(img, EARTH_A, lx + shx, CY + shy, roll, squash, 2 - squash if squash < 1 else 1.0)
    paste_earth(img, EARTH_B, rx + shx, CY + shy, -roll, squash, 2 - squash if squash < 1 else 1.0)
    # impact effects
    age = i - IMPACT_I
    if age >= 0:
        cxm, cym = W / 2 * SS, CY * SS
        # expanding rings
        for k, delay in enumerate([0, 5]):
            a2 = age - delay
            if 0 <= a2 <= 16:
                rr = (34 + a2 * 26) * SS
                alpha = max(0, 240 - a2 * 11)
                d.ellipse([cxm - rr, cym - rr * 0.72, cxm + rr, cym + rr * 0.72], outline=(255, 255, 255, alpha), width=(6 - k * 2) * SS // 2)
        # sparks + debris
        if age <= 20:
            for (ang, spd, col, sz) in SPARKS:
                dist = spd * (age * 0.07) - 40 * age ** 1.4 * 0.12
                if dist < 0: continue
                x = W / 2 + math.cos(ang) * dist
                y = CY + math.sin(ang) * dist * 0.8 + age * age * 0.35
                r = max(1.5, sz - age * 0.22) * SS
                alpha = max(0, 255 - age * 12)
                d.ellipse([x * SS - r, y * SS - r, x * SS + r, y * SS + r], fill=col + (alpha,))
        # starburst flash
        if age <= 2:
            fa = int(235 * (1 - age / 3))
            fr = (120 + age * 55) * SS
            d.ellipse([cxm - fr, cym - fr * 0.8, cxm + fr, cym + fr * 0.8], fill=(255, 255, 255, fa))
        if age <= 11:
            grow = min(1.0, age / 2 + 0.2) * (1 - age / 13)
            if grow > 0:
                r_out = 232 * SS * grow
                rot = 0.3 + age * 0.06
                pts = [(x, y) for (x, y) in star_points(W / 2, CY, r_out / SS, r_out / SS * 0.38, rot, spikes=8)]
                pts = [(x * SS, y * SS) for (x, y) in pts]
                d.polygon(pts, fill=(255, 167, 38, int(200 * grow)))
                pts2 = [(x * SS, y * SS) for (x, y) in star_points(W / 2, CY, r_out / SS * 0.62, r_out / SS * 0.24, rot + 0.2, spikes=8)]
                d.polygon(pts2, fill=(255, 224, 130, int(230 * grow)))
                pts3 = [(x * SS, y * SS) for (x, y) in star_points(W / 2, CY, r_out / SS * 0.34, r_out / SS * 0.14, rot, spikes=8)]
                d.polygon(pts3, fill=(255, 255, 255, int(255 * grow)))
    return img.resize((W, H), Image.LANCZOS).convert("RGB")

frames = [render(i) for i in range(N)]
frames[0].save(OUT, save_all=True, append_images=frames[1:], duration=DUR, loop=0, optimize=True)
frames[min(IMPACT_I + 3, N - 1)].save(POSTER, quality=88)
print("saved", OUT)
print("saved", OUT, "+", POSTER)
