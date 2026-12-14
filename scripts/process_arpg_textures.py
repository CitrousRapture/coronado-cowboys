#!/usr/bin/env python3
"""
Seamless PBR texture processor for Coronado Cowboys 3D Gothic ARPG (Pure Pillow, zero numpy).
Takes flat-lit architectural albedo textures, enforces 4-edge seamless wrap,
and generates optimized JPEG albedo (512x512), tangent-space normal (512x512),
and roughness (256x256) maps in public/assets/textures/arpg/ plus a contact sheet.
"""
import glob
import math
import os
from PIL import Image, ImageDraw

ARTIFACT_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/80f38925-de57-4a93-80c7-faf92272980b"
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "textures", "arpg")

SOURCES = [
    ("catacomb_flagstone", "tex_catacomb_flagstone_*.jpg", 2.8, (0.48, 0.94)),
    ("gothic_ashlar_wall", "tex_gothic_ashlar_wall_*.jpg", 3.1, (0.55, 0.96)),
    ("volcanic_basalt_floor", "tex_volcanic_basalt_floor_*.jpg", 3.4, (0.42, 0.92)),
    ("ossuary_wall", "tex_ossuary_wall_*.jpg", 3.5, (0.56, 0.96)),
    ("obsidian_inferno", "tex_obsidian_inferno_*.jpg", 3.8, (0.36, 0.88)),
    ("gothic_iron_grate", "tex_gothic_iron_grate_*.jpg", 3.2, (0.28, 0.78)),
]


def make_edge_seamless(img: Image.Image, border_frac: float = 0.05) -> Image.Image:
    w, h = img.size
    px = img.load()
    bw = max(4, int(w * border_frac))
    bh = max(4, int(h * border_frac))

    for y in range(h):
        for i in range(bw):
            t = 0.5 * (1.0 - math.cos(math.pi * (i / bw))) * 0.5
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
            t = 0.5 * (1.0 - math.cos(math.pi * (j / bh))) * 0.5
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


def derive_normal_and_roughness(img: Image.Image, normal_strength: float, rough_range: tuple[float, float]):
    w, h = img.size
    lum_bytes = img.convert("L").tobytes()
    lum = [b / 255.0 for b in lum_bytes]

    # Periodic 5-tap smoothing for clean normal gradients
    hmap = [0.0] * (w * h)
    for y in range(h):
        ym = ((y - 1) % h) * w
        yc = y * w
        yp = ((y + 1) % h) * w
        for x in range(w):
            xm = (x - 1) % w
            xp = (x + 1) % w
            hmap[yc + x] = (
                lum[yc + x] * 4.0
                + lum[ym + x] + lum[yp + x]
                + lum[yc + xm] + lum[yc + xp]
            ) * 0.125

    n_buf = bytearray(w * h * 3)
    for y in range(h):
        ym = ((y - 1) % h) * w
        yc = y * w
        yp = ((y + 1) % h) * w
        for x in range(w):
            xm = (x - 1) % w
            xp = (x + 1) % w
            tl = hmap[ym + xm]
            tc = hmap[ym + x]
            tr = hmap[ym + xp]
            ml = hmap[yc + xm]
            mr = hmap[yc + xp]
            bl = hmap[yp + xm]
            bc = hmap[yp + x]
            br = hmap[yp + xp]
            dx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl)
            dy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr)
            nx = -dx * normal_strength
            ny = -dy * normal_strength
            inv = 1.0 / math.sqrt(nx * nx + ny * ny + 1.0)
            o = (yc + x) * 3
            n_buf[o] = max(0, min(255, int((nx * inv * 0.5 + 0.5) * 255.0)))
            n_buf[o + 1] = max(0, min(255, int((ny * inv * 0.5 + 0.5) * 255.0)))
            n_buf[o + 2] = max(0, min(255, int((inv * 0.5 + 0.5) * 255.0)))

    normal_img = Image.frombytes("RGB", (w, h), bytes(n_buf))

    r_min, r_max = rough_range
    l_min = min(lum)
    l_span = max(1e-4, max(lum) - l_min)
    r_buf = bytearray(w * h)
    for i, lv in enumerate(lum):
        nl = (lv - l_min) / l_span
        rv = r_max - nl * (r_max - r_min)
        r_buf[i] = max(0, min(255, int(rv * 255.0)))
    rough_img = Image.frombytes("L", (w, h), bytes(r_buf)).resize((256, 256), Image.Resampling.LANCZOS)
    return normal_img, rough_img


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    sheet_rows = []
    total_bytes = 0

    for name, pattern, n_str, r_range in SOURCES:
        matches = sorted(glob.glob(os.path.join(ARTIFACT_DIR, pattern)))
        if not matches:
            raise FileNotFoundError(f"Missing generated texture for {pattern}")
        src = Image.open(matches[-1]).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
        albedo_img = make_edge_seamless(src, border_frac=0.05)
        normal_img, rough_img = derive_normal_and_roughness(albedo_img, n_str, r_range)

        p_alb = os.path.join(OUT_DIR, f"{name}_albedo.jpg")
        p_nrm = os.path.join(OUT_DIR, f"{name}_normal.jpg")
        p_rgh = os.path.join(OUT_DIR, f"{name}_roughness.jpg")
        albedo_img.save(p_alb, format="JPEG", quality=84, optimize=True)
        normal_img.save(p_nrm, format="JPEG", quality=82, optimize=True)
        rough_img.save(p_rgh, format="JPEG", quality=78, optimize=True)

        sz = os.path.getsize(p_alb) + os.path.getsize(p_nrm) + os.path.getsize(p_rgh)
        total_bytes += sz
        print(f"Processed {name:22s}: {sz / 1024:6.1f} KB total (albedo+normal+roughness)")

        tile2 = Image.new("RGB", (256, 256))
        t128 = albedo_img.resize((128, 128), Image.Resampling.LANCZOS)
        tile2.paste(t128, (0, 0))
        tile2.paste(t128, (128, 0))
        tile2.paste(t128, (0, 128))
        tile2.paste(t128, (128, 128))
        n256 = normal_img.resize((256, 256), Image.Resampling.LANCZOS)
        r256 = rough_img.convert("RGB")
        sheet_rows.append((name, tile2, n256, r256))

    cw, ch = 256 * 3 + 32, len(sheet_rows) * 276 + 32
    sheet = Image.new("RGB", (cw, ch), (14, 12, 18))
    draw = ImageDraw.Draw(sheet)
    for idx, (name, tile2, n256, r256) in enumerate(sheet_rows):
        y = 16 + idx * 276
        sheet.paste(tile2, (8, y + 18))
        sheet.paste(n256, (8 + 264, y + 18))
        sheet.paste(r256, (8 + 528, y + 18))
        draw.text((12, y + 2), f"{name} (2x2 seamless tile | normal | roughness)", fill=(245, 198, 92))

    sheet_path = os.path.join(ARTIFACT_DIR, "qa_arpg_pbr_textures_sheet.png")
    sheet.save(sheet_path)
    print(f"Total PBR texture pack size: {total_bytes / 1024:.1f} KB ({total_bytes / (1024*1024):.2f} MB)")
    print(f"Saved contact sheet: {sheet_path}")


if __name__ == "__main__":
    main()
