#!/usr/bin/env python3
"""Batch-process Pit Pilot Portrait renders to crisp 256x256 PNGs and build a 5x2 QA contact sheet.

Pure Pillow implementation (no numpy).
"""

from __future__ import annotations

import glob
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO_ROOT = Path("/home/antigravity/CitrousRapture/coronado-cowboys")
SOURCE_DIR = Path("/home/antigravity/.gemini/jetski/brain/4e72ff9ca3ccb31c422fad48c5937fe2")
CONTACT_SHEET_PATH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "80f38925-de57-4a93-80c7-faf92272980b/qa_pit_portraits_sheet.png"
)

TARGET_SIZE = 256

# (source_prefix, label, target_relative_path, flip_horizontal)
PORTRAITS = [
    ("pit_v2_rookie", "1. ROOKIE", "public/assets/pit_portrait_rookie.png", False),
    ("pit_v2_callahan", "2. TG CALLAHAN", "public/assets/pit_portrait_tg_callahan.png", False),
    ("pit_v2_reyes", "3. TG REYES", "public/assets/pit_portrait_tg_reyes.png", False),
    ("pit_v2_phantom", "4. MYTHIC PHANTOM", "public/assets/pit_portrait_mythic_phantom.png", False),
    ("pit_v2_valkyrie", "5. MYTHIC VALKYRIE", "public/assets/pit_portrait_mythic_valkyrie.png", False),
    ("pit_v2_specter", "6. MYTHIC SPECTER", "public/assets/pit_portrait_mythic_specter.png", False),
    ("pit_v2_scrapper", "7. BONEYARD SCRAPPER", "public/assets/pit/portrait_boneyard_scrapper.png", False),
    ("pit_v2_milspec", "8. MIL-SPEC VET", "public/assets/pit/portrait_milspec_vet.png", True),
    ("pit_v2_wso", "9. CLASSIFIED WSO", "public/assets/pit/portrait_classified_wso.png", False),
    ("pit_v2_nightops", "10. NIGHT-OPS ACE", "public/assets/pit/portrait_nightops_ace.png", False),
]


def find_latest_source(prefix: str) -> Path:
    matches = sorted(
        glob.glob(str(SOURCE_DIR / f"{prefix}_*.*")),
        key=os.path.getmtime,
    )
    if not matches:
        raise FileNotFoundError(f"No generated image found matching {prefix}_* in {SOURCE_DIR}")
    return Path(matches[-1])


def center_crop_square(img: Image.Image) -> Image.Image:
    w, h = img.size
    if w == h:
        return img
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    return img.crop((left, top, left + side, top + side))


def load_font(size: int) -> ImageFont.ImageFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def process_all() -> None:
    processed: list[tuple[str, str, Image.Image, int]] = []

    for prefix, label, rel_target, flip_h in PORTRAITS:
        src_path = find_latest_source(prefix)
        out_path = REPO_ROOT / rel_target
        out_path.parent.mkdir(parents=True, exist_ok=True)

        with Image.open(src_path) as im:
            im = im.convert("RGB")
            im = center_crop_square(im)
            if flip_h:
                im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            im = im.resize((TARGET_SIZE, TARGET_SIZE), Image.Resampling.LANCZOS)
            # Subtle post-resize sharpening to preserve painterly brushwork at 256x256
            im = im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=45, threshold=3))
            im.save(out_path, format="PNG", optimize=True)
            size_bytes = out_path.stat().st_size
            processed.append((label, rel_target, im.copy(), size_bytes))

    # Build 5x2 labeled contact sheet
    cols, rows = 5, 2
    pad = 18
    header_h = 46
    label_h = 38
    cell_w = TARGET_SIZE
    cell_h = TARGET_SIZE + label_h

    sheet_w = pad + cols * (cell_w + pad)
    sheet_h = header_h + pad + rows * (cell_h + pad)

    sheet = Image.new("RGB", (sheet_w, sheet_h), (14, 18, 26))
    draw = ImageDraw.Draw(sheet)
    title_font = load_font(18)
    label_font = load_font(13)
    sub_font = load_font(10)

    draw.text(
        (pad, 13),
        "CORONADO COWBOYS  |  PIT PILOT PORTRAITS QA SHEET (256x256 PNG, 10/10)",
        fill=(232, 214, 168),
        font=title_font,
    )

    for idx, (label, rel_target, img, size_bytes) in enumerate(processed):
        r = idx // cols
        c = idx % cols
        x = pad + c * (cell_w + pad)
        y = header_h + pad + r * (cell_h + pad)

        # Crisp 1px brass frame around tile
        draw.rectangle(
            [x - 2, y - 2, x + TARGET_SIZE + 1, y + TARGET_SIZE + 1],
            outline=(110, 96, 68),
            width=1,
        )
        sheet.paste(img, (x, y))

        fname = Path(rel_target).name
        kb = size_bytes / 1024.0
        draw.text((x + 2, y + TARGET_SIZE + 5), label, fill=(242, 236, 222), font=label_font)
        draw.text((x + 2, y + TARGET_SIZE + 21), f"{fname} ({kb:.1f} KB)", fill=(154, 166, 184), font=sub_font)

    CONTACT_SHEET_PATH.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(CONTACT_SHEET_PATH, format="PNG", optimize=True)

    print("Processed 10 Pit Pilot Portraits:")
    for label, rel_target, _, size_bytes in processed:
        print(f"  {label:<22} -> {rel_target:<48} ({size_bytes:,} bytes)")
    print(f"Contact sheet saved -> {CONTACT_SHEET_PATH} ({CONTACT_SHEET_PATH.stat().st_size:,} bytes)")


if __name__ == "__main__":
    process_all()
