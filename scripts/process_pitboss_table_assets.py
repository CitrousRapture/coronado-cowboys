#!/usr/bin/env python3
"""Batch-optimize bespoke 2002-era Naval War Table textures and transparent FX sprites
into public/assets/pitboss/table/ and export a labeled 4x2 QA contact sheet.
"""

import argparse
import glob
import math
import os
import statistics
from PIL import Image, ImageDraw

SEARCH_DIRS = [
    "/home/antigravity/.gemini/jetski/brain/a92ebdc8b625af4f8385e45074d81495",
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/80f38925-de57-4a93-80c7-faf92272980b",
    "/home/antigravity/.gemini/jetski/brain/4b5d8453bab337b8cc390f09112d6baf",
]
OUT_DIR = "/home/antigravity/CitrousRapture/coronado-cowboys/public/assets/pitboss/table"
QA_SHEET_PATH = (
    "/home/antigravity/.gemini/jetski/brain/"
    "v1/default/jetski_remote_agents_3p_devbox/"
    "80f38925-de57-4a93-80c7-faf92272980b/qa_pb_table_assets_sheet.png"
)
WT2_QA_SHEET_PATH = (
    "/home/antigravity/.gemini/jetski/brain/"
    "v1/default/jetski_remote_agents_3p_devbox/"
    "80f38925-de57-4a93-80c7-faf92272980b/qa_pb_wt2_assets_sheet.png"
)

TARGET_SIZE = 512
SAFE_PAD_RATIO = 0.08  # 8% safe padding on each side


def find_latest_source(prefix: str) -> str:
    matches = []
    for d in SEARCH_DIRS:
        if not os.path.isdir(d):
            continue
        matches.extend(glob.glob(os.path.join(d, f"{prefix}_*.jpg")))
        matches.extend(glob.glob(os.path.join(d, f"{prefix}_*.png")))
    if not matches:
        raise FileNotFoundError(f"No generated artifact found for prefix '{prefix}'")
    matches.sort(key=lambda p: os.path.getmtime(p))
    return matches[-1]


def sample_corner_median(im: Image.Image, patch: int = 16) -> tuple[float, float, float]:
    w, h = im.size
    px = im.load()
    rs, gs, bs = [], [], []
    coords = [
        (0, 0),
        (w - patch, 0),
        (0, h - patch),
        (w - patch, h - patch),
    ]
    for ox, oy in coords:
        for y in range(oy, oy + patch, 2):
            for x in range(ox, ox + patch, 2):
                r, g, b = px[x, y]
                rs.append(r)
                gs.append(g)
                bs.append(b)
    return (
        float(statistics.median(rs)),
        float(statistics.median(gs)),
        float(statistics.median(bs)),
    )


def save_opaque_webp(
    src_path: str, out_name: str, size: int = TARGET_SIZE, quality: int = 86
) -> tuple[str, Image.Image]:
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    im = im.crop((left, top, left + side, top + side))
    im = im.resize((size, size), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUT_DIR, out_name)
    im.save(out_path, "WEBP", quality=quality, method=6)
    return out_path, im


def save_opaque_rect_webp(
    src_path: str,
    out_name: str,
    target_w: int,
    target_h: int,
    quality: int = 86,
    top_trim_ratio: float = 0.0,
    bottom_trim_ratio: float = 0.0,
) -> tuple[str, Image.Image]:
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    top = int(round(h * top_trim_ratio))
    bottom = h - int(round(h * bottom_trim_ratio))
    if bottom > top:
        im = im.crop((0, top, w, bottom))
    im = im.resize((target_w, target_h), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUT_DIR, out_name)
    im.save(out_path, "WEBP", quality=quality, method=6)
    return out_path, im


def chroma_key_magenta(
    im: Image.Image,
    profile: str = "cloud_cool",
    beta_lo: float = 0.035,
    beta_hi: float = 0.935,
) -> Image.Image:
    """Linear chroma-key unmixing + profile-tuned magenta/periwinkle edge despill.

    Profiles:
      - 'water': seafoam-cyan and white water plume (F_r <= F_g ~= F_b). Uses blue-weighted
        magenta estimation and eliminates periwinkle rim cast on the splash base.
      - 'cloud_cool': North Atlantic slate-indigo and white storm cloud (F_r <= F_g <= F_b).
      - 'cloud_warm': golden-hour ivory/amber tops and sea-blue shadows (min(F_r, F_b) <= F_g).
    """
    rgb = im.convert("RGB")
    w, h = rgb.size
    br, bg, bb = sample_corner_median(rgb)
    bg_min = min(br, bb)
    bg_mag_min = max(1.0, bg_min - bg)
    bg_mag_water = max(1.0, (0.20 * br + 0.80 * bb) - bg)
    bg_mag_cool = max(1.0, (0.65 * bg_min + 0.35 * max(br, bb)) - bg)

    raw = rgb.tobytes()
    out = bytearray(w * h * 4)
    inv_span = 1.0 / max(1e-6, (beta_hi - beta_lo))

    for i in range(0, len(raw), 3):
        r = raw[i]
        g = raw[i + 1]
        b = raw[i + 2]
        j = (i // 3) * 4

        min_rb = r if r < b else b
        max_rb = r if r > b else b
        m_min = min_rb - g

        # Estimate background fraction cleanly without cutting into cool-blue interiors
        if m_min <= 0:
            beta_raw = 0.0
        elif profile == "water":
            # Smoothly blend from min_rb to (0.2*r + 0.8*b) once magenta is confirmed,
            # compensating for cyan water's F_r < F_g so alpha is never overestimated.
            t = m_min / 18.0
            if t > 1.0:
                t = 1.0
            m_w = ((0.20 * r + 0.80 * b) - g) / bg_mag_water
            beta_raw = (m_min / bg_mag_min) * (1.0 - t) + m_w * t
        elif profile == "cloud_cool":
            t = m_min / 20.0
            if t > 1.0:
                t = 1.0
            m_c = ((0.65 * min_rb + 0.35 * max_rb) - g) / bg_mag_cool
            beta_raw = (m_min / bg_mag_min) * (1.0 - t) + m_c * t
        else:
            beta_raw = m_min / bg_mag_min

        if beta_raw >= beta_hi:
            out[j] = 0
            out[j + 1] = 0
            out[j + 2] = 0
            out[j + 3] = 0
            continue

        if beta_raw <= beta_lo:
            alpha = 1.0
            fr = float(r)
            fg = float(g)
            fb = float(b)
            # Clean subtle pink/lavender bounce light along the opaque boundary
            if m_min > 0:
                fr -= m_min
                fb -= m_min
                fg += m_min * 0.30
            if profile == "water" and fr > fg - 1.0 and fb > fg + 8.0:
                # Eliminate subtle periwinkle cast on outer water foam rim
                shift = min(fr - fg + 6.0, (fb - fg) * 0.55)
                if shift > 0:
                    fg += shift * 0.55
                    fr -= shift * 0.45
            elif profile == "brass" and m_min > 0:
                # Tarnished brass/bronze has warm R>=G>=B; never allow violet/magenta bounce
                max_b = fg * 0.85
                if fb > max_b:
                    fb = max_b
        else:
            beta = (beta_raw - beta_lo) * inv_span
            if beta > 0.76:
                u = (beta - 0.76) / 0.24
                beta = 0.76 + 0.24 * (u * u * (3.0 - 2.0 * u))
            alpha = 1.0 - beta
            if alpha <= 0.012:
                out[j] = 0
                out[j + 1] = 0
                out[j + 2] = 0
                out[j + 3] = 0
                continue

            # Exact linear foreground unmixing: F = (C - (1 - alpha) * B) / alpha
            bg_contrib = 1.0 - alpha
            denom = alpha if alpha > 0.12 else 0.12
            fr = (r - bg_contrib * br) / denom
            fg = (g - bg_contrib * bg) / denom
            fb = (b - bg_contrib * bb) / denom

            fr = 0.0 if fr < 0.0 else (255.0 if fr > 255.0 else fr)
            fg = 0.0 if fg < 0.0 else (255.0 if fg > 255.0 else fg)
            fb = 0.0 if fb < 0.0 else (255.0 if fb > 255.0 else fb)

            # Secondary magenta despill
            fmin_rb = fr if fr < fb else fb
            if fmin_rb > fg:
                excess = fmin_rb - fg
                fr -= excess
                fb -= excess
                fg += excess * 0.30

            # Profile-specific anti-periwinkle/anti-magenta cleanup on semi-transparent edges
            if profile == "water":
                # Seafoam spray edges should have F_r <= F_g <= F_b (cool cyan-white, never violet)
                if fb > fg + 4.0 and fr >= fg - 4.0:
                    mid_gb = 0.55 * fg + 0.45 * fb
                    fg = max(fg, mid_gb)
                    if fr > fg - 4.0:
                        fr = max(0.0, fg - min(12.0, (fb - fg) * 0.6 + 4.0))
            elif profile == "cloud_cool":
                # Cool slate storm edges should never skew red-violet (F_r <= F_g when blue-shaded)
                if fb > fg + 8.0 and fr > fg - 6.0:
                    excess_r = min(fr - (fg - 6.0), (fb - fg) * 0.42)
                    fr -= excess_r
                    fg += excess_r * 0.25
            elif profile == "brass":
                # Outer tarnished brass bezel rim is warm dark bronze/gold (never pink/purple)
                max_b = fg * 0.82
                if fb > max_b:
                    fb = max_b
                if fr > fg * 1.48 + 14.0:
                    fr = fg * 1.48 + 14.0

        ri = int(fr + 0.5)
        gi = int(fg + 0.5)
        bi = int(fb + 0.5)
        ai = int(alpha * 255.0 + 0.5)

        out[j] = 0 if ri < 0 else (255 if ri > 255 else ri)
        out[j + 1] = 0 if gi < 0 else (255 if gi > 255 else gi)
        out[j + 2] = 0 if bi < 0 else (255 if bi > 255 else bi)
        out[j + 3] = 0 if ai < 0 else (255 if ai > 255 else ai)

    return Image.frombytes("RGBA", (w, h), bytes(out))


def chroma_key_green_fire(
    im: Image.Image,
    beta_lo: float = 0.035,
    beta_hi: float = 0.935,
) -> Image.Image:
    """Linear chroma-key unmixing + green/olive despill tailored for fireballs and dark smoke."""
    rgb = im.convert("RGB")
    w, h = rgb.size
    br, bg, bb = sample_corner_median(rgb)
    bg_hi_rb = br if br > bb else bb
    bg_mix_rb = 0.62 * br + 0.38 * bb

    raw = rgb.tobytes()
    out = bytearray(w * h * 4)
    inv_span = 1.0 / max(1e-6, (beta_hi - beta_lo))

    for i in range(0, len(raw), 3):
        r = raw[i]
        g = raw[i + 1]
        b = raw[i + 2]
        j = (i // 3) * 4

        hi_rb = r if r > b else b
        g_over_max = g - hi_rb

        if g_over_max <= 0:
            # Pure opaque incandescent core, flames, embers, or neutral smoke
            out[j] = r
            out[j + 1] = g
            out[j + 2] = b
            out[j + 3] = 255
            continue

        # Smoothly shift reference toward warm-flame/charcoal balance once green spill is present
        t = g_over_max / 18.0
        if t > 1.0:
            t = 1.0
        mix_rb = 0.62 * r + 0.38 * b
        ref = hi_rb * (1.0 - t) + mix_rb * t
        bg_ref = bg_hi_rb * (1.0 - t) + bg_mix_rb * t
        bg_den = max(1.0, bg - bg_ref)

        beta_raw = (g - ref) / bg_den

        if beta_raw >= beta_hi:
            out[j] = 0
            out[j + 1] = 0
            out[j + 2] = 0
            out[j + 3] = 0
            continue

        if beta_raw <= beta_lo:
            alpha = 1.0
            fr = float(r)
            fg = float(min(g, hi_rb))
            fb = float(b)
        else:
            beta = (beta_raw - beta_lo) * inv_span
            if beta > 0.76:
                u = (beta - 0.76) / 0.24
                beta = 0.76 + 0.24 * (u * u * (3.0 - 2.0 * u))
            alpha = 1.0 - beta
            if alpha <= 0.012:
                out[j] = 0
                out[j + 1] = 0
                out[j + 2] = 0
                out[j + 3] = 0
                continue

            bg_contrib = 1.0 - alpha
            denom = alpha if alpha > 0.12 else 0.12
            fr = (r - bg_contrib * br) / denom
            fg = (g - bg_contrib * bg) / denom
            fb = (b - bg_contrib * bb) / denom

            fr = 0.0 if fr < 0.0 else (255.0 if fr > 255.0 else fr)
            fg = 0.0 if fg < 0.0 else (255.0 if fg > 255.0 else fg)
            fb = 0.0 if fb < 0.0 else (255.0 if fb > 255.0 else fb)

            # Secondary green/olive despill:
            # 1) Never allow G > max(R, B)
            fhi_rb = fr if fr > fb else fb
            if fg > fhi_rb:
                fg = fhi_rb

            # 2) Dark/mid outer charcoal smoke (low R, green-contaminated from chroma key):
            #    Eliminate olive-brown cast by pulling green down and neutralizing dark smoke puffs.
            if fr < 130.0:
                smoke_w = (130.0 - fr) / 130.0
                # Neutralize olive bias (where R and G sit above B) into clean dark charcoal smoke
                neutral = 0.34 * fr + 0.33 * min(fg, fr) + 0.33 * fb
                # Keep warm glow if pixel is genuinely ember-orange (R much higher than G),
                # otherwise blend strongly toward neutral charcoal on semi-transparent outer smoke
                if fg > 0.52 * fr + 0.48 * fb:
                    fg = 0.52 * fr + 0.48 * fb
                edge_smoke = smoke_w * (1.0 - alpha * 0.55)
                if fr - fb < 55.0:
                    blend = min(0.75, edge_smoke * 0.85)
                    fr = fr * (1.0 - blend) + neutral * blend
                    fg = fg * (1.0 - blend) + neutral * blend
                    fb = fb * (1.0 - blend) + neutral * blend
            elif fr > fb + 24.0 and alpha < 0.90:
                # Bright orange flame tips: keep fiery amber-orange without yellow-green tint
                max_warm_g = 0.72 * fr + 0.28 * fb
                if fg > max_warm_g:
                    fg = max_warm_g

        ri = int(fr + 0.5)
        gi = int(fg + 0.5)
        bi = int(fb + 0.5)
        ai = int(alpha * 255.0 + 0.5)

        out[j] = 0 if ri < 0 else (255 if ri > 255 else ri)
        out[j + 1] = 0 if gi < 0 else (255 if gi > 255 else gi)
        out[j + 2] = 0 if bi < 0 else (255 if bi > 255 else bi)
        out[j + 3] = 0 if ai < 0 else (255 if ai > 255 else ai)

    return Image.frombytes("RGBA", (w, h), bytes(out))


def chroma_key_green_smoke(
    im: Image.Image,
    beta_lo: float = 0.032,
    beta_hi: float = 0.935,
) -> Image.Image:
    """Linear chroma-key unmixing + zero-olive despill tailored for dark naval oil-fire smoke."""
    rgb = im.convert("RGB")
    w, h = rgb.size
    br, bg, bb = sample_corner_median(rgb)
    bg_hi_rb = br if br > bb else bb
    bg_mix_rb = 0.54 * br + 0.46 * bb

    raw = rgb.tobytes()
    out = bytearray(w * h * 4)
    inv_span = 1.0 / max(1e-6, (beta_hi - beta_lo))

    for i in range(0, len(raw), 3):
        r = raw[i]
        g = raw[i + 1]
        b = raw[i + 2]
        j = (i // 3) * 4

        hi_rb = r if r > b else b
        g_over_max = g - hi_rb

        if g_over_max <= 0:
            # Pure opaque soot-charcoal or warm dark-umber interior
            out[j] = r
            out[j + 1] = g
            out[j + 2] = b
            out[j + 3] = 255
            continue

        # Smoothly blend reference toward charcoal/umber balance once green spill is present
        t = g_over_max / 16.0
        if t > 1.0:
            t = 1.0
        mix_rb = 0.54 * r + 0.46 * b
        ref = hi_rb * (1.0 - t) + mix_rb * t
        bg_ref = bg_hi_rb * (1.0 - t) + bg_mix_rb * t
        bg_den = max(1.0, bg - bg_ref)

        beta_raw = (g - ref) / bg_den

        if beta_raw >= beta_hi:
            out[j] = 0
            out[j + 1] = 0
            out[j + 2] = 0
            out[j + 3] = 0
            continue

        if beta_raw <= beta_lo:
            alpha = 1.0
            fr = float(r)
            fg = float(min(g, 0.56 * r + 0.44 * b + 1.5))
            fb = float(b)
        else:
            beta = (beta_raw - beta_lo) * inv_span
            if beta > 0.78:
                u = (beta - 0.78) / 0.22
                beta = 0.78 + 0.22 * (u * u * (3.0 - 2.0 * u))
            alpha = 1.0 - beta
            if alpha <= 0.012:
                out[j] = 0
                out[j + 1] = 0
                out[j + 2] = 0
                out[j + 3] = 0
                continue

            # Exact linear foreground unmixing with noise floor on ultra-faint wisps
            bg_contrib = 1.0 - alpha
            denom = alpha if alpha > 0.14 else 0.14
            fr = (r - bg_contrib * br) / denom
            fg = (g - bg_contrib * bg) / denom
            fb = (b - bg_contrib * bb) / denom

            fr = 0.0 if fr < 0.0 else (255.0 if fr > 255.0 else fr)
            fg = 0.0 if fg < 0.0 else (255.0 if fg > 255.0 else fg)
            fb = 0.0 if fb < 0.0 else (255.0 if fb > 255.0 else fb)

            # Strict zero-green / zero-olive despill for dark charcoal & warm-umber oil smoke
            max_smoke_g = 0.54 * fr + 0.46 * fb + 1.0
            if fg > max_smoke_g:
                fg = max_smoke_g
            fhi_rb = fr if fr > fb else fb
            if fg > fhi_rb:
                fg = fhi_rb

            # Keep semi-transparent outer tendrils crisp soot-charcoal (or subtle dark-umber)
            # without muddy olive cast or blown-out unmix brightness
            neutral = 0.34 * fr + 0.33 * fg + 0.33 * fb
            if alpha < 0.88:
                # Preserve warm umber when R clearly leads B, otherwise pull cleanly to neutral soot
                warmth = fr - fb
                if warmth < 28.0:
                    blend = min(0.85, (1.0 - alpha) * 0.95)
                    fr = fr * (1.0 - blend) + neutral * blend
                    fg = fg * (1.0 - blend) + neutral * blend
                    fb = fb * (1.0 - blend) + neutral * blend
                else:
                    # Warm umber wisp: ensure G stays strictly between B and R (never greenish)
                    target_g = fb + 0.46 * warmth
                    if fg > target_g:
                        fg = target_g

        ri = int(fr + 0.5)
        gi = int(fg + 0.5)
        bi = int(fb + 0.5)
        ai = int(alpha * 255.0 + 0.5)

        out[j] = 0 if ri < 0 else (255 if ri > 255 else ri)
        out[j + 1] = 0 if gi < 0 else (255 if gi > 255 else gi)
        out[j + 2] = 0 if bi < 0 else (255 if bi > 255 else bi)
        out[j + 3] = 0 if ai < 0 else (255 if ai > 255 else ai)

    return Image.frombytes("RGBA", (w, h), bytes(out))


def post_resize_clean(rgba: Image.Image, key_mode: str, profile: str = "") -> Image.Image:
    """Remove Lanczos alpha<=4 ringing specks and enforce zero residual chroma spill."""
    w, h = rgba.size
    raw = rgba.tobytes()
    out = bytearray(raw)
    for idx in range(0, len(out), 4):
        a = out[idx + 3]
        if a <= 4:
            out[idx] = 0
            out[idx + 1] = 0
            out[idx + 2] = 0
            out[idx + 3] = 0
            continue
        r, g, b = out[idx], out[idx + 1], out[idx + 2]
        if key_mode == "magenta":
            mn = r if r < b else b
            if mn > g:
                ex = mn - g
                out[idx] = max(0, r - ex)
                out[idx + 1] = min(255, g + int(ex * 0.30))
                out[idx + 2] = max(0, b - ex)
            if profile == "brass" and a < 248:
                max_b = int(out[idx + 1] * 0.85)
                if out[idx + 2] > max_b:
                    out[idx + 2] = max_b
        else:
            mx = r if r > b else b
            if g > mx:
                out[idx + 1] = mx
            if profile == "smoke":
                max_sg = int(0.55 * r + 0.45 * b + 1.0)
                if out[idx + 1] > max_sg:
                    out[idx + 1] = max_sg
    return Image.frombytes("RGBA", (w, h), bytes(out))


def tight_crop_pad_and_resize(
    rgba: Image.Image,
    key_mode: str,
    target_size: int = TARGET_SIZE,
    pad_ratio: float = SAFE_PAD_RATIO,
    profile: str = "",
) -> Image.Image:
    """Tight-crop around visible sprite alpha, add 8% safe padding, and resize cleanly."""
    alpha_band = rgba.getchannel("A")
    mask = alpha_band.point(lambda a: 255 if a >= 10 else 0)
    bbox = mask.getbbox()
    if bbox is None:
        resized = rgba.resize((target_size, target_size), Image.Resampling.LANCZOS)
        return post_resize_clean(resized, key_mode, profile=profile)

    w, h = rgba.size
    x0 = max(0, bbox[0] - 4)
    y0 = max(0, bbox[1] - 4)
    x1 = min(w, bbox[2] + 4)
    y1 = min(h, bbox[3] + 4)

    cropped = rgba.crop((x0, y0, x1, y1))
    cw, ch = cropped.size
    content_side = max(cw, ch)
    canvas_side = int(math.ceil(content_side / (1.0 - 2.0 * pad_ratio)))

    canvas = Image.new("RGBA", (canvas_side, canvas_side), (0, 0, 0, 0))
    px = (canvas_side - cw) // 2
    py = (canvas_side - ch) // 2
    canvas.paste(cropped, (px, py))

    resized = canvas.resize((target_size, target_size), Image.Resampling.LANCZOS)
    return post_resize_clean(resized, key_mode, profile=profile)


def make_dark_checkerboard(w: int, h: int, sq: int = 16) -> Image.Image:
    bg = Image.new("RGB", (w, h), (18, 24, 34))
    draw = ImageDraw.Draw(bg)
    c_alt = (32, 42, 56)
    for y in range(0, h, sq):
        row_idx = y // sq
        for x in range(0, w, sq):
            if (x // sq + row_idx) % 2 == 1:
                draw.rectangle([x, y, min(x + sq - 1, w - 1), min(y + sq - 1, h - 1)], fill=c_alt)
    return bg


def build_contact_sheet(entries: list[tuple[str, str, Image.Image, bool]]) -> str:
    cols, rows = 4, 2
    thumb = 384
    cell_w = thumb + 36
    cell_h = thumb + 68
    pad = 24
    header_h = 46

    sheet_w = pad * 2 + cols * cell_w
    sheet_h = pad * 2 + header_h + rows * cell_h
    sheet = Image.new("RGB", (sheet_w, sheet_h), (8, 12, 20))
    draw = ImageDraw.Draw(sheet)

    draw.text(
        (pad + 6, pad + 8),
        "CORONADO COWBOYS - WAR TABLE TEXTURES & TRANSPARENT VFX SPRITES QA SHEET (4x2)",
        fill=(235, 205, 138),
    )

    checker = make_dark_checkerboard(thumb, thumb, sq=16)

    for idx, (fname, fpath, im, is_alpha) in enumerate(entries):
        r, c = divmod(idx, cols)
        x0 = pad + c * cell_w
        y0 = pad + header_h + r * cell_h

        draw.rectangle(
            [x0 + 4, y0 + 4, x0 + cell_w - 6, y0 + cell_h - 6],
            fill=(14, 21, 33),
            outline=(185, 152, 92) if not is_alpha else (92, 168, 205),
            width=2,
        )

        ix = x0 + (cell_w - thumb) // 2
        iy = y0 + 16
        preview = im.resize((thumb, thumb), Image.Resampling.LANCZOS)
        if is_alpha:
            comp = checker.copy()
            comp.paste(preview, (0, 0), preview)
            sheet.paste(comp, (ix, iy))
        else:
            sheet.paste(preview.convert("RGB"), (ix, iy))

        draw.rectangle([ix, iy, ix + thumb - 1, iy + thumb - 1], outline=(54, 70, 92), width=1)

        kb = os.path.getsize(fpath) / 1024.0
        kind = "RGBA PNG" if is_alpha else "WEBP Q86"
        meta = f"{im.width}x{im.height}  |  {kind}  |  {kb:.1f} KB"
        draw.text((ix + 2, iy + thumb + 8), fname, fill=(248, 232, 168))
        draw.text((ix + 2, iy + thumb + 26), meta, fill=(162, 184, 210))

    os.makedirs(os.path.dirname(QA_SHEET_PATH), exist_ok=True)
    sheet.save(QA_SHEET_PATH, "PNG", optimize=True)
    return QA_SHEET_PATH


def build_wt2_contact_sheet(entries: list[tuple[str, str, Image.Image, bool]]) -> str:
    """Export a crisp labeled 3x1 contact sheet preserving native aspect ratios (2:1, 1:1, 1:1)."""
    thumb_h = 416
    cell_pad_x = 18
    cell_h = thumb_h + 70
    pad = 24
    header_h = 46
    gap = 12

    cell_specs = []
    for fname, fpath, im, is_alpha in entries:
        tw = int(round(thumb_h * (im.width / float(im.height))))
        cell_specs.append((fname, fpath, im, is_alpha, tw, tw + cell_pad_x * 2))

    sheet_w = pad * 2 + sum(s[5] for s in cell_specs) + gap * (len(cell_specs) - 1)
    sheet_h = pad * 2 + header_h + cell_h
    sheet = Image.new("RGB", (sheet_w, sheet_h), (8, 12, 20))
    draw = ImageDraw.Draw(sheet)

    draw.text(
        (pad + 6, pad + 8),
        "CORONADO COWBOYS - WAR ROOM & VFX WAVE 2 (WT2) ASSETS QA SHEET (3x1)",
        fill=(235, 205, 138),
    )

    x_cursor = pad
    y0 = pad + header_h
    for fname, fpath, im, is_alpha, tw, cw in cell_specs:
        draw.rectangle(
            [x_cursor + 2, y0 + 2, x_cursor + cw - 3, y0 + cell_h - 3],
            fill=(14, 21, 33),
            outline=(185, 152, 92) if not is_alpha else (92, 168, 205),
            width=2,
        )

        ix = x_cursor + cell_pad_x
        iy = y0 + 16
        preview = im.resize((tw, thumb_h), Image.Resampling.LANCZOS)
        if is_alpha:
            comp = make_dark_checkerboard(tw, thumb_h, sq=16)
            comp.paste(preview, (0, 0), preview)
            sheet.paste(comp, (ix, iy))
        else:
            sheet.paste(preview.convert("RGB"), (ix, iy))

        draw.rectangle([ix, iy, ix + tw - 1, iy + thumb_h - 1], outline=(54, 70, 92), width=1)

        kb = os.path.getsize(fpath) / 1024.0
        kind = "RGBA PNG" if is_alpha else "WEBP Q86"
        meta = f"{im.width}x{im.height}  |  {kind}  |  {kb:.1f} KB"
        draw.text((ix + 2, iy + thumb_h + 10), fname, fill=(248, 232, 168))
        draw.text((ix + 2, iy + thumb_h + 28), meta, fill=(162, 184, 210))

        x_cursor += cw + gap

    os.makedirs(os.path.dirname(WT2_QA_SHEET_PATH), exist_ok=True)
    sheet.save(WT2_QA_SHEET_PATH, "PNG", optimize=True)
    return WT2_QA_SHEET_PATH


def process_wt1() -> None:
    opaque_specs = [
        ("table_mahogany_trim", "table_mahogany_trim.webp"),
        ("table_warroom_floor", "table_warroom_floor.webp"),
        ("terrain_rock_cliff", "terrain_rock_cliff.webp"),
        ("terrain_atoll_sand", "terrain_atoll_sand.webp"),
    ]

    sprite_specs = [
        ("cloud_storm_a", "cloud_storm_cell_a.png", "magenta", "cloud_cool"),
        ("cloud_storm_b", "cloud_storm_cell_b.png", "magenta", "cloud_warm"),
        ("vfx_explosion_fireball", "vfx_explosion_fireball.png", "green", "fire"),
        ("vfx_water_plume", "vfx_water_plume.png", "magenta", "water"),
    ]

    entries = []

    for prefix, out_name in opaque_specs:
        src = find_latest_source(prefix)
        out_path, im = save_opaque_webp(src, out_name, size=TARGET_SIZE, quality=86)
        entries.append((out_name, out_path, im, False))

    for prefix, out_name, key_mode, profile in sprite_specs:
        src = find_latest_source(prefix)
        raw_im = Image.open(src)
        if key_mode == "magenta":
            keyed = chroma_key_magenta(raw_im, profile=profile)
        elif key_mode == "green":
            keyed = chroma_key_green_fire(raw_im)
        else:
            raise ValueError(f"Unknown key_mode: {key_mode}")

        final_im = tight_crop_pad_and_resize(
            keyed, key_mode=key_mode, target_size=TARGET_SIZE, pad_ratio=SAFE_PAD_RATIO
        )
        out_path = os.path.join(OUT_DIR, out_name)
        final_im.save(out_path, "PNG", optimize=True)
        entries.append((out_name, out_path, final_im, True))

    sheet_path = build_contact_sheet(entries)
    print(f"QA_SHEET: {sheet_path}")
    for fname, fpath, im, _ in entries:
        b = os.path.getsize(fpath)
        print(f"  {fpath} | {im.size[0]}x{im.size[1]} | {b} bytes ({b / 1024.0:.1f} KB)")


def process_wt2() -> None:
    entries = []

    # 1. War Room Bulkhead Boards (1024x512 WebP Q86, trim dark top rafter strip & bottom plinth)
    bulkhead_src = find_latest_source("warroom_bulkhead_boards")
    bulkhead_path, bulkhead_im = save_opaque_rect_webp(
        bulkhead_src,
        "warroom_bulkhead_boards.webp",
        target_w=1024,
        target_h=512,
        quality=86,
        top_trim_ratio=36.0 / 756.0,
        bottom_trim_ratio=20.0 / 756.0,
    )
    entries.append(("warroom_bulkhead_boards.webp", bulkhead_path, bulkhead_im, False))

    # 2. Tarnished Admiralty Brass Compass Rose Medallion (512x512 RGBA PNG, magenta key)
    wt2_sprite_specs = [
        ("table_brass_compass_rose", "table_brass_compass_rose.png", "magenta", "brass"),
        ("vfx_smoke_plume", "vfx_smoke_plume.png", "green", "smoke"),
    ]

    for prefix, out_name, key_mode, profile in wt2_sprite_specs:
        src = find_latest_source(prefix)
        raw_im = Image.open(src)
        if key_mode == "magenta":
            keyed = chroma_key_magenta(raw_im, profile=profile)
        elif key_mode == "green" and profile == "smoke":
            keyed = chroma_key_green_smoke(raw_im)
        elif key_mode == "green":
            keyed = chroma_key_green_fire(raw_im)
        else:
            raise ValueError(f"Unknown key_mode: {key_mode}")

        final_im = tight_crop_pad_and_resize(
            keyed,
            key_mode=key_mode,
            target_size=TARGET_SIZE,
            pad_ratio=SAFE_PAD_RATIO,
            profile=profile,
        )
        out_path = os.path.join(OUT_DIR, out_name)
        final_im.save(out_path, "PNG", optimize=True)
        entries.append((out_name, out_path, final_im, True))

    sheet_path = build_wt2_contact_sheet(entries)
    print(f"WT2_QA_SHEET: {sheet_path}")
    for fname, fpath, im, _ in entries:
        b = os.path.getsize(fpath)
        print(f"  {fpath} | {im.size[0]}x{im.size[1]} | {b} bytes ({b / 1024.0:.1f} KB)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Process Coronado Cowboys pitboss war table assets.")
    parser.add_argument(
        "--batch",
        choices=("wt1", "wt2", "all"),
        default="wt2",
        help="Asset batch to process (default: wt2 to preserve existing wt1 assets untouched).",
    )
    args = parser.parse_args()
    os.makedirs(OUT_DIR, exist_ok=True)

    if args.batch in ("wt1", "all"):
        process_wt1()
    if args.batch in ("wt2", "all"):
        process_wt2()


if __name__ == "__main__":
    main()
