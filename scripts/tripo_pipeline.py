#!/usr/bin/env python3
"""
Tripo3D v3 API Pipeline & Local GLB Inspector for Coronado Cowboys
Zero external dependencies (Python 3 stdlib only).

Reads API key from $TRIPO_API_KEY or ~/.config/tripo/api_key (never printed or committed).

Commands:
  balance                                      Check current Tripo API USD balance (free)
  inspect <model.glb>                          Inspect triangles, vertices, textures & bones (free)
  generate --image <img.png> --out <out.glb>   Image -> 3D GLB (+ optional auto-rig)
  text --prompt "..." --out <out.glb>          Text -> 3D GLB (+ optional auto-rig)
  rig --input <model.glb|task_id> --out <out.glb>   Auto-rig an existing model
"""

import argparse
import json
import mimetypes
import os
import pathlib
import struct
import sys
import time
import urllib.error
import urllib.request
import uuid

BASE_URL = "https://openapi.tripo3d.ai/v3"
DEFAULT_KEY_PATH = pathlib.Path.home() / ".config" / "tripo" / "api_key"

ESTIMATED_COSTS_USD = {
    "text_h31": 0.20,
    "text_h35": 0.40,
    "image_h31": 0.30,
    "image_h35": 0.40,
    "rig": 0.25,
}


def load_api_key() -> str:
    env_key = os.environ.get("TRIPO_API_KEY", "").strip()
    if env_key:
        return env_key
    if DEFAULT_KEY_PATH.exists():
        key = DEFAULT_KEY_PATH.read_text(encoding="utf-8").strip()
        if key:
            return key
    raise RuntimeError(
        f"Tripo API key not found. Set TRIPO_API_KEY or store key at {DEFAULT_KEY_PATH}"
    )


def api_json(method: str, path: str, payload=None, timeout: int = 30) -> dict:
    key = load_api_key()
    url = f"{BASE_URL}{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Authorization": f"Bearer {key}"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", "replace")
        raise RuntimeError(f"Tripo HTTP {exc.code} on {path}: {err_body}") from exc
    if body.get("code", 0) != 0:
        raise RuntimeError(f"Tripo API error on {path}: {body}")
    return body


def upload_file(file_path: pathlib.Path) -> str:
    key = load_api_key()
    boundary = f"----TripoBoundary{uuid.uuid4().hex}"
    mime_type = mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
    file_bytes = file_path.read_bytes()
    header = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{file_path.name}"\r\n'
        f"Content-Type: {mime_type}\r\n\r\n"
    ).encode("utf-8")
    footer = f"\r\n--{boundary}--\r\n".encode("utf-8")
    body = header + file_bytes + footer
    req = urllib.request.Request(
        f"{BASE_URL}/files",
        data=body,
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": f"multipart/form-data; boundary={boundary}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            res = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", "replace")
        raise RuntimeError(f"Tripo upload HTTP {exc.code}: {err_body}") from exc
    token = res.get("data", {}).get("file_token")
    if not token:
        raise RuntimeError(f"Upload returned no file_token: {res}")
    return token


def wait_for_task(task_id: str, poll_sec: float = 3.0, timeout_sec: float = 420.0) -> dict:
    start = time.time()
    last_state = None
    while True:
        res = api_json("GET", f"/tasks/{task_id}")
        data = res.get("data", {})
        status = data.get("status", "unknown")
        progress = data.get("progress", 0)
        state_key = (status, progress)
        if state_key != last_state:
            print(f"  [task {task_id[:8]}] status={status} progress={progress}%", flush=True)
            last_state = state_key
        if status == "success":
            return data
        if status in ("failed", "cancelled", "banned", "expired"):
            raise RuntimeError(f"Tripo task {task_id} ended with status={status}: {data}")
        if time.time() - start > timeout_sec:
            raise TimeoutError(f"Timed out waiting for Tripo task {task_id}")
        time.sleep(poll_sec)


def download_url(url: str, out_path: pathlib.Path) -> pathlib.Path:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "CoronadoCowboys-TripoPipeline/1.0"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        out_path.write_bytes(resp.read())
    return out_path


def extract_model_url(task_data: dict) -> str:
    output = task_data.get("output") or {}
    for key in ("model_url", "pbr_model", "model", "base_model"):
        val = output.get(key)
        if isinstance(val, str) and val.startswith("http"):
            return val
    raise RuntimeError(f"No downloadable model URL found in task output: {output}")


def inspect_glb(glb_path: pathlib.Path) -> dict:
    raw = glb_path.read_bytes()
    if len(raw) < 20 or raw[:4] != b"glTF":
        raise ValueError(f"{glb_path} is not a valid binary glTF (.glb) file")
    version, total_len = struct.unpack_from("<II", raw, 4)
    chunk0_len, chunk0_type = struct.unpack_from("<II", raw, 12)
    if chunk0_type != 0x4E4F534A:
        raise ValueError("First GLB chunk is not JSON")
    gltf = json.loads(raw[20 : 20 + chunk0_len].decode("utf-8"))

    accessors = gltf.get("accessors", [])
    meshes = gltf.get("meshes", [])
    nodes = gltf.get("nodes", [])
    skins = gltf.get("skins", [])
    images = gltf.get("images", [])
    animations = gltf.get("animations", [])

    total_tris = 0
    total_verts = 0
    min_b = [float("inf")] * 3
    max_b = [float("-inf")] * 3

    for mesh in meshes:
        for prim in mesh.get("primitives", []):
            pos_idx = prim.get("attributes", {}).get("POSITION")
            if pos_idx is not None and pos_idx < len(accessors):
                acc = accessors[pos_idx]
                total_verts += acc.get("count", 0)
                if "min" in acc and "max" in acc:
                    for k in range(3):
                        min_b[k] = min(min_b[k], acc["min"][k])
                        max_b[k] = max(max_b[k], acc["max"][k])
            if "indices" in prim and prim["indices"] < len(accessors):
                total_tris += accessors[prim["indices"]].get("count", 0) // 3
            elif pos_idx is not None and pos_idx < len(accessors):
                total_tris += accessors[pos_idx].get("count", 0) // 3

    joint_names = []
    for skin in skins:
        for j_idx in skin.get("joints", []):
            if j_idx < len(nodes):
                joint_names.append(nodes[j_idx].get("name", f"joint_{j_idx}"))

    hand_sockets = [
        n for n in joint_names
        if any(tok in n.lower() for tok in ("righthand", "hand_r", "lefthand", "hand_l", "head", "tail"))
    ]

    return {
        "file": str(glb_path),
        "size_kb": round(len(raw) / 1024.0, 1),
        "gltf_version": version,
        "meshes": len(meshes),
        "triangles": total_tris,
        "vertices": total_verts,
        "textures": len(images),
        "skins": len(skins),
        "joints_count": len(joint_names),
        "key_sockets": hand_sockets[:16],
        "animations": [a.get("name", "clip") for a in animations],
        "bounds_size": [round(max_b[k] - min_b[k], 3) for k in range(3)] if min_b[0] < 1e9 else None,
    }


def run_rig_step(input_ref: str, rig_type: str, spec: str, rig_model: str = "v3.0-20260909") -> dict:
    payload = {
        "input": input_ref,
        "model": rig_model,
        "rig_type": rig_type,
        "out_format": "glb",
    }
    if rig_type == "biped" and spec:
        payload["spec"] = spec
    res = api_json("POST", "/animations/rig", payload)
    task_id = res["data"]["task_id"]
    print(f"Submitted auto-rig task {task_id} (rig_type={rig_type}, spec={spec})", flush=True)
    return wait_for_task(task_id)


def cmd_balance(_args):
    res = api_json("GET", "/account/balance")
    data = res.get("data", {})
    print(json.dumps(data, indent=2))


def cmd_inspect(args):
    info = inspect_glb(pathlib.Path(args.file))
    print(json.dumps(info, indent=2))


def cmd_generate(args):
    img_path = pathlib.Path(args.image)
    print(f"Uploading concept image: {img_path} ...", flush=True)
    file_token = upload_file(img_path)
    payload = {
        "input": file_token,
        "model": args.model,
        "texture": True,
        "pbr": args.pbr.lower() == "true",
        "texture_quality": args.texture_quality,
    }
    if args.face_limit:
        payload["face_limit"] = args.face_limit
    res = api_json("POST", "/generation/image-to-model", payload)
    gen_task_id = res["data"]["task_id"]
    print(f"Submitted image-to-model task {gen_task_id} (model={args.model})", flush=True)
    gen_data = wait_for_task(gen_task_id)

    final_data = gen_data
    if args.rig and args.rig != "none":
        rig_type = "biped" if args.rig == "mixamo" else args.rig
        spec = "mixamo" if rig_type == "biped" else ""
        final_data = run_rig_step(gen_task_id, rig_type, spec)

    model_url = extract_model_url(final_data)
    out_path = pathlib.Path(args.out)
    print(f"Downloading GLB -> {out_path} ...", flush=True)
    download_url(model_url, out_path)
    info = inspect_glb(out_path)
    print("GLB Ready:", json.dumps(info, indent=2))


def cmd_text(args):
    payload = {
        "prompt": args.prompt,
        "model": args.model,
        "texture": True,
        "pbr": args.pbr.lower() == "true",
        "texture_quality": args.texture_quality,
    }
    if args.face_limit:
        payload["face_limit"] = args.face_limit
    res = api_json("POST", "/generation/text-to-model", payload)
    gen_task_id = res["data"]["task_id"]
    print(f"Submitted text-to-model task {gen_task_id} (model={args.model})", flush=True)
    gen_data = wait_for_task(gen_task_id)

    final_data = gen_data
    if args.rig and args.rig != "none":
        rig_type = "biped" if args.rig == "mixamo" else args.rig
        spec = "mixamo" if rig_type == "biped" else ""
        final_data = run_rig_step(gen_task_id, rig_type, spec)

    model_url = extract_model_url(final_data)
    out_path = pathlib.Path(args.out)
    print(f"Downloading GLB -> {out_path} ...", flush=True)
    download_url(model_url, out_path)
    info = inspect_glb(out_path)
    print("GLB Ready:", json.dumps(info, indent=2))


def cmd_rig(args):
    inp = args.input
    if pathlib.Path(inp).exists():
        print(f"Uploading local model for rigging: {inp} ...", flush=True)
        inp = upload_file(pathlib.Path(inp))
    rig_data = run_rig_step(inp, args.rig_type, args.spec)
    model_url = extract_model_url(rig_data)
    out_path = pathlib.Path(args.out)
    print(f"Downloading Rigged GLB -> {out_path} ...", flush=True)
    download_url(model_url, out_path)
    info = inspect_glb(out_path)
    print("Rigged GLB Ready:", json.dumps(info, indent=2))


def main():
    parser = argparse.ArgumentParser(description="Tripo3D v3 API Pipeline for Coronado Cowboys")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("balance", help="Check Tripo API USD balance (free)")

    p_insp = sub.add_parser("inspect", help="Inspect a local .glb file (free)")
    p_insp.add_argument("file", help="Path to .glb file")

    p_gen = sub.add_parser("generate", help="Image-to-3D + optional auto-rig")
    p_gen.add_argument("--image", required=True, help="Local PNG/JPG concept art path")
    p_gen.add_argument("--out", required=True, help="Destination .glb path")
    p_gen.add_argument("--model", default="v3.1-20260211", help="Tripo model version")
    p_gen.add_argument("--pbr", default="false", help="true or false (baked diffuse often looks cleaner)")
    p_gen.add_argument("--texture-quality", default="standard", choices=["fast", "standard", "detailed"])
    p_gen.add_argument("--face-limit", type=int, default=0, help="Optional max faces (0 = adaptive)")
    p_gen.add_argument("--rig", default="none", help="none | mixamo | biped | quadruped | avian | others")

    p_txt = sub.add_parser("text", help="Text-to-3D + optional auto-rig")
    p_txt.add_argument("--prompt", required=True, help="3D generation prompt")
    p_txt.add_argument("--out", required=True, help="Destination .glb path")
    p_txt.add_argument("--model", default="v3.1-20260211", help="Tripo model version")
    p_txt.add_argument("--pbr", default="false", help="true or false")
    p_txt.add_argument("--texture-quality", default="standard", choices=["fast", "standard", "detailed"])
    p_txt.add_argument("--face-limit", type=int, default=0, help="Optional max faces (0 = adaptive)")
    p_txt.add_argument("--rig", default="none", help="none | mixamo | biped | quadruped | avian | others")

    p_rig = sub.add_parser("rig", help="Auto-rig an existing .glb or task_id")
    p_rig.add_argument("--input", required=True, help="Local .glb path or Tripo task_id")
    p_rig.add_argument("--out", required=True, help="Destination rigged .glb path")
    p_rig.add_argument("--rig-type", default="biped", help="biped | quadruped | avian | serpentine | others")
    p_rig.add_argument("--spec", default="mixamo", help="mixamo | tripo | unity | unreal (for biped)")

    args = parser.parse_args()
    dispatch = {
        "balance": cmd_balance,
        "inspect": cmd_inspect,
        "generate": cmd_generate,
        "text": cmd_text,
        "rig": cmd_rig,
    }
    dispatch[args.cmd](args)


if __name__ == "__main__":
    main()
