#!/usr/bin/env python3
"""
Automated 13-Demon + 6-Weapon Dante's Inferno Bestiary Builder (Tripo3D v3 API)
Resumable batch runner: skips any .glb already saved in public/assets/models/arpg/.

Usage:
  python3 scripts/tripo_build_bestiary.py --dry-run
  python3 scripts/tripo_build_bestiary.py --floor 1
  python3 scripts/tripo_build_bestiary.py --all
"""

import argparse
import json
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tripo_pipeline as tp

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
CONCEPT_DIR = REPO_ROOT / "public" / "assets" / "concept" / "arpg"
OUT_DIR = REPO_ROOT / "public" / "assets" / "models" / "arpg"

# Complete 13-demon + 6-weapon manifest mapped to engine rigTypes & archetypes
BESTIARY_JOBS = [
    # Floor 1: S-4 Catacomb Vault / Outer Vestibule
    {"id": "malebranche_harrier", "floor": 1, "kind": "demon", "concept": "01_malebranche_harrier.jpg", "rig": "mixamo",    "weapon": "w1_malebranche_pitchfork"},
    {"id": "stygian_hound",       "floor": 1, "kind": "demon", "concept": "02_stygian_hound.jpg",       "rig": "quadruped", "weapon": None},
    {"id": "geryon_warder",       "floor": 1, "kind": "demon", "concept": "03_geryon_warder.jpg",       "rig": "mixamo",    "weapon": "w2_geryon_halberd"},
    {"id": "w1_malebranche_pitchfork", "floor": 1, "kind": "weapon", "concept": "w1_malebranche_pitchfork.jpg", "rig": "none", "weapon": None},
    {"id": "w2_geryon_halberd",        "floor": 1, "kind": "weapon", "concept": "w2_geryon_halberd.jpg",        "rig": "none", "weapon": None},

    # Floor 2: Basalt Foundry / City of Dis
    {"id": "cerberean_hound",     "floor": 2, "kind": "demon", "concept": "04_cerberean_hound.jpg",     "rig": "quadruped", "weapon": None},
    {"id": "phlegethon_wraith",   "floor": 2, "kind": "demon", "concept": "05_phlegethon_wraith.jpg",   "rig": "mixamo",    "weapon": "w5_censer_whip"},
    {"id": "crete_minotaur",      "floor": 2, "kind": "demon", "concept": "06_crete_minotaur.jpg",      "rig": "mixamo",    "weapon": "w3_minotaur_axe"},
    {"id": "w3_minotaur_axe",     "floor": 2, "kind": "weapon", "concept": "w3_minotaur_axe.jpg",       "rig": "none",      "weapon": None},

    # Floor 3: Calcified Reliquary / Wood of Suicides
    {"id": "thornwood_harpy",     "floor": 3, "kind": "demon", "concept": "07_thornwood_harpy.jpg",     "rig": "mixamo",    "weapon": None},
    {"id": "fallen_ophanim",      "floor": 3, "kind": "demon", "concept": "08_fallen_ophanim.jpg",      "rig": "none",      "weapon": None},
    {"id": "ossuary_iron_knight", "floor": 3, "kind": "demon", "concept": "09_ossuary_knight.jpg",      "rig": "mixamo",    "weapon": "w4_ossuary_flail"},
    {"id": "w4_ossuary_flail",    "floor": 3, "kind": "weapon", "concept": "w4_ossuary_flail.jpg",      "rig": "none",      "weapon": None},

    # Floor 4: Crimson Crypt / Malebolge
    {"id": "scourge_flagellant",  "floor": 4, "kind": "demon", "concept": "10_scourge_flagellant.jpg",  "rig": "mixamo",    "weapon": "w5_censer_whip"},
    {"id": "gluttony_bile_choir", "floor": 4, "kind": "demon", "concept": "11_gluttony_bile_choir.jpg", "rig": "mixamo",    "weapon": None},
    {"id": "barbariccia_fiend",   "floor": 4, "kind": "demon", "concept": "12_barbariccia_fiend.jpg",   "rig": "mixamo",    "weapon": "w1_malebranche_pitchfork"},
    {"id": "w5_censer_whip",      "floor": 4, "kind": "weapon", "concept": "w5_censer_whip.jpg",        "rig": "none",      "weapon": None},

    # Floor 5: Abyssal Sanctum / Cocytus Boss
    {"id": "malakor_cocytus",     "floor": 5, "kind": "demon", "concept": "13_malakor_cocytus.jpg",     "rig": "mixamo",    "weapon": "w6_malakor_glaive"},
    {"id": "w6_malakor_glaive",   "floor": 5, "kind": "weapon", "concept": "w6_malakor_glaive.jpg",     "rig": "none",      "weapon": None},
]


def estimate_job_cost(job: dict) -> float:
    cost = 0.30  # H3.1 Image-to-3D Standard Texture
    if job["rig"] != "none":
        cost += 0.25  # Auto-Rig v3.0
    return cost


def main():
    parser = argparse.ArgumentParser(description="Batch-build Dante's Inferno Bestiary GLBs via Tripo v3")
    parser.add_argument("--floor", type=int, default=0, help="Only build a specific floor (1..5)")
    parser.add_argument("--only", nargs="*", help="Only build specific job IDs")
    parser.add_argument("--all", action="store_true", help="Build all 19 jobs (13 demons + 6 weapons)")
    parser.add_argument("--dry-run", action="store_true", help="Print plan & estimated USD cost without calling API")
    parser.add_argument("--force", action="store_true", help="Overwrite existing .glb files")
    parser.add_argument("--model", default="v3.1-20260211", help="Tripo H-series model version")
    args = parser.parse_args()

    jobs = list(BESTIARY_JOBS)
    if args.only:
        wanted = set(args.only)
        jobs = [j for j in jobs if j["id"] in wanted]
    elif args.floor:
        jobs = [j for j in jobs if j["floor"] == args.floor]
    elif not args.all and not args.dry_run:
        parser.error("Specify --dry-run, --floor N, --only ID..., or --all")

    pending = []
    for job in jobs:
        out_glb = OUT_DIR / f"{job['id']}.glb"
        if out_glb.exists() and not args.force:
            continue
        pending.append(job)

    est_total = sum(estimate_job_cost(j) for j in pending)
    bal_data = tp.api_json("GET", "/account/balance").get("data", {})
    balance = float(bal_data.get("balance", 0.0))

    print(f"Tripo v3 Balance: ${balance:.2f} USD | Pending jobs: {len(pending)}/{len(jobs)} | Est. cost: ${est_total:.2f} USD")
    for j in pending:
        print(f"  - [F{j['floor']}] {j['id']:28s} rig={j['rig']:10s} est=${estimate_job_cost(j):.2f} ({j['concept']})")

    if args.dry_run:
        return

    if balance + 1e-6 < est_total:
        print(
            f"ABORTING: Balance ${balance:.2f} is below estimated batch cost ${est_total:.2f}. "
            "Top up at https://developers.tripo3d.ai or pass --floor 1 to run a smaller batch.",
            file=sys.stderr,
        )
        sys.exit(2)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest_path = OUT_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text("utf-8")) if manifest_path.exists() else {"models": {}}

    for idx, job in enumerate(pending, 1):
        concept_path = CONCEPT_DIR / job["concept"]
        out_glb = OUT_DIR / f"{job['id']}.glb"
        raw_unrigged_glb = OUT_DIR / "_raw" / f"{job['id']}_unrigged.glb"
        print(f"\n[{idx}/{len(pending)}] Building {job['id']} from {concept_path.name} (rig={job['rig']})...", flush=True)

        token = tp.upload_file(concept_path)
        gen_payload = {
            "input": token,
            "model": args.model,
            "texture": True,
            "pbr": False,  # Crisp baked diffuse shading matches dark medieval woodcut look best
            "texture_quality": "standard",
            "orientation": "align_image",
        }
        gen_res = tp.api_json("POST", "/generation/image-to-model", gen_payload)
        gen_task_id = gen_res["data"]["task_id"]
        print(f"  image-to-model task={gen_task_id}", flush=True)
        gen_data = tp.wait_for_task(gen_task_id)

        final_data = gen_data
        rig_used = "none"
        if job["rig"] != "none":
            # Save raw unrigged backup in case we ever want to re-rig without regenerating geometry
            try:
                tp.download_url(tp.extract_model_url(gen_data), raw_unrigged_glb)
            except Exception as exc:
                print(f"  warning: could not save raw unrigged backup: {exc}", flush=True)

            rig_type = "biped" if job["rig"] == "mixamo" else job["rig"]
            spec = "mixamo" if rig_type == "biped" else ""
            try:
                final_data = tp.run_rig_step(gen_task_id, rig_type, spec)
                rig_used = job["rig"]
            except Exception as exc:
                print(f"  warning: rig_type={rig_type} failed ({exc}); retrying with rig_type=others...", flush=True)
                try:
                    final_data = tp.run_rig_step(gen_task_id, "others", "")
                    rig_used = "others"
                except Exception as exc2:
                    print(f"  warning: fallback rig failed ({exc2}); saving textured unrigged mesh.", flush=True)
                    final_data = gen_data
                    rig_used = "none"

        tp.download_url(tp.extract_model_url(final_data), out_glb)
        info = tp.inspect_glb(out_glb)
        info["floor"] = job["floor"]
        info["kind"] = job["kind"]
        info["rig_used"] = rig_used
        info["weapon"] = job["weapon"]
        info["gen_task_id"] = gen_task_id
        manifest["models"][job["id"]] = info
        manifest["updated_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        print(
            f"  SAVED {out_glb.name} ({info['size_kb']} KB, {info['triangles']} tris, "
            f"{info['joints_count']} joints, sockets={info['key_sockets'][:5]})",
            flush=True,
        )

    end_bal = float(tp.api_json("GET", "/account/balance").get("data", {}).get("balance", 0.0))
    print(f"\nBatch complete! Remaining Tripo API Balance: ${end_bal:.2f} USD")


if __name__ == "__main__":
    main()
