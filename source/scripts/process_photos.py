#!/usr/bin/env python3
"""
LE1-LE7 photo pipeline for the Librado @ 60 site.

1. Builds a labeled contact sheet at /tmp/contact.jpg so compositions can be
   verified before choosing object-position crops.
2. Writes optimized copies into public/photos/ (resize only + JPEG re-encode;
   no filters, no retouching, aspect ratios untouched).
"""
from PIL import Image, ImageOps, ImageDraw, ImageFont
import os
import shutil

SRC = "/home/z/my-project/upload"
OUT = "/home/z/my-project/public/photos"
SHEET = "/tmp/contact.jpg"
os.makedirs(OUT, exist_ok=True)

# filename -> (output name, max long edge, jpeg quality)
PLAN = {
    "le1.jpeg": ("chapter-1-foundation.jpg", 1200, 85),
    "le2.png": ("chapter-2-drafting-years.jpg", 1509, 82),
    "le3.jpg": ("chapter-3-building-future.jpg", 1200, 85),
    "le4.png": ("chapter-4-family-foundations.jpg", 1300, 82),
    "le5.png": ("chapter-5-legacy-progress.jpg", 1300, 82),
    "le6.png": ("chapter-6-diamond.jpg", 1300, 85),
    "le7.png": ("venue-hidden-cove.jpg", 1600, 84),
}

# le6 also serves as the closing portrait (same processed file, two roles)
DUPES = {
    "chapter-6-diamond.jpg": ["closing-portrait.jpg"],
}

report = []
thumbs = []
for src_name, (out_name, max_edge, q) in PLAN.items():
    im = Image.open(os.path.join(SRC, src_name))
    im = ImageOps.exif_transpose(im).convert("RGB")
    orig = im.size
    # resize (only downscale, never upscale), keep aspect ratio
    w, h = im.size
    scale = min(1.0, max_edge / max(w, h))
    if scale < 1.0:
        im = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
    out_path = os.path.join(OUT, out_name)
    im.save(out_path, "JPEG", quality=q, optimize=True, progressive=True)
    for dup in DUPES.get(out_name, []):
        shutil.copyfile(out_path, os.path.join(OUT, dup))
        report.append(f"  copy -> {dup}")
    kb = os.path.getsize(out_path) / 1024
    report.append(f"{src_name} {orig} -> {out_name} {im.size} {kb:.0f}KB")
    # thumbnail for the contact sheet
    t = im.copy()
    t.thumbnail((320, 320))
    thumbs.append((src_name, t))

# ---- contact sheet: 2 columns ----
cols, pad, label_h = 2, 16, 26
tw = max(t.size[0] for _, t in thumbs)
th = max(t.size[1] for _, t in thumbs)
rows = (len(thumbs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (tw + pad) + pad, rows * (th + label_h + pad) + pad), (24, 24, 28))
draw = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
except Exception:
    font = ImageFont.load_default()
for i, (name, t) in enumerate(thumbs):
    r, c = divmod(i, cols)
    x = pad + c * (tw + pad)
    y = pad + r * (th + label_h + pad)
    draw.text((x, y), name, fill=(240, 220, 160), font=font)
    sheet.paste(t, (x, y + label_h))
sheet.save(SHEET, "JPEG", quality=80)

print("\n".join(report))
print("sheet:", SHEET, sheet.size)
