#!/usr/bin/env python3
"""Validate js/members-data.js against the source-of-truth birthday table
and check that every referenced asset file exists on disk.

Run from the marathi-homies/ directory:  python3 tools/validate.py
Exits non-zero on any mismatch.
"""
import os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
DATA = os.path.join(ROOT, "js", "members-data.js")

# name -> (month, day) exactly as provided. day None = not provided.
EXPECTED = {
    "Drushti": ("february", 19), "Tanimau": ("february", 25), "Akash": ("february", 29),
    "Vedant Bhosle": ("march", 3), "Yash G": ("march", 22), "Sujal": ("march", 31),
    "Dr Vineet": ("april", 2), "Samarjeet": ("april", 14), "Babasaheb": ("april", None),
    "Jimmy": ("may", 23), "Shiv": ("may", 15),
    "Nishant": ("june", 23), "Yuvraj & Uma": ("june", 2), "Bharti": ("june", 24),
    "KK": ("june", 14), "Prachi": ("june", 19),
    "Tejal": ("august", 16),
    "Gargi": ("september", 22),
    "Akshay & Gandhi": ("october", None), "Soham": ("october", 29), "Vaishnavi": ("october", 29), "Anagha": ("october", 31),
    "Ayush": ("november", 1), "Abhishek": ("november", 2), "Sahas & Rick": ("november", 27),
}

text = open(DATA, encoding="utf-8").read()
rows = re.findall(
    r'id:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*month:\s*"([^"]+)",\s*day:\s*(null|\d+),\s*kartColor:\s*"([^"]+)",\s*profileImage:\s*"([^"]+)",\s*kartImage:\s*"([^"]+)"',
    text,
)
errors = []

if len(rows) != len(EXPECTED):
    errors.append(f"member count {len(rows)} != expected {len(EXPECTED)}")

seen_ids, seen_names = set(), set()
for mid, name, month, day, _color, prof, kart in rows:
    if mid in seen_ids:
        errors.append(f"duplicate id: {mid}")
    seen_ids.add(mid)
    if name in seen_names:
        errors.append(f"duplicate name: {name}")
    seen_names.add(name)
    if name not in EXPECTED:
        errors.append(f"unexpected member: {name!r}")
        continue
    exp_month, exp_day = EXPECTED[name]
    got_day = None if day == "null" else int(day)
    if month != exp_month or got_day != exp_day:
        errors.append(f"{name}: got ({month}, {got_day}), expected ({exp_month}, {exp_day})")
    for asset in (prof, kart):
        if not os.path.exists(os.path.join(ROOT, asset.lstrip("/"))):
            errors.append(f"{name}: missing asset {asset}")
    gal = os.path.join(ROOT, "assets", "members", mid, "gallery")
    if not os.path.isdir(gal):
        errors.append(f"{name}: missing gallery dir {gal}")

for name in EXPECTED:
    if name not in seen_names:
        errors.append(f"missing member: {name!r}")

# every local src/href in index.html must exist
html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
for ref in re.findall(r'(?:src|href)="(/[^"]*)"', html):
    # incursion-bg.mp4 is intentionally optional: dropped in later, video element falls back to the jpg
    if ref.endswith("incursion-bg.mp4"):
        continue
    if not os.path.exists(os.path.join(ROOT, ref.lstrip("/"))):
        errors.append(f"index.html references missing file: {ref}")

if errors:
    print("VALIDATION FAILED:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"OK — {len(rows)} members match the birthday table exactly; all assets present.")
