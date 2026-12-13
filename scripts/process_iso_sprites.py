#!/usr/bin/env python3
"""
Reusable Isometric Sprite Processor (Pure Pillow, Zero External Dependencies)
- Border-seeded chroma flood-fill removal (magenta / green / white / black / auto)
- 2-pass anti-aliased edge despill & fringe cleanup (zero haloing on dark stone or water)
- Optional interior magenta-pocket cleanup (e.g., gaps between legs/wings/gantries)
- Tight-crop + LANCZOS resize + PNG & compact WebP export + base64 Data URI manifest
- High-res checkerboard QA Contact Sheet generator for visual inspection
"""

import argparse
import base64
import collections
import io
import json
import math
import os
import sys
from PIL import Image, ImageDraw, ImageFont


def sample_corner_bg(img):
    """Estimate background RGB from a 6x6 patch at all 4 corners."""
    px = img.load()
    w, h = img.size
    rs, gs, bs = [], [], []
    coords = []
    for cy in (2, 4, h - 5, h - 3):
        for cx in (2, 4, w - 5, w - 3):
            if 0 <= cx < w and 0 <= cy < h:
                coords.append((cx, cy))
    for cx, cy in coords:
        r, g, b = px[cx, cy][:3]
        rs.append(r)
        gs.append(g)
        bs.append(b)
    rs.sort()
    gs.sort()
    bs.sort()
    mid = len(rs) // 2
    return (rs[mid], gs[mid], bs[mid])


def detect_bg_mode(bg_rgb):
    r, g, b = bg_rgb
    if r > 150 and b > 150 and g < 110 and (min(r, b) - g) > 65:
        return "magenta"
    if g > 150 and r < 110 and b < 110 and (g - max(r, b)) > 65:
        return "green"
    if r > 225 and g > 225 and b > 225:
        return "white"
    if r < 24 and g < 24 and b < 24:
        return "black"
    return "flat"


def is_bg_pixel(r, g, b, bg_rgb, mode, tol):
    dr = r - bg_rgb[0]
    dg = g - bg_rgb[1]
    db = b - bg_rgb[2]
    dist = math.sqrt(dr * dr + dg * dg + db * db)
    if dist <= tol:
        return True
    if mode == "magenta":
        # Magenta dominance even when slightly shaded/compressed by image gen
        mag_strength = min(r, b) - g
        if mag_strength > 58 and abs(r - b) < 80 and r > 115 and b > 115:
            return True
    elif mode == "green":
        grn_strength = g - max(r, b)
        if grn_strength > 58 and g > 115:
            return True
    elif mode == "black":
        if r < 22 and g < 22 and b < 22:
            return True
    return False


def is_strong_chroma_hole(r, g, b, bg_rgb, mode):
    """Detect enclosed pockets of pure chroma background (between legs, gantry struts, etc.)."""
    if mode == "magenta":
        mag = min(r, b) - g
        return mag > 78 and abs(r - b) < 55 and r > 155 and b > 155 and g < 95
    if mode == "green":
        grn = g - max(r, b)
        return grn > 85 and g > 165 and r < 90 and b < 90
    return False


def remove_background_and_defringe(img, mode="auto", tol=68.0, remove_holes=True):
    """Remove exterior chroma background via BFS flood fill + 2-pass edge despill."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    bg_rgb = sample_corner_bg(rgba)
    eff_mode = detect_bg_mode(bg_rgb) if mode == "auto" else mode

    # 1) Border-seeded BFS flood fill
    bg_mask = bytearray(w * h)
    q = collections.deque()

    def try_seed(x, y):
        idx = y * w + x
        if bg_mask[idx]:
            return
        r, g, b, a = px[x, y]
        if a < 10 or is_bg_pixel(r, g, b, bg_rgb, eff_mode, tol):
            bg_mask[idx] = 1
            q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not bg_mask[nidx]:
                    r, g, b, a = px[nx, ny]
                    if a < 10 or is_bg_pixel(r, g, b, bg_rgb, eff_mode, tol):
                        bg_mask[nidx] = 1
                        q.append((nx, ny))

    # 2) Optionally remove enclosed pure chroma pockets (between legs, wings, crane struts)
    if remove_holes and eff_mode in ("magenta", "green"):
        hole_q = collections.deque()
        for y in range(1, h - 1):
            row = y * w
            for x in range(1, w - 1):
                idx = row + x
                if not bg_mask[idx]:
                    r, g, b, a = px[x, y]
                    if is_strong_chroma_hole(r, g, b, bg_rgb, eff_mode):
                        bg_mask[idx] = 1
                        hole_q.append((x, y))
        # Expand each detected chroma pocket out to its soft anti-aliased border
        while hole_q:
            x, y = hole_q.popleft()
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= nx < w and 0 <= ny < h:
                    nidx = ny * w + nx
                    if not bg_mask[nidx]:
                        r, g, b, a = px[nx, ny]
                        if is_bg_pixel(r, g, b, bg_rgb, eff_mode, tol * 0.92):
                            bg_mask[nidx] = 1
                            hole_q.append((nx, ny))

    # Zero out background pixels
    for y in range(h):
        row = y * w
        for x in range(w):
            if bg_mask[row + x]:
                px[x, y] = (0, 0, 0, 0)

    # 3) 2-ring anti-aliased edge despill & alpha feathering
    # Find ring-1 and ring-2 boundary pixels adjacent to transparency
    ring1 = []
    ring1_set = set()
    for y in range(h):
        row = y * w
        for x in range(w):
            idx = row + x
            if bg_mask[idx]:
                continue
            adj_bg = False
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= nx < w and 0 <= ny < h and bg_mask[ny * w + nx]:
                    adj_bg = True
                    break
            if adj_bg:
                ring1.append((x, y))
                ring1_set.add(idx)

    ring2 = []
    for x, y in ring1:
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not bg_mask[nidx] and nidx not in ring1_set:
                    ring2.append((nx, ny))
                    ring1_set.add(nidx)

    def despill_pixel(x, y, strength):
        r, g, b, a = px[x, y]
        if a == 0:
            return
        if eff_mode == "magenta":
            mag = min(r, b) - g
            if mag > 12:
                # Pull excess magenta spill down toward green/neutral neighbor
                reduce = int(mag * strength)
                nr = max(0, r - reduce)
                nb = max(0, b - reduce)
                # Slightly reduce alpha on strong outer-edge fringe pixels
                na = a
                if strength >= 0.85 and mag > 32:
                    na = max(0, int(a * max(0.0, 1.0 - (mag - 24) / 72.0)))
                px[x, y] = (nr, g, nb, na)
        elif eff_mode == "green":
            grn = g - max(r, b)
            if grn > 12:
                reduce = int(grn * strength)
                ng = max(0, g - reduce)
                na = a
                if strength >= 0.85 and grn > 32:
                    na = max(0, int(a * max(0.0, 1.0 - (grn - 24) / 72.0)))
                px[x, y] = (r, ng, b, na)
        elif eff_mode == "white":
            luma = (r + g + b) / 3.0
            if luma > 205 and strength >= 0.85:
                na = max(0, int(a * max(0.0, (245.0 - luma) / 55.0)))
                px[x, y] = (int(r * 0.85), int(g * 0.85), int(b * 0.85), na)

    for x, y in ring1:
        despill_pixel(x, y, 0.96)
    for x, y in ring2:
        despill_pixel(x, y, 0.55)

    # 4) Drop tiny isolated 1-2px dust specks left floating after chroma removal
    for x, y in ring1:
        if px[x, y][3] == 0:
            continue
        opaque_nb = 0
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0:
                    continue
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] > 40:
                    opaque_nb += 1
        if opaque_nb <= 1:
            px[x, y] = (0, 0, 0, 0)

    return rgba, eff_mode, bg_rgb


def tight_crop_and_resize(rgba, max_size=160, pad=2, target_w=None, target_h=None):
    """Tightly crop to non-transparent bbox and smoothly downscale."""
    alpha = rgba.getchannel("A")
    # Threshold alpha > 16 for tight bbox so faint dust doesn't bloat frame
    mask = alpha.point(lambda p: 255 if p > 16 else 0)
    bbox = mask.getbbox()
    if bbox is None:
        return rgba
    x0, y0, x1, y1 = bbox
    w, h = rgba.size
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(w, x1 + pad)
    y1 = min(h, y1 + pad)
    cropped = rgba.crop((x0, y0, x1, y1))

    cw, ch = cropped.size
    if target_w and target_h:
        return cropped.resize((target_w, target_h), Image.Resampling.LANCZOS)
    if max_size and max(cw, ch) > max_size:
        scale = max_size / float(max(cw, ch))
        nw = max(8, int(round(cw * scale)))
        nh = max(8, int(round(ch * scale)))
        return cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    return cropped


def make_contact_sheet(entries, sheet_path, title="Isometric Sprite QA Contact Sheet", cols=5):
    """Render a high-contrast checkerboard QA sheet to verify zero alpha halos & scale."""
    if not entries:
        return
    cell_w = 210
    cell_h = 225
    header_h = 46
    rows = math.ceil(len(entries) / cols)
    sheet_w = cols * cell_w
    sheet_h = header_h + rows * cell_h

    sheet = Image.new("RGBA", (sheet_w, sheet_h), (14, 17, 24, 255))
    draw = ImageDraw.Draw(sheet)

    try:
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
        font_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 11)
        font_meta = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 10)
    except Exception:
        font_title = ImageFont.load_default()
        font_lbl = font_title
        font_meta = font_title

    draw.rectangle([0, 0, sheet_w, header_h], fill=(20, 24, 34, 255))
    draw.text((14, 13), title, fill=(250, 204, 21, 255), font=font_title)

    for idx, ent in enumerate(entries):
        col = idx % cols
        row = idx // cols
        ox = col * cell_w
        oy = header_h + row * cell_h

        # Checkerboard preview box (dark/mid slate to catch both bright & magenta halos)
        box_x0, box_y0 = ox + 10, oy + 8
        box_w, box_h = cell_w - 20, cell_h - 48
        sq = 12
        for cy in range(0, box_h, sq):
            for cx in range(0, box_w, sq):
                is_light = ((cx // sq) + (cy // sq)) % 2 == 0
                c = (38, 44, 56, 255) if is_light else (22, 26, 35, 255)
                draw.rectangle(
                    [box_x0 + cx, box_y0 + cy, min(box_x0 + box_w, box_x0 + cx + sq), min(box_y0 + box_h, box_y0 + cy + sq)],
                    fill=c,
                )
        draw.rectangle([box_x0, box_y0, box_x0 + box_w, box_y0 + box_h], outline=(71, 85, 105, 255), width=1)

        im = ent["image"]
        iw, ih = im.size
        fit = min((box_w - 14) / max(1, iw), (box_h - 14) / max(1, ih), 1.45)
        dw = max(4, int(round(iw * fit)))
        dh = max(4, int(round(ih * fit)))
        preview = im.resize((dw, dh), Image.Resampling.LANCZOS)
        px_x = box_x0 + (box_w - dw) // 2
        px_y = box_y0 + (box_h - dh) // 2
        sheet.alpha_composite(preview, (px_x, px_y))

        # Anchor crosshair marker
        ax = px_x + int(dw * ent["anchorX"])
        ay = px_y + int(dh * ent["anchorY"])
        draw.line([(ax - 5, ay), (ax + 5, ay)], fill=(250, 204, 21, 210), width=1)
        draw.line([(ax, ay - 5), (ax, ay + 5)], fill=(250, 204, 21, 210), width=1)

        draw.text((ox + 12, oy + cell_h - 34), ent["id"], fill=(241, 245, 249, 255), font=font_lbl)
        meta = f"{iw}x{ih}px | {ent['webpBytes'] / 1024:.1f} KB | {ent['bgMode']}"
        draw.text((ox + 12, oy + cell_h - 19), meta, fill=(148, 163, 184, 255), font=font_meta)

    os.makedirs(os.path.dirname(os.path.abspath(sheet_path)), exist_ok=True)
    sheet.convert("RGB").save(sheet_path, "PNG")


def process_batch(config_path):
    with open(config_path, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    out_dir = cfg["outputDir"]
    os.makedirs(out_dir, exist_ok=True)
    webp_quality = int(cfg.get("webpQuality", 84))
    manifest_out = cfg.get("manifestPath")
    sheet_out = cfg.get("contactSheetPath")
    sheet_title = cfg.get("contactSheetTitle", "Sprite QA Contact Sheet")
    sheet_cols = int(cfg.get("contactSheetCols", 5))

    manifest = {}
    sheet_entries = []

    for spec in cfg["sprites"]:
        sid = spec["id"]
        src = spec["src"]
        if not os.path.exists(src):
            raise FileNotFoundError(f"Missing source image for '{sid}': {src}")

        raw = Image.open(src)
        skip_key = bool(spec.get("skipChroma", False))
        mode = spec.get("bgMode", "auto")
        tol = float(spec.get("tolerance", 68.0))
        remove_holes = bool(spec.get("removeHoles", True))
        max_size = spec.get("maxSize", 160)
        target_w = spec.get("targetW")
        target_h = spec.get("targetH")
        anchor_x = float(spec.get("anchorX", 0.5))
        anchor_y = float(spec.get("anchorY", 0.88))

        if skip_key:
            cleaned = raw.convert("RGBA")
            eff_mode = "opaque"
        else:
            cleaned, eff_mode, _ = remove_background_and_defringe(
                raw, mode=mode, tol=tol, remove_holes=remove_holes
            )

        # Optional diamond mask for isometric floor tiles
        if spec.get("isoDiamondMask", False):
            w_t = target_w or 128
            h_t = target_h or 64
            cleaned = cleaned.resize((w_t, h_t), Image.Resampling.LANCZOS)
            mask = Image.new("L", (w_t, h_t), 0)
            mdraw = ImageDraw.Draw(mask)
            mdraw.polygon(
                [(w_t / 2.0, 0), (w_t - 1, h_t / 2.0), (w_t / 2.0, h_t - 1), (0, h_t / 2.0)],
                fill=255,
            )
            cleaned.putalpha(mask)
        else:
            cleaned = tight_crop_and_resize(
                cleaned, max_size=max_size, pad=2, target_w=target_w, target_h=target_h
            )

        png_path = os.path.join(out_dir, f"{sid}.png")
        webp_path = os.path.join(out_dir, f"{sid}.webp")
        cleaned.save(png_path, "PNG", optimize=True)

        buf = io.BytesIO()
        cleaned.save(buf, "WEBP", quality=webp_quality, method=6)
        webp_bytes = buf.getvalue()
        with open(webp_path, "wb") as wf:
            wf.write(webp_bytes)

        b64 = base64.b64encode(webp_bytes).decode("ascii")
        manifest[sid] = {
            "id": sid,
            "file": f"{sid}.webp",
            "pngFile": f"{sid}.png",
            "width": cleaned.size[0],
            "height": cleaned.size[1],
            "anchorX": anchor_x,
            "anchorY": anchor_y,
            "bytes": len(webp_bytes),
            "dataUri": f"data:image/webp;base64,{b64}",
        }
        sheet_entries.append({
            "id": sid,
            "image": cleaned,
            "anchorX": anchor_x,
            "anchorY": anchor_y,
            "webpBytes": len(webp_bytes),
            "bgMode": eff_mode,
        })
        print(f"  [OK] {sid:22s} -> {cleaned.size[0]:3d}x{cleaned.size[1]:3d}px | {len(webp_bytes)/1024:5.1f} KB ({eff_mode})")

    if manifest_out:
        os.makedirs(os.path.dirname(os.path.abspath(manifest_out)), exist_ok=True)
        with open(manifest_out, "w", encoding="utf-8") as mf:
            json.dump(manifest, mf, indent=2)
        print(f"Manifest written: {manifest_out} ({len(manifest)} sprites)")

    if sheet_out:
        make_contact_sheet(sheet_entries, sheet_out, title=sheet_title, cols=sheet_cols)
        print(f"Contact sheet written: {sheet_out}")


def main():
    parser = argparse.ArgumentParser(description="Process isometric sprites with chroma removal & contact sheet QA.")
    parser.add_argument("config", help="Path to JSON batch configuration file.")
    args = parser.parse_args()
    process_batch(args.config)


if __name__ == "__main__":
    main()
