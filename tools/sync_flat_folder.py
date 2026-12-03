#!/usr/bin/env python3
"""
Flat sequential folder sync tool for `masha-vn-mvp` final production polish.

Creates/syncs ONE completely flat folder (zero subfolders):
  `00_ФИНАЛЬНАЯ_СБОРКА_КАДРЫ_ПО_ПОРЯДКУ/`
with every active cover, background, story frame, sprite, video, avatar, and item
numbered strictly in the exact order of first appearance in the game!

Usage:
  python3 masha-vn-mvp/tools/sync_flat_folder.py --export
  python3 masha-vn-mvp/tools/sync_flat_folder.py --pull [--dry-run]
"""

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from PIL import Image

TOOLS_DIR = Path(__file__).resolve().parent
MVP_DIR = TOOLS_DIR.parent
WS_DIR = MVP_DIR.parent
FLAT_DIR = WS_DIR / "00_ФИНАЛЬНАЯ_СБОРКА_КАДРЫ_ПО_ПОРЯДКУ"
MANIFEST_PATH = FLAT_DIR / ".sync_manifest.json"
CLEAN_ALPHA_SCRIPT = TOOLS_DIR / "clean_alpha_and_avatars.py"

STORY_ORDER = [
    ("CH1_intro1", "scripts/story/chapter_1_intro/intro_1.js"),
    ("CH1_intro2", "scripts/story/chapter_1_intro/intro_2.js"),
    ("CH1_intro3", "scripts/story/chapter_1_intro/intro_3.js"),
    ("CH1_intro4", "scripts/story/chapter_1_intro/intro_4.js"),
    ("CH1_intro5", "scripts/story/chapter_1_intro/intro_5.js"),
    ("CH1_intro6", "scripts/story/chapter_1_intro/intro_6.js"),
    ("CH2_s1", "scripts/story/chapter_2_penthouse/ch2_1.js"),
    ("CH2_s2", "scripts/story/chapter_2_penthouse/ch2_2.js"),
    ("CH2_s3", "scripts/story/chapter_2_penthouse/ch2_3.js"),
    ("CH2_s4", "scripts/story/chapter_2_penthouse/ch2_4.js"),
    ("CH2_s5", "scripts/story/chapter_2_penthouse/ch2_5.js"),
    ("CH2_s6", "scripts/story/chapter_2_penthouse/ch2_6.js"),
    ("CH3_s1", "scripts/story/chapter_3_arbat/ch3_1.js"),
    ("CH3_s2", "scripts/story/chapter_3_arbat/ch3_2.js"),
    ("CH3_s3", "scripts/story/chapter_3_arbat/ch3_3.js"),
    ("CH3_s4", "scripts/story/chapter_3_arbat/ch3_4.js"),
    ("CH3_s5", "scripts/story/chapter_3_arbat/ch3_5.js"),
    ("CH4_s1", "scripts/story/chapter_4_return/ch4_1.js"),
    ("CH4_s2", "scripts/story/chapter_4_return/ch4_2.js"),
]

ASSET_RE = re.compile(r"(?:\./)?(assets/[A-Za-z0-9_./-]+\.(?:webp|png|jpg|jpeg|mp4|webm))")
IMG_EXTS = {".png", ".jpg", ".jpeg", ".webp"}
VID_EXTS = {".mp4", ".webm"}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def classify_rel(game_rel: str):
    if game_rel == "assets/ui/title_cover.webp":
        return "cover", "ОБЛОЖКА"
    if game_rel.startswith("assets/story/"):
        return "story", "КАДР"
    if game_rel.startswith("assets/locations/"):
        return "bg", "ФОН"
    if game_rel.startswith("assets/sprites/"):
        return "sprite", "СПРАЙТ"
    if game_rel.startswith("assets/videos/"):
        return "video", "ВИДЕО"
    if game_rel.startswith("assets/characters/"):
        return "avatar", "АВАТАР"
    if game_rel.startswith("assets/items/"):
        return "item", "УЛИКА"
    return "other", "АССЕТ"


def short_slug(game_rel: str) -> str:
    p = Path(game_rel)
    parts = p.parts
    stem = p.stem
    # Include parent folder for sprites/locations so names stay crystal clear
    if game_rel.startswith("assets/sprites/") and len(parts) >= 4:
        return f"{parts[-2]}_{stem}"
    if game_rel.startswith("assets/locations/"):
        if "penthouse" in parts and len(parts) >= 5:
            return f"penthouse_{parts[-2]}_{stem}"
        return f"{parts[-2]}_{stem}"
    if game_rel.startswith("assets/videos/"):
        return f"{parts[-2]}_{stem}"
    return stem


def collect_ordered_assets():
    seen = set()
    ordered = []

    def add(game_rel: str, tag: str, num_override=None):
        if game_rel in seen:
            return
        src = MVP_DIR / game_rel
        if not src.exists():
            return
        seen.add(game_rel)
        kind, kind_ru = classify_rel(game_rel)
        ordered.append({
            "game_rel": game_rel,
            "tag": tag,
            "kind": kind,
            "kind_ru": kind_ru,
            "slug": short_slug(game_rel),
            "num_override": num_override,
        })

    # 000: Title Cover
    add("assets/ui/title_cover.webp", "МЕНЮ", num_override=0)

    # 001..N: Exact first-appearance order across all 17 story scripts
    for scene_tag, rel_js in STORY_ORDER:
        js_path = MVP_DIR / rel_js
        if not js_path.exists():
            continue
        text = js_path.read_text(encoding="utf-8", errors="ignore")
        # Ignore commented-out lines
        for line in text.splitlines():
            stripped = line.strip()
            if stripped.startswith("//"):
                continue
            for m in ASSET_RE.finditer(line):
                add(m.group(1), scene_tag)

    # 900+: Avatars, Sandbox Items & extra Penthouse free-roam BGs, unused backup videos
    avatars = [
        "assets/characters/masha/masha_avatar.webp",
        "assets/characters/katya/katya_avatar.webp",
        "assets/characters/katya/katya_glow_avatar.webp",
        "assets/characters/lenka/lenka_avatar.webp",
        "assets/characters/mc/artyom_sheet.webp",
    ]
    n = 901
    for av in avatars:
        if av not in seen and (MVP_DIR / av).exists():
            add(av, "АВАТАРЫ", num_override=n)
            n += 1

    sandbox_js = MVP_DIR / "scripts/sandbox/penthouse_free_roam.js"
    if sandbox_js.exists():
        n = 910
        text = sandbox_js.read_text(encoding="utf-8", errors="ignore")
        for m in ASSET_RE.finditer(text):
            rel = m.group(1)
            if rel not in seen and (MVP_DIR / rel).exists():
                add(rel, "ПЕНТХАУС_УЛИКИ", num_override=n)
                n += 1

    # Any remaining sprites/videos on disk not yet referenced in story scripts
    n = 950
    for sub in ["assets/sprites", "assets/videos"]:
        base = MVP_DIR / sub
        if not base.exists():
            continue
        for f in sorted(base.rglob("*")):
            if not f.is_file() or f.name.startswith("."):
                continue
            if f.suffix.lower() not in (IMG_EXTS | VID_EXTS):
                continue
            rel = f.relative_to(MVP_DIR).as_posix()
            if rel not in seen:
                add(rel, "РЕЗЕРВ", num_override=n)
                n += 1

    return ordered


def export_flat():
    FLAT_DIR.mkdir(parents=True, exist_ok=True)
    # Remove any previously exported numbered files managed by manifest, keep any user-added files intact
    old_managed = set()
    if MANIFEST_PATH.exists():
        try:
            old_m = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
            for item in old_m.get("items", []):
                old_managed.add(item["flat_name"])
        except Exception:
            pass
    for fn in old_managed:
        p = FLAT_DIR / fn
        if p.exists():
            p.unlink()

    ordered = collect_ordered_assets()
    manifest_items = []
    seq = 1

    for entry in ordered:
        if entry["num_override"] is not None:
            num = entry["num_override"]
        else:
            num = seq
            seq += 1

        src = MVP_DIR / entry["game_rel"]
        is_video = entry["kind"] == "video"
        ext = src.suffix.lower() if is_video else ".png"
        flat_name = f"{num:03d}__{entry['tag']}__{entry['kind_ru']}__{entry['slug']}{ext}"
        dst = FLAT_DIR / flat_name

        if is_video:
            shutil.copy2(src, dst)
        else:
            im = Image.open(src)
            has_alpha = im.mode in ("RGBA", "LA") or ("transparency" in im.info)
            if entry["kind"] in ("sprite", "item", "avatar") or has_alpha:
                im = im.convert("RGBA")
            else:
                im = im.convert("RGB")
            im.save(dst, "PNG", compress_level=3)

        manifest_items.append({
            "num": f"{num:03d}",
            "flat_name": flat_name,
            "game_rel": entry["game_rel"],
            "kind": entry["kind"],
            "tag": entry["tag"],
            "sha256": sha256_file(dst),
            "size": dst.stat().st_size,
        })

    MANIFEST_PATH.write_text(
        json.dumps({"version": 1, "total": len(manifest_items), "items": manifest_items}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    counts = {}
    for it in manifest_items:
        counts[it["kind"]] = counts.get(it["kind"], 0) + 1
    print(f"Exported {len(manifest_items)} flat sequential files to:\n  {FLAT_DIR}")
    print("Breakdown:", json.dumps(counts, ensure_ascii=False))


def convert_image_to_webp(src: Path, dst: Path, kind: str):
    im = Image.open(src)
    # Detect bright chroma-green background on sprites (#00FF00) and clean via clean_alpha_and_avatars if needed
    if kind == "sprite":
        rgb_check = im.convert("RGB")
        corners = [
            rgb_check.getpixel((2, 2)),
            rgb_check.getpixel((rgb_check.width - 3, 2)),
            rgb_check.getpixel((2, rgb_check.height - 3)),
            rgb_check.getpixel((rgb_check.width - 3, rgb_check.height - 3)),
        ]
        is_chroma = sum(1 for r, g, b in corners if g > 170 and g > r + 60 and g > b + 60) >= 3
        if is_chroma and CLEAN_ALPHA_SCRIPT.exists():
            # Let Pillow remove basic chroma green cleanly if user drops green-screen sprite
            rgba = im.convert("RGBA")
            px = rgba.load()
            w, h = rgba.size
            for y in range(h):
                for x in range(w):
                    r, g, b, a = px[x, y]
                    if g > 150 and g > r + 45 and g > b + 45:
                        px[x, y] = (0, 0, 0, 0)
            im = rgba
        else:
            im = im.convert("RGBA")
        # Resize preserving aspect if larger than 1080x1920
        im.thumbnail((1080, 1920), Image.Resampling.LANCZOS)
        dst.parent.mkdir(parents=True, exist_ok=True)
        im.save(dst, "WEBP", quality=88, method=6)
    elif kind == "avatar":
        im = im.convert("RGBA")
        im.thumbnail((512, 512), Image.Resampling.LANCZOS)
        dst.parent.mkdir(parents=True, exist_ok=True)
        im.save(dst, "WEBP", quality=90, method=6)
    elif kind == "item":
        has_alpha = im.mode in ("RGBA", "LA") or ("transparency" in im.info)
        im = im.convert("RGBA" if has_alpha else "RGB")
        im.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
        dst.parent.mkdir(parents=True, exist_ok=True)
        im.save(dst, "WEBP", quality=90, method=6)
    else:
        im = im.convert("RGB")
        # Keep crisp 9:16 mobile resolution (max 900x1600)
        if im.width > 900 or im.height > 1600:
            im.thumbnail((900, 1600), Image.Resampling.LANCZOS)
        dst.parent.mkdir(parents=True, exist_ok=True)
        im.save(dst, "WEBP", quality=88, method=6)


def pull_changes(dry_run: bool = False):
    if not MANIFEST_PATH.exists():
        print("Manifest not found. Run --export first.", file=sys.stderr)
        sys.exit(1)

    data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    by_num = {it["num"]: it for it in data["items"]}
    by_name = {it["flat_name"]: it for it in data["items"]}

    disk_files = sorted(
        f for f in FLAT_DIR.iterdir()
        if f.is_file() and not f.name.startswith(".") and f.suffix.lower() in (IMG_EXTS | VID_EXTS)
    )

    updated = []
    brand_new = []

    for f in disk_files:
        m = re.match(r"^(\d{3})__", f.name)
        num_key = m.group(1) if m else None
        # Exact prefix match to an existing numbered slot (e.g. user replaced 042__...png or saved 042__...jpg)
        if f.name in by_name:
            item = by_name[f.name]
            cur_hash = sha256_file(f)
            if cur_hash != item["sha256"]:
                updated.append((f, item, cur_hash))
        elif num_key and num_key in by_num:
            # User replaced file with different extension or suffix keeping exact 3-digit prefix (e.g. 042__new.png or 042__new.mp4)
            item = by_num[num_key]
            # Check if same media category (image->image or video->video); if user dropped an mp4 on an image slot, flag as new video!
            is_vid = f.suffix.lower() in VID_EXTS
            if is_vid and item["kind"] != "video":
                brand_new.append((f, f"NEW VIDEO for slot {num_key} ({item['game_rel']})"))
            else:
                updated.append((f, item, sha256_file(f)))
        else:
            brand_new.append((f, "NEW UNMAPPED FILE"))

    print(f"=== SCAN: {len(disk_files)} files | {len(updated)} REPLACED | {len(brand_new)} BRAND NEW ===")
    for f, item, new_hash in updated:
        dst = MVP_DIR / item["game_rel"]
        print(f"  [UPDATE] {f.name} -> {item['game_rel']} ({item['kind']})")
        if not dry_run:
            if item["kind"] == "video":
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(f, dst)
            else:
                convert_image_to_webp(f, dst, item["kind"])
            item["sha256"] = new_hash
            item["flat_name"] = f.name
            item["size"] = f.stat().st_size

    for f, note in brand_new:
        print(f"  [NEW   ] {f.name}  ({note})")

    if not dry_run and updated:
        MANIFEST_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Synced {len(updated)} updated files into masha-vn-mvp/assets/!")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--export", action="store_true")
    ap.add_argument("--pull", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    if args.export:
        export_flat()
    elif args.pull:
        pull_changes(dry_run=args.dry_run)
    else:
        ap.print_help()
