#!/usr/bin/env python3
"""Optimize bespoke Pit & Main Menu UI artwork and chroma-key the Squadron Crest."""
import glob
import os
from collections import deque
from PIL import Image, ImageDraw, ImageFilter

ART_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/80f38925-de57-4a93-80c7-faf92272980b"
OUT_DIR = "/home/antigravity/CitrousRapture/coronado-cowboys/public/assets/pit"
os.makedirs(OUT_DIR, exist_ok=True)


def latest_generated(prefix):
    matches = sorted(glob.glob(os.path.join(ART_DIR, f"{prefix}_*.jpg")))
    if not matches:
        matches = sorted(glob.glob(os.path.join(ART_DIR, f"{prefix}_*.png")))
    if not matches:
        raise FileNotFoundError(f"No generated image found for {prefix}")
    return matches[-1]


def chroma_key_magenta(im: Image.Image) -> Image.Image:
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    def mag_score(r, g, b):
        # High magenta when both R and B strongly exceed G
        return min(r, b) - g

    # Flood-fill exterior magenta region from all 4 borders
    visited = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))

    bg_mask = [[False] * w for _ in range(h)]
    while q:
        x, y = q.popleft()
        if x < 0 or x >= w or y < 0 or y >= h or visited[y][x]:
            continue
        visited[y][x] = True
        r, g, b, _ = px[x, y]
        if mag_score(r, g, b) > 55 and r > 110 and b > 110:
            bg_mask[y][x] = True
            q.append((x + 1, y))
            q.append((x - 1, y))
            q.append((x, y + 1))
            q.append((x, y - 1))

    # Build clean alpha & despill magenta fringe on boundary pixels
    for y in range(h):
        for x in range(w):
            r, g, b, _ = px[x, y]
            if bg_mask[y][x]:
                px[x, y] = (0, 0, 0, 0)
            else:
                # Check if near background for soft edge + magenta despill
                near_bg = False
                for dy in (-2, -1, 0, 1, 2):
                    ny = y + dy
                    if 0 <= ny < h:
                        for dx in (-2, -1, 0, 1, 2):
                            nx = x + dx
                            if 0 <= nx < w and bg_mask[ny][nx]:
                                near_bg = True
                                break
                    if near_bg:
                        break
                if near_bg:
                    ms = mag_score(r, g, b)
                    if ms > 24:
                        alpha = max(0, min(255, int(255 * (1.0 - (ms - 24) / 70.0))))
                        # Despill: clamp R and B toward G on semi-transparent edges
                        new_r = min(r, g + 26)
                        new_b = min(b, g + 22)
                        px[x, y] = (new_r, g, new_b, alpha)
                    elif ms > 8:
                        new_r = max(0, r - int(ms * 0.55))
                        new_b = max(0, b - int(ms * 0.65))
                        px[x, y] = (new_r, g, new_b, 255)

    # Tight crop to non-transparent bounding box with slight breathing padding
    bbox = rgba.getbbox()
    if bbox:
        pad = 12
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        rgba = rgba.crop((x0, y0, x1, y1))

    # Fit cleanly inside 420x280 preserving aspect ratio
    rgba.thumbnail((420, 420), Image.Resampling.LANCZOS)
    return rgba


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
    outputs = []

    crest_src = latest_generated("ui_squadron_crest")
    crest_rgba = chroma_key_magenta(Image.open(crest_src))
    crest_out = os.path.join(OUT_DIR, "ui_squadron_crest.png")
    crest_rgba.save(crest_out, "PNG", optimize=True)
    outputs.append(("ui_squadron_crest.png", crest_out, crest_rgba))

    specs = [
        ("ui_main_hero_banner", "ui_main_hero_banner.webp", (1280, 720), 84),
        ("ui_mode_pit_art", "ui_mode_pit_art.webp", (960, 540), 84),
        ("ui_pit_hub_header_bg", "ui_pit_hub_header_bg.webp", (1200, 460), 82),
        ("ui_dust_forge_console", "ui_dust_forge_console.webp", (1120, 630), 82),
        ("ui_arena_deck_banner", "ui_arena_deck_banner.webp", (1120, 630), 82),
        ("ui_mint_stage_bg", "ui_mint_stage_bg.webp", (960, 720), 84),
    ]
    for prefix, fname, size, q in specs:
        p, im = save_webp(latest_generated(prefix), fname, size, q)
        outputs.append((fname, p, im))

    # Build verification contact sheet
    cell_w, cell_h = 440, 260
    cols = 3
    rows = 3
    sheet = Image.new("RGB", (cols * cell_w + 40, rows * cell_h + 60), (9, 14, 26))
    draw = ImageDraw.Draw(sheet)
    for idx, (fname, fpath, im) in enumerate(outputs):
        r, c = divmod(idx, cols)
        x0 = 20 + c * cell_w
        y0 = 20 + r * cell_h
        draw.rectangle([x0 + 4, y0 + 4, x0 + cell_w - 8, y0 + cell_h - 8], fill=(13, 21, 38), outline=(217, 179, 108))
        preview = im.copy()
        preview.thumbnail((cell_w - 28, cell_h - 46), Image.Resampling.LANCZOS)
        px = x0 + (cell_w - preview.width) // 2
        py = y0 + 14 + (cell_h - 46 - preview.height) // 2
        if preview.mode == "RGBA":
            sheet.paste(preview, (px, py), preview)
        else:
            sheet.paste(preview, (px, py))
        kb = os.path.getsize(fpath) / 1024.0
        draw.text((x0 + 14, y0 + cell_h - 28), f"{fname} ({kb:.0f} KB)", fill=(254, 240, 138))

    sheet_path = os.path.join(ART_DIR, "qa_pit_ui_assets_sheet.png")
    sheet.save(sheet_path)
    print(f"SAVED {sheet_path}")
    for fname, fpath, _ in outputs:
        print(f"  {fname}: {os.path.getsize(fpath) / 1024.0:.1f} KB")


if __name__ == "__main__":
    main()
