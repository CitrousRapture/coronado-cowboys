#!/usr/bin/env python3
"""
Pit trading card & Squadron Binder texture/asset processor for Coronado Cowboys.
Pure Python Pillow (zero numpy).

Reads the 15 generated master images from the artifact directory, resizes/optimizes
14 WebP assets into public/assets/pit/, chroma-keys pit_binder_rings.png from pure
magenta (#FF00FF) with analytical alpha recovery and full magenta despill into a
220x520 transparent PNG, and renders a labeled 5x3 visual QA contact sheet.
"""
import glob
import math
import os
from PIL import Image, ImageDraw, ImageOps

ARTIFACT_DIR = "/home/antigravity/.gemini/jetski/brain/ffc4bd99c63dee870b2c29aa2851b6b3"
OUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "assets", "pit")
)
QA_SHEET_PATH = (
    "/home/antigravity/.gemini/jetski/brain/v1/default/"
    "jetski_remote_agents_3p_devbox/80f38925-de57-4a93-80c7-faf92272980b/"
    "qa_pit_textures_sheet.png"
)

WEBP_QUALITY = 86

# (source_glob, output_filename, (width, height), seamless_edges)
WEBP_SPECS = [
    # A) 6 Tier Card Frame / Foil Surface Textures (420x560 WebP)
    ("pit_tier_trash_*.jpg", "tier_trash.webp", (420, 560), False),
    ("pit_tier_standard_*.jpg", "tier_standard.webp", (420, 560), False),
    ("pit_tier_milspec_*.jpg", "tier_milspec.webp", (420, 560), False),
    ("pit_tier_classified_*.jpg", "tier_classified.webp", (420, 560), False),
    ("pit_tier_topgun_*.jpg", "tier_topgun.webp", (420, 560), False),
    ("pit_tier_mythic_*.jpg", "tier_mythic.webp", (420, 560), False),
    # B) 5 Illustrated Card Art Backdrops (512x288 WebP)
    ("bg_carrier_launch_*.jpg", "bg_carrier_launch.webp", (512, 288), False),
    ("bg_mach2_sunset_*.jpg", "bg_mach2_sunset.webp", (512, 288), False),
    ("bg_hormuz_storm_*.jpg", "bg_hormuz_storm.webp", (512, 288), False),
    ("bg_area51_hangar_*.jpg", "bg_area51_hangar.webp", (512, 288), False),
    ("bg_afterburner_sky_*.jpg", "bg_afterburner_sky.webp", (512, 288), False),
    # C) Tactile Binder & Card-Back WebP Assets
    ("pit_binder_leather_*.jpg", "pit_binder_leather.webp", (512, 512), True),
    ("pit_binder_page_*.jpg", "pit_binder_page.webp", (512, 512), False),
    ("pit_card_back_*.jpg", "pit_card_back.webp", (480, 640), False),
]

RINGS_SPEC = ("pit_binder_rings_*.jpg", "pit_binder_rings.png", (220, 520))


def find_latest(pattern: str) -> str:
    matches = sorted(glob.glob(os.path.join(ARTIFACT_DIR, pattern)))
    if not matches:
        raise FileNotFoundError(f"No source image matching {pattern} in {ARTIFACT_DIR}")
    return matches[-1]


def make_edge_seamless(img: Image.Image, border_frac: float = 0.06) -> Image.Image:
    """Apply subtle cosine-weighted cross-edge blending for clean tiling."""
    img = img.copy()
    w, h = img.size
    px = img.load()
    bw = max(6, int(w * border_frac))
    bh = max(6, int(h * border_frac))

    for y in range(h):
        for i in range(bw):
            t = 0.5 * (1.0 - math.cos(math.pi * (1.0 - i / bw))) * 0.5
            r1, g1, b1 = px[i, y]
            r2, g2, b2 = px[w - 1 - i, y]
            px[i, y] = (
                int(r1 * (1.0 - t) + r2 * t),
                int(g1 * (1.0 - t) + g2 * t),
                int(b1 * (1.0 - t) + b2 * t),
            )
            px[w - 1 - i, y] = (
                int(r2 * (1.0 - t) + r1 * t),
                int(g2 * (1.0 - t) + g1 * t),
                int(b2 * (1.0 - t) + b1 * t),
            )

    for x in range(w):
        for j in range(bh):
            t = 0.5 * (1.0 - math.cos(math.pi * (1.0 - j / bh))) * 0.5
            r1, g1, b1 = px[x, j]
            r2, g2, b2 = px[x, h - 1 - j]
            px[x, j] = (
                int(r1 * (1.0 - t) + r2 * t),
                int(g1 * (1.0 - t) + g2 * t),
                int(b1 * (1.0 - t) + b2 * t),
            )
            px[x, h - 1 - j] = (
                int(r2 * (1.0 - t) + r1 * t),
                int(g2 * (1.0 - t) + g1 * t),
                int(b2 * (1.0 - t) + b1 * t),
            )
    return img


def process_webp_asset(
    src_path: str, out_path: str, target_size: tuple[int, int], seamless: bool
) -> Image.Image:
    with Image.open(src_path) as raw:
        rgb = raw.convert("RGB")
        fitted = ImageOps.fit(
            rgb, target_size, method=Image.Resampling.LANCZOS, centering=(0.5, 0.5)
        )
        if seamless:
            fitted = make_edge_seamless(fitted, border_frac=0.06)
        fitted.save(out_path, format="WEBP", quality=WEBP_QUALITY, method=6)
        return fitted


def chroma_key_chrome_rings(src_path: str, out_path: str, target_size: tuple[int, int]) -> Image.Image:
    """
    Analytical magenta (#FF00FF) chroma-key + un-premultiplied color recovery +
    full magenta despill tailored for brushed stainless-steel binder rings.
    """
    with Image.open(src_path) as raw:
        rgb = raw.convert("RGB")
        w, h = rgb.size
        src_bytes = rgb.tobytes()

    rgba = bytearray(w * h * 4)

    # For neutral silver chrome (v, v, v) composited over pure magenta (255, 0, 255):
    #   R = a*v + (1-a)*255,  G = a*v,  B = a*v + (1-a)*255
    #   => m = 0.5*(R + B) - G = (1 - a) * 255
    #   => a = 1 - m / 255,  and true foreground luminance v = G / a.
    m_opaque = 18.0   # below this: solid chrome foreground
    m_clear = 175.0   # above this: pure magenta background (kills JPEG ringing)
    m_span = m_clear - m_opaque

    for idx in range(0, w * h):
        o3 = idx * 3
        o4 = idx * 4
        r = src_bytes[o3]
        g = src_bytes[o3 + 1]
        b = src_bytes[o3 + 2]

        avg_rb = 0.5 * (r + b)
        m = avg_rb - g

        if m >= m_clear:
            rgba[o4] = 0
            rgba[o4 + 1] = 0
            rgba[o4 + 2] = 0
            rgba[o4 + 3] = 0
            continue

        if m <= m_opaque:
            # Solid chrome interior: remove any subtle magenta bounce reflection
            excess = min(r, b) - g
            if excess > 2:
                dr = max(0, r - excess)
                db = max(0, b - excess)
            else:
                dr, db = r, b
            rgba[o4] = dr
            rgba[o4 + 1] = g
            rgba[o4 + 2] = db
            rgba[o4 + 3] = 255
        else:
            # Anti-aliased edge transition: analytical alpha + un-premultiplied chrome color
            t = (m_clear - m) / m_span  # 0..1
            # Slight S-curve tighten to eliminate wispy outer fringe while keeping AA smooth
            a_f = t * t * (3.0 - 2.0 * t)
            a_u8 = max(0, min(255, int(round(a_f * 255.0))))
            if a_u8 <= 4:
                rgba[o4] = 0
                rgba[o4 + 1] = 0
                rgba[o4 + 2] = 0
                rgba[o4 + 3] = 0
                continue

            # Recover true un-premultiplied chrome value from green channel
            a_true = max(0.18, 1.0 - (m / 255.0))
            v = min(255, int(round(g / a_true)))
            # Keep edge strictly neutral metallic gray (zero magenta tint possible)
            rgba[o4] = v
            rgba[o4 + 1] = v
            rgba[o4 + 2] = v
            rgba[o4 + 3] = a_u8

    keyed = Image.frombytes("RGBA", (w, h), bytes(rgba))

    # Clean up any stray isolated semi-transparent specks on outer alpha border
    # and crop tightly to the visible chrome hardware bounding box.
    bbox = keyed.getbbox()
    if bbox is None:
        raise RuntimeError("Chroma key produced an empty image for pit_binder_rings!")

    cropped = keyed.crop(bbox)
    cw, ch = cropped.size
    tw, th = target_size

    # Fit nicely inside 220x520 with a crisp vertical margin so rings aren't clipped
    pad_x = 12
    pad_y = 12
    avail_w = tw - pad_x * 2
    avail_h = th - pad_y * 2
    scale = min(avail_w / cw, avail_h / ch)
    new_w = max(1, int(round(cw * scale)))
    new_h = max(1, int(round(ch * scale)))

    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)

    # Post-resize despill safety pass (Lanczos can introduce slight channel overshoot)
    rz_bytes = bytearray(resized.tobytes())
    for idx in range(new_w * new_h):
        o4 = idx * 4
        a = rz_bytes[o4 + 3]
        if a == 0:
            rz_bytes[o4] = 0
            rz_bytes[o4 + 1] = 0
            rz_bytes[o4 + 2] = 0
            continue
        r, g, b = rz_bytes[o4], rz_bytes[o4 + 1], rz_bytes[o4 + 2]
        excess = min(r, b) - g
        if excess > 1:
            rz_bytes[o4] = max(0, r - excess)
            rz_bytes[o4 + 2] = max(0, b - excess)
    resized = Image.frombytes("RGBA", (new_w, new_h), bytes(rz_bytes))

    canvas = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    ox = (tw - new_w) // 2
    oy = (th - new_h) // 2
    canvas.paste(resized, (ox, oy), resized)
    canvas.save(out_path, format="PNG", optimize=True)
    return canvas


def draw_checker_split_bg(w: int, h: int) -> Image.Image:
    """Left half dark navy-charcoal, right half light checkerboard to expose any halo."""
    bg = Image.new("RGB", (w, h), (22, 26, 34))
    draw = ImageDraw.Draw(bg)
    mid = w // 2
    sq = 12
    for y in range(0, h, sq):
        for x in range(mid, w, sq):
            is_light = ((x // sq) + (y // sq)) % 2 == 0
            col = (210, 214, 222) if is_light else (164, 170, 180)
            draw.rectangle([x, y, min(w - 1, x + sq - 1), min(h - 1, y + sq - 1)], fill=col)
    return bg


def build_contact_sheet(items: list[tuple[str, Image.Image, int]], out_path: str) -> None:
    """Render a clean 5x3 labeled QA contact sheet."""
    cols = 5
    rows = 3
    cell_w = 300
    cell_h = 340
    pad = 18
    header_h = 46
    label_h = 38

    sheet_w = pad + cols * (cell_w + pad)
    sheet_h = header_h + pad + rows * (cell_h + pad)
    sheet = Image.new("RGB", (sheet_w, sheet_h), (14, 17, 23))
    draw = ImageDraw.Draw(sheet)

    draw.text(
        (pad, 14),
        "CORONADO COWBOYS - PIT TRADING CARD & BINDER ASSET QA SHEET (15 ASSETS)",
        fill=(230, 210, 150),
    )

    for i, (fname, img, size_bytes) in enumerate(items):
        col = i % cols
        row = i // cols
        x0 = pad + col * (cell_w + pad)
        y0 = header_h + pad + row * (cell_h + pad)

        # Card panel frame
        draw.rectangle([x0, y0, x0 + cell_w, y0 + cell_h], fill=(24, 29, 38), outline=(58, 68, 86))

        preview_w = cell_w - 16
        preview_h = cell_h - label_h - 12
        px0 = x0 + 8
        py0 = y0 + 8

        iw, ih = img.size
        scale = min(preview_w / iw, preview_h / ih)
        rw = max(1, int(round(iw * scale)))
        rh = max(1, int(round(ih * scale)))
        thumb = img.resize((rw, rh), Image.Resampling.LANCZOS)

        tx = px0 + (preview_w - rw) // 2
        ty = py0 + (preview_h - rh) // 2

        if img.mode == "RGBA":
            bg = draw_checker_split_bg(preview_w, preview_h)
            sheet.paste(bg, (px0, py0))
            sheet.paste(thumb, (tx, ty), thumb)
        else:
            draw.rectangle([px0, py0, px0 + preview_w, py0 + preview_h], fill=(10, 12, 16))
            sheet.paste(thumb, (tx, ty))

        kb = size_bytes / 1024.0
        draw.text((x0 + 10, y0 + cell_h - label_h + 4), fname, fill=(238, 242, 248))
        draw.text(
            (x0 + 10, y0 + cell_h - label_h + 20),
            f"{iw}x{ih}  |  {kb:.1f} KB",
            fill=(152, 166, 188),
        )

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    sheet.save(out_path, format="PNG", optimize=True)


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    qa_items: list[tuple[str, Image.Image, int]] = []

    # Process the 14 WebP assets
    for pattern, out_name, size, seamless in WEBP_SPECS:
        src = find_latest(pattern)
        dst = os.path.join(OUT_DIR, out_name)
        img = process_webp_asset(src, dst, size, seamless)
        nbytes = os.path.getsize(dst)
        qa_items.append((out_name, img, nbytes))
        print(f"OK  {out_name:26s} {img.size[0]}x{img.size[1]}  {nbytes:7d} B  ({os.path.basename(src)})")

    # Process pit_binder_rings.png (chroma-keyed transparent PNG)
    r_pat, r_name, r_size = RINGS_SPEC
    r_src = find_latest(r_pat)
    r_dst = os.path.join(OUT_DIR, r_name)
    r_img = chroma_key_chrome_rings(r_src, r_dst, r_size)
    r_bytes = os.path.getsize(r_dst)
    # Place rings right before card back in the 5x3 grid (slot 14, card_back slot 15)
    qa_items.insert(13, (r_name, r_img, r_bytes))
    print(f"OK  {r_name:26s} {r_img.size[0]}x{r_img.size[1]}  {r_bytes:7d} B  ({os.path.basename(r_src)})")

    build_contact_sheet(qa_items, QA_SHEET_PATH)
    qa_bytes = os.path.getsize(QA_SHEET_PATH)
    print(f"\nQA sheet written: {QA_SHEET_PATH} ({qa_bytes} B)")


if __name__ == "__main__":
    main()
