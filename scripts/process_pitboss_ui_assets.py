#!/usr/bin/env python3
"""Optimize bespoke Pit Boss CIC artwork and textures into public/assets/pitboss/."""
import glob
import os
from PIL import Image, ImageDraw

ART_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/80f38925-de57-4a93-80c7-faf92272980b"
OUT_DIR = "/home/antigravity/CitrousRapture/coronado-cowboys/public/assets/pitboss"
os.makedirs(OUT_DIR, exist_ok=True)


def latest_generated(prefix):
    matches = sorted(glob.glob(os.path.join(ART_DIR, f"{prefix}_*.jpg")))
    if not matches:
        matches = sorted(glob.glob(os.path.join(ART_DIR, f"{prefix}_*.png")))
    if not matches:
        raise FileNotFoundError(f"No generated image found for {prefix}")
    return matches[-1]


def save_webp(src_path, out_name, size, quality=83):
    im = Image.open(src_path).convert("RGB")
    tw, th = size
    sw, sh = im.size
    target_ar = tw / th
    src_ar = sw / sh
    if src_ar > target_ar:
        nw = int(sh * target_ar)
        left = (sw - nw) // 2
        im = im.crop((left, 0, left + nw, sh))
    else:
        nh = int(sw / target_ar)
        top = (sh - nh) // 2
        im = im.crop((0, top, sw, top + nh))
    im = im.resize((tw, th), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUT_DIR, out_name)
    im.save(out_path, "WEBP", quality=quality, method=6)
    return out_path, im


def main():
    specs = [
        ("pb_op01_giuk_gap", "pb_op01_giuk_gap.webp", (800, 450), 84),
        ("pb_op02_red_squall", "pb_op02_red_squall.webp", (800, 450), 84),
        ("pb_op03_north_cape", "pb_op03_north_cape.webp", (800, 450), 84),
        ("pb_cic_bulkhead", "pb_cic_bulkhead.webp", (1200, 340), 82),
        ("pb_cic_console_panel", "pb_cic_console_panel.webp", (1024, 576), 82),
    ]
    outputs = []
    for prefix, fname, size, q in specs:
        p, im = save_webp(latest_generated(prefix), fname, size, q)
        outputs.append((fname, p, im))

    cell_w, cell_h = 440, 260
    cols, rows = 3, 2
    sheet = Image.new("RGB", (cols * cell_w + 40, rows * cell_h + 40), (8, 13, 24))
    draw = ImageDraw.Draw(sheet)
    for idx, (fname, fpath, im) in enumerate(outputs):
        r, c = divmod(idx, cols)
        x0 = 20 + c * cell_w
        y0 = 20 + r * cell_h
        draw.rectangle([x0 + 4, y0 + 4, x0 + cell_w - 8, y0 + cell_h - 8], fill=(12, 20, 34), outline=(217, 179, 108))
        preview = im.copy()
        preview.thumbnail((cell_w - 28, cell_h - 46), Image.Resampling.LANCZOS)
        px = x0 + (cell_w - preview.width) // 2
        py = y0 + 14 + (cell_h - 46 - preview.height) // 2
        sheet.paste(preview, (px, py))
        kb = os.path.getsize(fpath) / 1024.0
        draw.text((x0 + 14, y0 + cell_h - 28), f"{fname} ({kb:.0f} KB)", fill=(254, 240, 138))

    sheet_path = os.path.join(ART_DIR, "qa_pitboss_ui_assets_sheet.png")
    sheet.save(sheet_path)
    print(f"SAVED {sheet_path}")
    for fname, fpath, _ in outputs:
        print(f"  {fname}: {os.path.getsize(fpath) / 1024.0:.1f} KB")


if __name__ == "__main__":
    main()
