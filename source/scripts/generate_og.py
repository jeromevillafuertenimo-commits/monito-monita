#!/usr/bin/env python3
"""Generate the OG social-preview image (1200x630) in the Obsidian & Gold system."""
import io
import urllib.request
import re
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = "/home/z/my-project/public/og.jpg"

def fetch_font(url: str) -> io.BytesIO:
    data = urllib.request.urlopen(url, timeout=30).read()
    return io.BytesIO(data)

CSS = "https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700&family=Cormorant+Garamond:ital,wght@1,500&family=JetBrains+Mono:wght@400;600&display=swap"

def css_ttf_urls():
    # without a woff2-capable UA, Google serves TTF urls
    req = urllib.request.Request(CSS, headers={"User-Agent": "curl/8"})
    css = urllib.request.urlopen(req, timeout=30).read().decode()
    urls = {}
    blocks = re.findall(r"@font-face\s*{([^}]+)}", css)
    for b in blocks:
        fam = re.search(r"font-family:\s*'([^']+)'", b).group(1)
        style = re.search(r"font-style:\s*(\w+)", b).group(1)
        weight = re.search(r"font-weight:\s*(\d+)", b).group(1)
        url = re.search(r"url\((https://[^)]+)\)", b).group(1)
        urls[(fam, style, weight)] = url
    return urls

u = css_ttf_urls()
cinzel = ImageFont.truetype(fetch_font(u[("Cinzel Decorative", "normal", "700")]), 118)
mono_b = ImageFont.truetype(fetch_font(u[("JetBrains Mono", "normal", "600")]), 22)
mono = ImageFont.truetype(fetch_font(u[("JetBrains Mono", "normal", "400")]), 17)

W, H = 1200, 630
img = Image.new("RGB", (W, H), (7, 7, 9))
d = ImageDraw.Draw(img)

# subtle blueprint grid
for x in range(0, W, 56):
    d.line([(x, 0), (x, H)], fill=(15, 15, 17), width=1)
for y in range(0, H, 56):
    d.line([(0, y), (W, y)], fill=(15, 15, 17), width=1)

# gold hairline frame
d.rectangle([28, 28, W - 28, H - 28], outline=(212, 175, 55), width=1)
d.rectangle([34, 34, W - 34, H - 34], outline=(170, 130, 32), width=1)

def center(text, font, y, fill):
    bbox = d.textbbox((0, 0), text, font=font)
    w = bbox[2] - bbox[0]
    d.text(((W - w) / 2 - bbox[0], y), text, font=font, fill=fill)

GOLD = (212, 175, 55)
LUM = (245, 224, 163)
IVORY = (244, 241, 234)
PEWTER = (154, 149, 140)

center("DIAMOND JUBILEE · HIDDEN COVE RESORT", mono, 92, PEWTER)
center("YOU ARE CORDIALLY INVITED", mono_b, 142, LUM)
center("60TH", cinzel, 196, GOLD)
cinzel40 = ImageFont.truetype(fetch_font(u[("Cinzel Decorative", "normal", "700")]), 40)
center("BIRTHDAY CELEBRATION", cinzel40, 340, IVORY)

serif_i = ImageFont.truetype(fetch_font(u[("Cormorant Garamond", "italic", "500")]), 48)
center("Engr. Librado Elnas", serif_i, 420, IVORY)

center("01 · 14 · 2027 — 12:00 PM PHT — BALENO, MASBATE", mono, 508, PEWTER)

# diamond divider
cx, cy = W / 2, 400
d.polygon([(cx, cy - 7), (cx + 7, cy), (cx, cy + 7), (cx - 7, cy)], outline=GOLD)
d.line([(cx - 120, cy), (cx - 18, cy)], fill=(170, 130, 32))
d.line([(cx + 18, cy), (cx + 120, cy)], fill=(170, 130, 32))

# soft gold glow vignette
glow = Image.new("L", (W, H), 0)
gd = ImageDraw.Draw(glow)
gd.ellipse([W / 2 - 420, 110, W / 2 + 420, 560], fill=30)
glow = glow.filter(ImageFilter.GaussianBlur(90))
gold_layer = Image.new("RGB", (W, H), (212, 175, 55))
img = Image.composite(Image.blend(img, gold_layer, 0.10), img, glow)

img.save(OUT, "JPEG", quality=90)
print("saved", OUT)
