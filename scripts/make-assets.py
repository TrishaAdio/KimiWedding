#!/usr/bin/env python3
"""
make-assets.py — generates the placeholder media set so the site looks
finished from the first run:

  public/media/photos/pre-wedding-01..08.jpg   gallery placeholders
  public/media/photos/groom.jpg, bride.jpg     portraits
  public/media/og/og-image.jpg                 1200×630 social card
  public/media/og/card-fallback.jpg            1080×1350 downloadable card
  public/media/audio/shehnai-placeholder.wav   soft tanpura-style drone

Replace these with real photos/music before sending the link out.
Run:  PYTHONPATH=.pylibs python3 scripts/make-assets.py
"""
import io
import math
import random
import struct
import urllib.request
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, features

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "public/media/photos"
OG = ROOT / "public/media/og"
AUDIO = ROOT / "public/media/audio"
CACHE = ROOT / "scripts/.fonts-cache"
for d in (PHOTOS, OG, AUDIO, CACHE):
    d.mkdir(parents=True, exist_ok=True)

# ── palette (mirrors CSS tokens) ──────────────────────────────────
SHOLA = (255, 248, 236)
MILK = (255, 253, 247)
ALTA = (179, 18, 44)
MAROON = (90, 15, 30)
NIGHT = (42, 10, 18)
JORI = (201, 162, 75)
RANGTA = (232, 208, 138)
GENDA = (242, 182, 50)
LEAF = (47, 93, 58)

RAQM = features.check("raqm")
BN = ["০১", "০২", "০৩", "০৪", "০৫", "০৬", "০৭", "০৮"]


# ── fonts (TTF, cached; woff2 in /public/fonts can't be read by PIL) ──
def fetch_ttf(family_css: str, out: Path) -> Path | None:
    if out.exists():
        return out
    url = f"https://fonts.googleapis.com/css2?{family_css}&display=swap"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/4.0"})
    try:
        css = urllib.request.urlopen(req, timeout=20).read().decode()
        ttf_url = css.split("url(")[1].split(")")[0]
        req2 = urllib.request.Request(ttf_url, headers={"User-Agent": "Mozilla/4.0"})
        out.write_bytes(urllib.request.urlopen(req2, timeout=30).read())
        return out
    except Exception as e:  # offline → fall back to default bitmap font
        print(f"  ! font fetch failed ({e}); using fallback")
        return None


TIRO = fetch_ttf("family=Tiro+Bangla", CACHE / "tiro-bangla.ttf")
CORMORANT = fetch_ttf("family=Cormorant+Garamond:ital,wght@1,500", CACHE / "cormorant-italic.ttf")


def font(path, size):
    if path:
        return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def text(draw, xy, s, f, fill, anchor="mm"):
    kw = {}
    if RAQM:
        kw["language"] = "bn"
    draw.text(xy, s, font=f, fill=fill, anchor=anchor, **kw)


# ── drawing helpers ───────────────────────────────────────────────
def vgrad(size, top, bottom):
    w, h = size
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(h - 1, 1)
        d.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return img


def mandala(img, cx, cy, r, color=JORI, petals_n=12, rings=3):
    """Concentric rings + radiating teardrop petals (alpona style)."""
    d = ImageDraw.Draw(img)
    for ring in range(1, rings + 1):
        rr = r * ring / rings
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=color + (210,), width=max(2, r // 90))
    for i in range(petals_n):
        a = 2 * math.pi * i / petals_n - math.pi / 2
        ca, sa = math.cos(a), math.sin(a)
        px, py = -sa, ca                      # perpendicular unit vector
        r_in, r_out = r * 0.42, r * 0.78
        w_half = r * 0.11
        tip = (cx + r_out * ca, cy + r_out * sa)
        b1 = (cx + r_in * ca + px * w_half, cy + r_in * sa + py * w_half)
        b2 = (cx + r_in * ca - px * w_half, cy + r_in * sa - py * w_half)
        m1 = (cx + (r_in + r_out) / 2 * ca + px * w_half * 1.35, cy + (r_in + r_out) / 2 * sa + py * w_half * 1.35)
        m2 = (cx + (r_in + r_out) / 2 * ca - px * w_half * 1.35, cy + (r_in + r_out) / 2 * sa - py * w_half * 1.35)
        d.polygon([b1, m1, tip, m2, b2], fill=color + (115,))
        dot_r = max(3, r * 0.035)
        d.ellipse([tip[0] - dot_r, tip[1] - dot_r, tip[0] + dot_r, tip[1] + dot_r], fill=color + (180,))
    d.ellipse([cx - r * 0.16, cy - r * 0.16, cx + r * 0.16, cy + r * 0.16], fill=color + (200,))


def gold_frame(img, inset=26, width=5, color=JORI):
    d = ImageDraw.Draw(img)
    w, h = img.size
    d.rectangle([inset, inset, w - inset, h - inset], outline=color + (235,), width=width)
    d.rectangle([inset + 12, inset + 12, w - inset - 12, h - inset - 12], outline=color + (150,), width=2)
    c = 46  # corner flourish
    for sx, sy, mx, my in [(inset, inset, 1, 1), (w - inset, inset, -1, 1), (inset, h - inset, 1, -1), (w - inset, h - inset, -1, -1)]:
        d.arc([sx - (c if mx < 0 else 0), sy - (c if my < 0 else 0), sx + (c if mx > 0 else 0), sy + (c if my > 0 else 0)],
              0, 360, fill=color + (220,), width=3)


def lal_paar(img, band_h=None):
    """white band + red border + gold thread at the bottom — the sari edge."""
    w, h = img.size
    band_h = band_h or max(18, h // 22)
    d = ImageDraw.Draw(img)
    d.rectangle([0, h - band_h, w, h], fill=MILK + (255,))
    d.rectangle([0, h - band_h, w, h - band_h + max(3, band_h // 5)], fill=ALTA + (255,))
    d.line([(0, h - band_h + max(3, band_h // 5) + 4), (w, h - band_h + max(3, band_h // 5) + 4)],
           fill=JORI + (230,), width=2)


def grain(img, strength=6):
    noise = Image.effect_noise(img.size, 28).convert("L")
    img.alpha_composite(Image.merge("RGBA", (noise, noise, noise, noise.point(lambda p: strength))))


def save_jpg(img, path, q=82):
    img.convert("RGB").save(path, "JPEG", quality=q, optimize=True, progressive=True)
    print(f"  ✓ {path.relative_to(ROOT)} ({path.stat().st_size // 1024} KB)")


# ── 1 · gallery placeholders ──────────────────────────────────────
PALETTES = [
    ((255, 244, 224), (247, 214, 158)), ((252, 236, 220), (240, 196, 160)),
    ((255, 248, 236), (236, 222, 190)), ((250, 232, 214), (226, 178, 148)),
]
for i in range(8):
    landscape = i % 2 == 0
    w, h = (1200, 900) if landscape else (900, 1200)
    top, bottom = PALETTES[i % len(PALETTES)]
    img = vgrad((w, h), top, bottom).convert("RGBA")
    mandala(img, w // 2, h // 2 - 20, min(w, h) // 4, JORI, petals_n=10 + (i % 3) * 2)
    gold_frame(img)
    d = ImageDraw.Draw(img)
    f_big = font(TIRO, 92)
    label = f"প্রি-ওয়েডিং • {BN[i]}" if RAQM else f"Pre-wedding {i + 1}"
    text(d, (w // 2, h - 120), label, f_big, MAROON + (255,))
    lal_paar(img)
    grain(img)
    save_jpg(img, PHOTOS / f"pre-wedding-0{i + 1}.jpg")

# ── 2 · portraits ─────────────────────────────────────────────────
for who, mono_bn, mono_en, tint in (("groom", "অ", "A", (238, 218, 186)), ("bride", "ঋ", "R", (246, 206, 190))):
    w, h = 900, 1200
    img = vgrad((w, h), (255, 248, 236), tint).convert("RGBA")
    mandala(img, w // 2, h // 2 - 40, 250, JORI, petals_n=12)
    d = ImageDraw.Draw(img)
    text(d, (w // 2, h // 2 - 40), mono_bn if RAQM else mono_en, font(TIRO, 300), MAROON + (255,))
    name = "পাত্র" if who == "groom" else "পাত্রী"
    text(d, (w // 2, h - 150), name if RAQM else who.title(), font(TIRO, 84), ALTA + (255,))
    gold_frame(img)
    lal_paar(img)
    grain(img)
    save_jpg(img, PHOTOS / f"{who}.jpg")

# ── 3 · OG social card 1200×630 ───────────────────────────────────
w, h = 1200, 630
img = vgrad((w, h), (255, 248, 236), (240, 222, 190)).convert("RGBA")
mandala(img, w // 2, 150, 150, JORI, petals_n=12)
d = ImageDraw.Draw(img)
text(d, (w // 2, 120), "শ্রী শ্রী দুর্গা সহায়" if RAQM else "Sri Sri Durga Sahay", font(TIRO, 44), (138, 106, 31, 255))
names = "অর্ণব ও ঋতুপর্ণা" if RAQM else "Arnab & Rituparna"
text(d, (w // 2, 300), names, font(TIRO, 120), MAROON + (255,))
text(d, (w // 2, 420), "শুভ বিবাহ" if RAQM else "Shubho Bibaho", font(TIRO, 64), ALTA + (255,))
date_line = "রবিবার, ৭ ফেব্রুয়ারি ২০২৭ • শুভম ব্যাঙ্কোয়েট হল, কলকাতা" if RAQM else "Sunday, 7 February 2027 • Shubham Banquet Hall, Kolkata"
text(d, (w // 2, 510), date_line, font(TIRO, 40), NIGHT + (255,))
gold_frame(img, inset=18)
lal_paar(img)
save_jpg(img, OG / "og-image.jpg", q=85)

# ── 4 · downloadable card fallback 1080×1350 ──────────────────────
w, h = 1080, 1350
img = vgrad((w, h), (255, 253, 247), (244, 226, 192)).convert("RGBA")
mandala(img, w // 2, 300, 220, JORI, petals_n=14)
d = ImageDraw.Draw(img)
text(d, (w // 2, 130), "শ্রী শ্রী দুর্গা সহায়" if RAQM else "Sri Sri Durga Sahay", font(TIRO, 46), (138, 106, 31, 255))
text(d, (w // 2, 460), names, font(TIRO, 110), MAROON + (255,))
text(d, (w // 2, 580), "শুভ বিবাহ" if RAQM else "Shubho Bibaho", font(TIRO, 70), ALTA + (255,))
invite = ("আগামী ২৫শে মাঘ ১৪৩৩ বঙ্গাব্দ, ৭ই ফেব্রুয়ারি ২০২৭, রবিবার" if RAQM
          else "Sunday, 7 February 2027 (25 Magh 1433)")
text(d, (w // 2, 720), invite, font(TIRO, 40), NIGHT + (255,))
venue = "শুভম ব্যাঙ্কোয়েট হল, ৮৮ লেক গার্ডেনস রোড, কলকাতা ৭০০০৪৫" if RAQM else "Shubham Banquet Hall, 88 Lake Gardens Road, Kolkata 700045"
text(d, (w // 2, 790), venue, font(TIRO, 36), NIGHT + (255,))
closing = "আপনাদের আশীর্বাদ ও উপস্থিতিই আমাদের সবচেয়ে বড় উপহার।" if RAQM else "Your blessings and presence are our greatest gift."
text(d, (w // 2, 1140), closing, font(TIRO, 40), MAROON + (255,))
gold_frame(img, inset=22)
lal_paar(img, band_h=64)
grain(img)
save_jpg(img, OG / "card-fallback.jpg", q=86)

# ── 5 · placeholder audio: soft tanpura-style drone (16 s loop) ────
SR, DUR = 22050, 16
N = SR * DUR
random.seed(7)


def pluck(freq, seconds=2.2, amp=0.16):
    n = int(seconds * SR)
    period = max(2, int(SR / freq))
    buf = [random.uniform(-1, 1) for _ in range(period)]
    out = [0.0] * n
    idx = 0
    for i in range(n):
        out[i] = buf[idx] * amp
        nxt = (idx + 1) % period
        buf[idx] = 0.5 * (buf[idx] + buf[nxt]) * 0.998
        idx = nxt
    return out


samples = [0.0] * N
partials = [(98.0, 0.50), (98.45, 0.32), (147.0, 0.30), (196.0, 0.22), (294.0, 0.10)]
for f, a in partials:
    w0 = 2 * math.pi * f / SR
    phase = random.uniform(0, 6.28)
    for i in range(N):
        swell = 0.78 + 0.22 * math.sin(2 * math.pi * i / (SR * 8))
        samples[i] += a * swell * math.sin(w0 * i + phase)

scale = [261.63, 293.66, 349.23, 392.0]
for k, start_s in enumerate((2.0, 6.0, 10.0, 14.0)):
    p = pluck(scale[k % 4], amp=0.14)
    off = int(start_s * SR)
    for i, v in enumerate(p):
        if off + i < N:
            samples[off + i] += v

lp = 0.0
alpha = 0.14
peak = 0.0
for i in range(N):
    lp += alpha * (samples[i] - lp)
    samples[i] = lp
    peak = max(peak, abs(lp))
gain = 0.72 / max(peak, 1e-6)
wav_path = AUDIO / "shehnai-placeholder.wav"
with wave.open(str(wav_path), "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * gain)) * 32767)) for s in samples))
print(f"  ✓ {wav_path.relative_to(ROOT)} ({wav_path.stat().st_size // 1024} KB)")
print("\nDone. Replace placeholders in public/media/ with real photos & music.")
