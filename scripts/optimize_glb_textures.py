#!/usr/bin/env python3
"""
Lossless-geometry embedded texture optimizer for glTF 2.0 binary (.glb) models.
Resizes and re-encodes oversized embedded PNG/JPEG textures inside .glb files
to crisp, VRAM-friendly core glTF 2.0 JPEG textures (640px hero/boss, 512px demons,
256px weapons) while preserving 100% of geometry, UVs, joints, and skin weights.
"""
import glob
import io
import json
import os
import struct
from PIL import Image

MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'models', 'arpg')


def pad4(buf: bytes, pad_byte: bytes = b'\x00') -> bytes:
    rem = len(buf) % 4
    return buf if rem == 0 else buf + pad_byte * (4 - rem)


def target_size_for(filename: str) -> tuple[int, int]:
    if filename.startswith('w'):
        return 256, 85
    if filename.startswith('prop_') or filename in ('hero_marine_mk1.glb', 'hero_marine_mk4.glb', 'malakor_cocytus.glb'):
        return 640, 88
    return 512, 85


def optimize_glb(path: str) -> tuple[int, int, str]:
    raw = open(path, 'rb').read()
    orig_len = len(raw)
    if raw[:4] != b'glTF':
        raise ValueError(f'Not a GLB file: {path}')

    json_len, json_type = struct.unpack('<II', raw[12:20])
    assert json_type == 0x4E4F534A, 'Expected JSON chunk'
    gltf = json.loads(raw[20 : 20 + json_len].decode('utf-8'))

    bin_header_off = 20 + json_len
    bin_len, bin_type = struct.unpack('<II', raw[bin_header_off : bin_header_off + 8])
    assert bin_type == 0x004E4942, 'Expected BIN chunk'
    old_bin = raw[bin_header_off + 8 : bin_header_off + 8 + bin_len]

    images = gltf.get('images', [])
    bvs = gltf.get('bufferViews', [])
    if not images or not bvs:
        return orig_len, orig_len, 'no images'

    img_bv_map = {}
    for idx, im in enumerate(images):
        if 'bufferView' in im:
            img_bv_map[im['bufferView']] = idx

    max_dim, quality = target_size_for(os.path.basename(path))

    # Re-pack all bufferViews cleanly in order, re-encoding image bufferViews only
    new_bin_parts = []
    cur_off = 0
    note = ''
    for bv_idx, bv in enumerate(bvs):
        old_off = bv.get('byteOffset', 0)
        old_sz = bv['byteLength']
        chunk = old_bin[old_off : old_off + old_sz]

        if bv_idx in img_bv_map:
            im_obj = images[img_bv_map[bv_idx]]
            with Image.open(io.BytesIO(chunk)) as pil_im:
                orig_w, orig_h = pil_im.size
                has_alpha = pil_im.mode in ('RGBA', 'LA') and pil_im.getextrema()[-1][0] < 250
                if max(orig_w, orig_h) > max_dim:
                    scale = max_dim / max(orig_w, orig_h)
                    nw = max(64, int(round(orig_w * scale)))
                    nh = max(64, int(round(orig_h * scale)))
                    pil_im = pil_im.resize((nw, nh), Image.Resampling.LANCZOS)
                else:
                    nw, nh = orig_w, orig_h

                out_io = io.BytesIO()
                if has_alpha:
                    pil_im.save(out_io, format='PNG', optimize=True)
                    im_obj['mimeType'] = 'image/png'
                    fmt = 'png'
                else:
                    pil_im.convert('RGB').save(out_io, format='JPEG', quality=quality, optimize=True)
                    im_obj['mimeType'] = 'image/jpeg'
                    fmt = 'jpg'
                new_chunk = out_io.getvalue()
                if len(new_chunk) < len(chunk):
                    chunk = new_chunk
                    note = f'{orig_w}x{orig_h}->{nw}x{nh} {fmt}'
                else:
                    note = f'{orig_w}x{orig_h} kept'

        bv['byteOffset'] = cur_off
        bv['byteLength'] = len(chunk)
        padded = pad4(chunk, b'\x00')
        new_bin_parts.append(padded)
        cur_off += len(padded)

    new_bin = b''.join(new_bin_parts)
    if gltf.get('buffers'):
        gltf['buffers'][0]['byteLength'] = len(new_bin)

    new_json = pad4(json.dumps(gltf, separators=(',', ':')).encode('utf-8'), b' ')
    total_len = 12 + 8 + len(new_json) + 8 + len(new_bin)

    out_bytes = (
        struct.pack('<4sII', b'glTF', 2, total_len)
        + struct.pack('<II', len(new_json), 0x4E4F534A)
        + new_json
        + struct.pack('<II', len(new_bin), 0x004E4942)
        + new_bin
    )

    if len(out_bytes) < orig_len:
        with open(path, 'wb') as f:
            f.write(out_bytes)
        return orig_len, len(out_bytes), note
    return orig_len, orig_len, 'already optimal'


def main():
    files = sorted(
        glob.glob(os.path.join(MODEL_DIR, '*.glb'))
        + glob.glob(os.path.join(MODEL_DIR, 'props', '*.glb'))
    )
    total_before = 0
    total_after = 0
    for path in files:
        before, after, note = optimize_glb(path)
        total_before += before
        total_after += after
        pct = (1 - after / before) * 100 if before else 0
        print(f'{os.path.basename(path):32s} {before/1024:7.1f} KB -> {after/1024:7.1f} KB (-{pct:4.1f}%) [{note}]')
    saved_mb = (total_before - total_after) / (1024 * 1024)
    print(f'TOTAL: {total_before/1024/1024:.2f} MB -> {total_after/1024/1024:.2f} MB (saved {saved_mb:.2f} MB)')


if __name__ == '__main__':
    main()
