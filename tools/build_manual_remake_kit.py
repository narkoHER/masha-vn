#!/usr/bin/env python3
"""
Builds the turnkey manual remake workspace `МАША_ВСЕ_КАДРЫ_ПО_ПОРЯДКУ/`
for Masha VN (Chapters 1-3) without calling any paid external APIs.
"""

from __future__ import annotations

import ctypes
import html
import json
import os
import plistlib
import re
import shutil
import sys
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image
from PIL.PngImagePlugin import PngInfo

# Base paths
ROOT_WS = Path(
    "/Users/admin/Library/CloudStorage/GoogleDrive-iluharusskih@gmail.com/"
    "Мой диск/WMG/БОРАТ/БОРАТ ВИДЕО/Маша канал"
)
MVP_DIR = ROOT_WS / "masha-vn-mvp"
ASSETS_DIR = MVP_DIR / "assets"
PROD_DIR = MVP_DIR / "production"
OUT_DIR = ROOT_WS / "МАША_ВСЕ_КАДРЫ_ПО_ПОРЯДКУ"

BRAIN_31 = Path("/Users/admin/.gemini/antigravity/brain/31f77dbc-ca1d-4185-8f4e-304d766fc8f7")
SCRATCH_31 = BRAIN_31 / "scratch"
BRAIN_512 = Path("/Users/admin/.gemini/antigravity/brain/512d5981-6390-4c1e-bb98-4121f628ce87")

SEEDREAM_2K_HEADER = (
    "Western adult 2D comic animation style matching Dispatch video game and Invincible animated series, "
    "crisp black ink outlines, painterly cel-shading, cinematic lighting, zero text, zero watermarks. "
)

# macOS xattr bindings (os.setxattr is absent on macOS Python)
LIBC = ctypes.CDLL("/usr/lib/libSystem.B.dylib")
LIBC.setxattr.argtypes = [
    ctypes.c_char_p,
    ctypes.c_char_p,
    ctypes.c_void_p,
    ctypes.c_size_t,
    ctypes.c_uint32,
    ctypes.c_int,
]
LIBC.setxattr.restype = ctypes.c_int

FINDER_TAG_BY_STATUS = {
    "FIX": "Красный\n6",
    "NB": "Оранжевый\n7",
    "OK": "Зеленый\n2",
}

STATUS_LABEL_RU = {
    "FIX": "🔴 КОСЯК / ИСПРАВИТЬ",
    "NB": "🟠 НАНА-БАНАНА (ПЕРЕДЕЛАТЬ В 2K SEEDREAM 5.5)",
    "OK": "🟢 ОК / ГОТОВО",
}


def set_finder_metadata(path: Path, comment: str, status: str) -> None:
    """Writes macOS Finder Spotlight comment and Finder color tag onto a file."""
    p_bytes = str(path).encode("utf-8")
    comment_trim = comment[:940]
    b_comment = plistlib.dumps(comment_trim, fmt=plistlib.FMT_BINARY)
    rc1 = LIBC.setxattr(
        p_bytes,
        b"com.apple.metadata:kMDItemFinderComment",
        b_comment,
        len(b_comment),
        0,
        0,
    )
    if rc1 != 0:
        raise OSError(f"setxattr comment failed ({rc1}) on {path}")

    tag_str = FINDER_TAG_BY_STATUS.get(status, "Зеленый\n2")
    b_tag = plistlib.dumps([tag_str], fmt=plistlib.FMT_BINARY)
    rc2 = LIBC.setxattr(
        p_bytes,
        b"com.apple.metadata:_kMDItemUserTags",
        b_tag,
        len(b_tag),
        0,
        0,
    )
    if rc2 != 0:
        raise OSError(f"setxattr tag failed ({rc2}) on {path}")


def safe_filename(uid: str, slug: str, status: str, prompt: str, ext: str) -> str:
    """
    Builds `<UID>__<slug>__[<STATUS>]__<ascii_prompt>.<ext>` strictly <= 205 UTF-8 bytes
    so Google Drive FUSE and macOS APFS never reject long names.
    """
    clean_slug = re.sub(r"[^A-Za-z0-9_-]+", "_", slug).strip("_")[:34]
    p_ascii = prompt.encode("ascii", "ignore").decode("ascii")
    p_ascii = re.sub(r"\s+", " ", p_ascii).strip()
    p_ascii = re.sub(r"[^A-Za-z0-9 ,.-]", "", p_ascii)
    # Strip boilerplate prefix to surface the unique scene part right in the filename
    for prefix in (
        "Masterpiece Western adult 2D comic animation style",
        "Western adult 2D comic animation style",
        "Masterpiece semi-realistic glamour editorial illustration",
        "Invincible animated series aesthetic",
        "exact Dispatch Game Art Style",
        "matching Dispatch video game and Invincible animated series",
        "bold black ink outlines, painterly cel shading",
        "crisp black ink outlines, painterly cel-shading",
        "Silent atmospheric motion.",
        "Vertical 9:16",
    ):
        if p_ascii.lower().startswith(prefix.lower()):
            p_ascii = p_ascii[len(prefix) :].lstrip(" ,.:;-")
    snippet = re.sub(r"[^A-Za-z0-9]+", "_", p_ascii).strip("_")
    base = f"{uid}__{clean_slug}__[{status}]__"
    ext_dot = ext if ext.startswith(".") else f".{ext}"
    max_bytes = 205
    avail = max_bytes - len(base.encode("utf-8")) - len(ext_dot.encode("utf-8"))
    if avail < 8:
        avail = 8
    snip_cut = snippet[:avail].rstrip("_")
    name = f"{base}{snip_cut}{ext_dot}"
    while len(name.encode("utf-8")) > max_bytes and len(snip_cut) > 0:
        snip_cut = snip_cut[:-1].rstrip("_")
        name = f"{base}{snip_cut}{ext_dot}"
    return name


def load_data_caches() -> tuple[dict[str, str], dict[str, dict], list[dict], dict[str, str]]:
    """Loads Space prompts, batch29 Seedream prompts, timeline, and Ch2/Ch3 NB prompt blocks."""
    space_raw = json.loads((SCRATCH_31 / "space_prompts_all.json").read_text(encoding="utf-8"))
    space_prompts: dict[str, str] = {}
    for k, v in space_raw.items():
        space_prompts[k] = v.get("prompt", "")

    timeline: list[dict] = json.loads((SCRATCH_31 / "story_timeline.json").read_text(encoding="utf-8"))

    # Parse run_batch29.py JOBS list cleanly
    b29_text = (BRAIN_512 / "scratch/seedream_v34/run_batch29.py").read_text(encoding="utf-8")
    b29_prompts: dict[str, str] = {}
    for m in re.finditer(
        r'\("([0-9a-z_]+)",\s*"[^"]+",\s*\[[^\]]*\],\s*\n\s*STYLE\s*\+\s*"([^"]+)"\)',
        b29_text,
    ):
        b29_prompts[m.group(1)] = SEEDREAM_2K_HEADER + m.group(2)

    # Parse ch2_ch3_nb_prompts.txt per-item lines
    nb_txt = (SCRATCH_31 / "ch2_ch3_nb_prompts.txt").read_text(encoding="utf-8")
    nb_prompts: dict[str, str] = {}
    for m in re.finditer(r"^\d+\.\s+`([A-Za-z0-9_.-]+)`(?:\s*\([^)]*\))?\s*[—:-]\s*(.+)$", nb_txt, re.M):
        key = m.group(1).replace(".png", "").strip()
        nb_prompts[key] = m.group(2).strip()

    return space_prompts, space_raw, timeline, {**b29_prompts, **nb_prompts}


def index_highres_sources() -> dict[str, list[Path]]:
    """Pre-indexes all non-thumbnail PNG/JPG files in local scratch & production folders."""
    buckets: list[Path] = []
    search_roots = [
        BRAIN_512 / "scratch/seedream_v34",
        BRAIN_512 / "scratch/harvest_v3",
        BRAIN_512 / "scratch/magnific_harvest",
        BRAIN_512,
        PROD_DIR / "00_base_refs",
        PROD_DIR / "03_ch1_fixes_2k",
        PROD_DIR / "04_ch2_penthouse_2k",
        PROD_DIR / "05_ch3_arbat_2k",
    ]
    seen: set[Path] = set()
    for root in search_roots:
        if not root.exists():
            continue
        # Non-recursive for BRAIN_512 root (skip browser logs)
        it = root.iterdir() if root in (BRAIN_512,) else root.rglob("*")
        for p in it:
            if not p.is_file() or p in seen:
                continue
            name_low = p.name.lower()
            if (
                p.suffix.lower() not in (".png", ".jpg", ".jpeg")
                or name_low.startswith(("qc_", "final_step", "ref_", "._"))
                or "_f0." in name_low
                or "_f1." in name_low
                or "_f2." in name_low
            ):
                continue
            seen.add(p)
            buckets.append(p)
    by_stem: dict[str, list[Path]] = {}
    for p in buckets:
        by_stem.setdefault(p.stem.lower(), []).append(p)
    by_stem["_all_"] = buckets
    return by_stem


def thumb_vec(path: Path) -> np.ndarray | None:
    try:
        with Image.open(path) as im:
            rgb = im.convert("RGB").resize((64, 64), Image.Resampling.BILINEAR)
            return np.asarray(rgb, dtype=np.float32)
    except Exception:
        return None


def pick_best_highres_source(game_rel: str | None, candidate_hints: list[str], source_index: dict[str, list[Path]]) -> Path:
    """
    Returns highest-resolution source image visually matching the live game asset (`MAE < 8.0`).
    Falls back cleanly to the live `masha-vn-mvp/assets/...` file if no exact master match is found.
    """
    if not game_rel:
        for h in candidate_hints:
            p = Path(h)
            if p.exists():
                return p
        raise FileNotFoundError(f"Missing direct path candidates: {candidate_hints}")

    live_path = ASSETS_DIR / game_rel
    if not live_path.exists():
        raise FileNotFoundError(f"Missing live asset: {live_path}")

    live_vec = thumb_vec(live_path)
    if live_vec is None:
        return live_path

    stem = Path(game_rel).stem.lower()
    cands: list[Path] = []
    for h in candidate_hints:
        hp = Path(h)
        if hp.is_absolute() and hp.exists():
            cands.append(hp)
        else:
            for p in source_index["_all_"]:
                if h.lower() in p.name.lower():
                    cands.append(p)
    for p in source_index["_all_"]:
        if stem in p.name.lower() and p not in cands:
            cands.append(p)

    best_path = live_path
    best_score = -1.0
    for cp in cands:
        cv = thumb_vec(cp)
        if cv is None:
            continue
        mae = float(np.mean(np.abs(live_vec - cv)))
        if mae < 8.0:
            try:
                with Image.open(cp) as cim:
                    px = cim.width * cim.height
            except Exception:
                px = 0
            # Prefer higher pixel count and PNG over JPEG
            score = px + (100000 if cp.suffix.lower() == ".png" else 0) - mae * 1000
            if score > best_score:
                best_score = score
                best_path = cp
    return best_path


def find_space_prompt(space_prompts: dict[str, str], needle: str) -> str:
    for k, v in space_prompts.items():
        if needle in k:
            return v
    return ""


def load_kie_master_overrides() -> tuple[dict[str, dict[str, Any]], dict[str, dict[str, Any]]]:
    """Loads prompts, refs, and 1.5K PNG master paths from `06_kie_seedream55_master/stage*.json`."""
    master_dir = PROD_DIR / "06_kie_seedream55_master"
    tools_dir = MVP_DIR / "tools"
    if str(tools_dir) not in sys.path:
        sys.path.insert(0, str(tools_dir))
    import deploy_kie_masters as dkm  # noqa: E402

    by_rel_master: dict[str, dict[str, Any]] = {}
    by_job_id: dict[str, dict[str, Any]] = {}
    for jpath in sorted(master_dir.glob("stage*.json")):
        data = json.loads(jpath.read_text(encoding="utf-8"))
        for job in data.get("jobs", []):
            out_p = Path(job["out"])
            rel_master = str(out_p.relative_to(master_dir))
            info = {
                "id": job["id"],
                "master_path": out_p,
                "prompt": job["prompt"],
                "refs": [Path(r).name for r in job.get("refs", [])] or ["Style Seedream Dispatch"],
                "stage": jpath.stem,
            }
            by_rel_master[rel_master] = info
            by_job_id[job["id"]] = info

    by_game_rel: dict[str, dict[str, Any]] = {}
    for rel_master, game_rel in {**dkm.BG_CG_MAP, **dkm.SPRITE_MAP}.items():
        if rel_master in by_rel_master:
            by_game_rel[game_rel] = by_rel_master[rel_master]
    return by_game_rel, by_job_id


def build_asset_registry(
    space_prompts: dict[str, str],
    timeline: list[dict],
    extra_prompts: dict[str, str],
) -> list[dict[str, Any]]:
    """
    Constructs the master ordered list of all game assets, canonical cards, and animations.
    """
    src_idx = index_highres_sources()
    kie_by_game_rel, kie_by_id = load_kie_master_overrides()
    items: list[dict[str, Any]] = []

    def add(
        uid: str,
        folder_rel: str,
        slug: str,
        status: str,
        kind: str,
        refs: list[str],
        note_ru: str,
        prompt: str,
        game_rel: str | None = None,
        hints: list[str] | None = None,
        direct_src: Path | None = None,
    ) -> None:
        if direct_src is None and game_rel and game_rel in kie_by_game_rel and kind != "video":
            ov = kie_by_game_rel[game_rel]
            src = ov["master_path"]
            prompt = ov["prompt"]
            refs = ov["refs"]
            status = "OK"
            if not note_ru.startswith("Seedream 5.5"):
                note_ru = f"Seedream 5.5 (1.5K {ov['stage']}): {note_ru}"
        elif direct_src is not None:
            src = direct_src
        elif kind in ("sprite", "cutout", "video"):
            src = ASSETS_DIR / str(game_rel)
        else:
            src = pick_best_highres_source(game_rel, hints or [], src_idx)

        ext = ".mp4" if kind == "video" else ".png"
        fname = safe_filename(uid, slug, status, prompt, ext)
        out_rel = f"{folder_rel}/{fname}"
        items.append(
            {
                "uid": uid,
                "folder_rel": folder_rel,
                "out_rel": out_rel,
                "filename": fname,
                "slug": slug,
                "status": status,
                "kind": kind,
                "refs": refs,
                "note_ru": note_ru,
                "prompt": prompt,
                "game_rel": game_rel,
                "source_path": str(src),
            }
        )

    # ------------------------------------------------------------------
    # 1. 01_КАРТОЧКИ_ПЕРСОНАЖЕЙ_2K
    # ------------------------------------------------------------------
    CARD_PROMPTS = {
        "masha": (
            "Masterpiece Western adult 2D comic animation style matching Dispatch video game and Invincible animated series, "
            "strictly matching crisp black ink outlines, cel-shading, glossy skin sheen, and exact facial features of ref_masha_1 and ref_masha_2. "
            "Strictly ONE solo symmetrical front-facing head-and-shoulders studio portrait bust, eye-level 85mm lens, centered composition with generous headroom, "
            "solid flat dark slate-navy #181b24 backdrop, zero text, zero watermarks, zero inset panels. "
            "Subject: 22-year-old Masha, gorgeous young woman with voluminous wavy golden-blonde hair tucked neatly behind her bare shoulders, "
            "piercing bright blue fox-like eyes, delicate light freckles across nose bridge, natural unpainted soft full lips, minimal natural makeup, bare upper shoulders and collarbones cleanly visible."
        ),
        "artyom": (
            "Masterpiece Western adult 2D comic animation style matching Dispatch video game and Invincible animated series; use Reference Image 1 strictly for 2D comic ink linework and cel-shading ONLY. "
            "Strictly ONE solo symmetrical front-facing head-and-shoulders studio portrait bust, eye-level 85mm lens, centered composition with generous headroom, "
            "solid flat dark slate-navy #181b24 backdrop, zero text, zero watermarks. "
            "Subject: Artyom, charismatic 18-year-old young Russian man, lean athletic neck and bare collarbones/upper shoulders, defined angular masculine jawline, "
            "textured tousled short dark chestnut-brown hair leaving forehead and eyebrows visible, observant deep steel-grey eyes, distinctive thin pale childhood scar nicking outer arch of left eyebrow, calm direct gaze."
        ),
        "katya": (
            "Masterpiece Western adult 2D comic animation style matching Dispatch video game and Invincible animated series; use Reference Image 1 strictly for 2D comic linework and cel-shading ONLY. "
            "Strictly ONE solo symmetrical front-facing head-and-shoulders studio portrait bust, eye-level 85mm lens, centered composition with generous headroom, "
            "solid flat dark slate-navy #181b24 backdrop, zero text, zero watermarks. "
            "Subject: Katya, 18-year-old naturally pretty young woman, delicate heart-shaped face, fair porcelain skin with subtle light freckles across nose and cheeks, "
            "large luminous warm green-hazel eyes, thick glossy coppery-auburn chestnut-red hair pulled loosely behind her shoulders, natural face with minimal makeup, natural soft rose lips, NO glasses, NO hat, clean upper shoulders."
        ),
        "lenka": (
            "Masterpiece Western adult 2D comic animation style matching Dispatch video game and Invincible animated series; use Reference Image 1 strictly for 2D comic linework and cel-shading ONLY. "
            "Strictly ONE solo symmetrical front-facing head-and-shoulders studio portrait bust, eye-level 85mm lens, centered composition with generous headroom, "
            "solid flat dark slate-navy #181b24 backdrop, zero text, zero watermarks. "
            "Subject: Lenka, 22-year-old striking young woman, warm sun-kissed tan skin with subtle freckles, sleek straight jet-black hair with sharp center part tucked behind shoulders, "
            "sharp dark hazel-brown feline eyes, bold arched dark eyebrows, minimal natural makeup, clean upper shoulders, confident subtle half-smile."
        ),
        "veronika": (
            "Masterpiece Western adult 2D comic animation style matching Reference Image 1 linework and cel-shading ONLY. "
            "Strictly ONE solo symmetrical front-facing head-and-shoulders studio portrait bust, eye-level 85mm lens, centered with generous headroom, solid flat dark slate-navy #181b24 backdrop, zero text. "
            "Subject: 42-year-old poised aristocratic blonde mother Veronika, refined Slavic cheekbones, smooth swept-back golden-blonde chignon leaving face and neck clear, "
            "piercing cool blue-grey eyes, minimal understated makeup, clean upper shoulders and collarbones."
        ),
        "vadim": (
            "Masterpiece Western adult 2D comic animation style matching Reference Image 1 linework and cel-shading ONLY. "
            "Strictly ONE solo symmetrical front-facing head-and-shoulders studio portrait bust, eye-level 85mm lens, centered with generous headroom, solid flat dark slate-navy #181b24 backdrop, zero text. "
            "Subject: 45-year-old cold corporate security chief Vadim, sharp severe Slavic jawline, short cropped dark salt-and-pepper grey hair, cold pale grey eyes, clean-shaven face, simple dark collarless crew-neck tee."
        ),
        "watchmaker": (
            "Masterpiece Western adult 2D comic animation style matching Reference Image 1 linework and cel-shading ONLY. "
            "Strictly ONE solo symmetrical front-facing head-and-shoulders studio portrait bust, eye-level 85mm lens, centered with generous headroom, solid flat dark slate-navy #181b24 backdrop, zero text. "
            "Subject: 68-year-old weathered Moscow master watchmaker from Old Arbat, silver-grey tousled hair and neat trimmed grey beard, wise watchful eyes with fine age lines, simple dark collarless shirt."
        ),
    }

    canon_dir = PROD_DIR / "01_character_cards/_CANONICAL_CARDS"
    katya_glow_job = kie_by_id["katya_glow_card"]
    artyom_sheet_prompt = " | ".join(
        f"[{m.upper()}] {kie_by_id[f'artyom_hud_{m}']['prompt']}"
        for m in ("calm", "shy", "tense", "warm")
    )
    cards_spec = [
        ("CARD_01", "masha_2k", "OK", ["ref_01_masha_style_warm", "ref_02_masha_bare_shoulders"],
         "Эталонная 2K-карточка Маши (Seedream 5.5, 1776x2368). Все новые кадры с Машей привязывай к ней.",
         CARD_PROMPTS["masha"], "characters/masha/card_2k.webp", canon_dir / "card_masha_2k.png"),
        ("CARD_02", "artyom_2k", "OK", ["ref_01_masha_style_warm (стиль)"],
         "Эталонная 2K-карточка Артёма (Seedream 5.5, 1776x2368, шрам у левой брови, каштановый чуб, серые глаза).",
         CARD_PROMPTS["artyom"], "characters/mc/card_2k.webp", canon_dir / "card_artyom_2k.png"),
        ("CARD_03", "katya_start_canon", "OK", ["user_canonical_katya_start"],
         "Утверждённая пользователем карточка Кати (Глава 1, старт): юная рыженькая с веснушками, две рыжие косички, круглые чёрные очки, мешковатое серо-оливковое худи.",
         "User-locked canonical Katya Ch1 start portrait: young cute freckled redhead with bright green eyes, round black glasses, twin ginger braided pigtails, baggy olive-grey hoodie.",
         "characters/katya/card_2k.webp", canon_dir / "card_katya_start_ref.jpg"),
        ("CARD_04", "lenka_2k", "OK", ["ref_01_masha_style_warm (стиль)"],
         "Эталонная 2K-карточка Ленки (Seedream 5.5, 1776x2368, прямые чёрные волосы, загар, кошачий взгляд).",
         CARD_PROMPTS["lenka"], "characters/lenka/card_2k.webp", canon_dir / "card_lenka_2k.png"),
        ("CARD_05", "veronika_2k", "OK", ["ref_01_masha_style_warm (стиль)"],
         "Эталонная 2K-карточка Вероники (мачеха, 42 года; для флешбэка и Главы 4+).",
         CARD_PROMPTS["veronika"], None, canon_dir / "card_veronika_2k.png"),
        ("CARD_06", "vadim_2k", "OK", ["ref_01_masha_style_warm (стиль)"],
         "Эталонная 2K-карточка Вадима (начальник СБ, 45 лет; для Главы 4+).",
         CARD_PROMPTS["vadim"], None, canon_dir / "card_vadim_2k.png"),
        ("CARD_07", "watchmaker_2k", "OK", ["ref_01_masha_style_warm (стиль)"],
         "Эталонная 2K-карточка Часовщика с Арбата (68 лет; для финала Главы 3 и Главы 4+).",
         CARD_PROMPTS["watchmaker"], None, canon_dir / "card_watchmaker_2k.png"),
        ("CARD_08", "katya_glow_15k", "OK", katya_glow_job["refs"],
         "Seedream 5.5 (1.5K stage1): Карточка Кати после преображения (Глава 3) — то же лицо, веснушки и две рыжие косички, но без очков, в кремовой водолазке и клетчатом жакете.",
         katya_glow_job["prompt"], None, katya_glow_job["master_path"]),
    ]
    for uid, slug, st, refs, note, prm, grel, dsrc in cards_spec:
        add(uid, "01_КАРТОЧКИ_ПЕРСОНАЖЕЙ_2K", slug, st, "card", refs, note, prm, game_rel=grel, direct_src=dsrc)

    # ------------------------------------------------------------------
    # 2. 02_ФОНЫ_БГ_ЛОКАЦИИ (28 BGs)
    # ------------------------------------------------------------------
    bgs_spec = [
        ("BG_01", "orphanage_signboard_gates", "OK", "locations/orphanage/signboard_gates.webp",
         ["Style Seedream Dispatch"], "Табличка и ворота интерната в утренний дождь.",
         find_space_prompt(space_prompts, "sd_intro1_signboard_gates")),
        ("BG_02", "orphanage_gates_rain", "OK", "locations/orphanage/gates_rain.webp",
         ["BG_01"], "Широкий план ворот интерната и остановки в осенний дождь.",
         extra_prompts["20_gates_rain"]),
        ("BG_03", "orphanage_bus_stop_arrival", "OK", "locations/orphanage/bus_stop_arrival.webp",
         ["BG_33"], "Городской автобус подъезжает к люберецкой остановке BG_33 под дождём.",
         ""),
        ("BG_04", "orphanage_trolley_doors_open", "OK", "locations/orphanage/trolley_doors_open.webp",
         ["BG_03", "BG_33"], "Пневматические двери подъехавшего городского автобуса распахиваются у бордюра остановки BG_33.",
         ""),
        ("BG_05", "trolleybus_cabin_evening", "OK", "locations/trolleybus/cabin_evening.webp",
         ["BG_01"], "Пустой вечерний салон троллейбуса (архивный фон).",
         extra_prompts["21_cabin_evening"]),
        ("BG_06", "trolleybus_macro_raindrops", "OK", "locations/trolleybus/macro_raindrops.webp",
         ["BG_05"], "Макро капель дождя на стекле вечернего троллейбуса.",
         find_space_prompt(space_prompts, "sd_intro2_macro_raindrops_window")),
        ("BG_07", "bronnaya_street_rain", "OK", "locations/malaya_bronnaya/street_rain.webp",
         ["Style Seedream Dispatch"], "Дождливый вечер на Малой Бронной у кофейни.",
         extra_prompts["22_street_rain"]),
        ("BG_08", "bronnaya_cafe_booth", "OK", "locations/malaya_bronnaya/cafe_booth.webp",
         ["BG_07"], "Уютный бордовый столик в кофейне на Малой Бронной (окно справа, тихая улица, без собора).",
         extra_prompts["23_cafe_booth"]),
        # Penthouse 16 rooms
        ("BG_09", "penthouse_living_rain_evening", "OK", "locations/penthouse/livingroom/rain_evening.webp",
         ["3D макет гостиной"], "Гостиная пентхауса • Дождливый вечер 22:05.",
         find_space_prompt(space_prompts, "sd_living_rain_evening")),
        ("BG_10", "penthouse_living_night_clear", "OK", "locations/penthouse/livingroom/night_clear.webp",
         ["BG_09", "3D макет гостиной"], "Гостиная пентхауса • Глубокая ночь 01:42 (огни Сити).",
         find_space_prompt(space_prompts, "sd_living_night_clear")),
        ("BG_11", "penthouse_living_dawn_mist", "OK", "locations/penthouse/livingroom/dawn_mist.webp",
         ["BG_09"], "Гостиная пентхауса • Рассветная дымка 05:20.",
         find_space_prompt(space_prompts, "sd_living_dawn_mist")),
        ("BG_12", "penthouse_living_morning_sun", "OK", "locations/penthouse/livingroom/morning_sun.webp",
         ["BG_09"], "Гостиная пентхауса • Солнечное утро 07:30.",
         find_space_prompt(space_prompts, "sd_living_morning_sun")),
        ("BG_13", "penthouse_kitchen_rain_evening", "OK", "locations/penthouse/kitchen/rain_evening.webp",
         ["3D макет кухни"], "Кухня-бар пентхауса • Дождливый вечер 22:28.",
         find_space_prompt(space_prompts, "sd_kitchen_rain_evening")),
        ("BG_14", "penthouse_kitchen_night_clear", "OK", "locations/penthouse/kitchen/night_clear.webp",
         ["BG_13"], "Кухня-бар пентхауса • Ночь 01:42.",
         find_space_prompt(space_prompts, "sd_kitchen_night_clear")),
        ("BG_15", "penthouse_kitchen_dawn_mist", "OK", "locations/penthouse/kitchen/dawn_mist.webp",
         ["BG_13"], "Кухня-бар пентхауса • Рассвет 05:20.",
         find_space_prompt(space_prompts, "sd_kitchen_dawn_mist")),
        ("BG_16", "penthouse_kitchen_morning_sun", "OK", "locations/penthouse/kitchen/morning_sun.webp",
         ["BG_13"], "Кухня-бар пентхауса • Солнечное утро 07:45.",
         find_space_prompt(space_prompts, "sd_kitchen_morning_sun")),
        ("BG_17", "penthouse_bath_rain_evening", "OK", "locations/penthouse/bathroom/rain_evening.webp",
         ["3D макет ванной"], "Ванная пентхауса • Дождливый вечер 22:32.",
         find_space_prompt(space_prompts, "sd_bathroom_rain_evening")),
        ("BG_18", "penthouse_bath_night_clear", "OK", "locations/penthouse/bathroom/night_clear.webp",
         ["BG_17"], "Ванная пентхауса • Ночь 01:42.",
         find_space_prompt(space_prompts, "sd_bathroom_night_clear")),
        ("BG_19", "penthouse_bath_dawn_mist", "OK", "locations/penthouse/bathroom/dawn_mist.webp",
         ["BG_17"], "Ванная пентхауса • Рассвет 05:20.",
         find_space_prompt(space_prompts, "sd_bathroom_dawn_mist")),
        ("BG_20", "penthouse_bath_morning_sun", "OK", "locations/penthouse/bathroom/morning_sun.webp",
         ["BG_17"], "Ванная пентхауса • Солнечное утро 07:32.",
         find_space_prompt(space_prompts, "sd_bathroom_morning_sun")),
        ("BG_21", "penthouse_bed_rain_evening", "OK", "locations/penthouse/bedroom/rain_evening.webp",
         ["3D макет спальни"], "Спальня Маши • Дождливый вечер 22:36.",
         find_space_prompt(space_prompts, "sd_bedroom_rain_evening")),
        ("BG_22", "penthouse_bed_night_clear", "OK", "locations/penthouse/bedroom/night_clear.webp",
         ["BG_21"], "Спальня Маши • Ночь 01:42.",
         find_space_prompt(space_prompts, "sd_bedroom_night_clear")),
        ("BG_23", "penthouse_bed_dawn_mist", "OK", "locations/penthouse/bedroom/dawn_mist.webp",
         ["BG_21"], "Спальня Маши • Рассвет 05:20.",
         find_space_prompt(space_prompts, "sd_bedroom_dawn_mist")),
        ("BG_24", "penthouse_bed_morning_sun", "OK", "locations/penthouse/bedroom/morning_sun.webp",
         ["BG_21"], "Спальня Маши • Солнечное утро 07:36 (открытая гардеробная).",
         find_space_prompt(space_prompts, "sd_bedroom_morning_sun")),
        # Ch3 & extended locations (regenerated in kie.ai Seedream 5.5 1.5K)
        ("BG_25", "moscow_autumn_embankment", "OK", "locations/moscow_autumn/embankment_street.webp",
         ["ref_01_masha_style_warm"], "Осенняя набережная Пресни (без лишних прохожих).",
         SEEDREAM_2K_HEADER + "Vertical 9:16 empty background plate (no people): " + extra_prompts["bg_ch3_autumn_street"]),
        ("BG_26", "gorky_park_gates_autumn", "OK", "locations/gorky_park/park_gates.webp",
         ["ref_01_masha_style_warm"], "Арка главного входа Парка Горького золотой осенью.",
         SEEDREAM_2K_HEADER + "Vertical 9:16 empty background plate (no people): " + extra_prompts["bg_ch3_park_gates_autumn"]),
        ("BG_27", "gorky_park_maple_alley", "OK", "locations/gorky_park/maple_alley.webp",
         ["BG_26"], "Солнечная кленовая аллея Парка Горького.",
         SEEDREAM_2K_HEADER + "Vertical 9:16 empty background plate (no people): " + extra_prompts["bg_ch3_autumn_park_alley"]),
        ("BG_28", "gorky_park_pond_bench", "OK", "locations/gorky_park/pond_bench.webp",
         ["BG_26"], "Тихая деревянная скамейка у пруда в Парке Горького.",
         SEEDREAM_2K_HEADER + "Vertical 9:16 empty background plate (no people): " + extra_prompts["bg_ch3_park_pond_bench"]),
        ("BG_29", "penthouse_foyer_morning", "OK", "locations/penthouse/foyer_morning.webp",
         ["BG_12"], "Новая локация: мраморная прихожая пентхауса утром (входы и уходы).", ""),
        ("BG_30", "bronnaya_cafe_window_rain", "OK", "locations/malaya_bronnaya/cafe_window_rain.webp",
         ["BG_08"], "Дождь за правым панорамным окном кофейни на Малой Бронной (та же сторона и бордовый диван BG_08, без собора).", ""),
        ("BG_31", "moscow_autumn_metro_exit", "OK", "locations/moscow_autumn/metro_exit.webp",
         ["BG_25"], "Новая локация: павильон метро Парк Культуры золотой осенью.", ""),
        ("BG_32", "arbat_alley_twilight", "OK", "locations/arbat/alley_twilight.webp",
         ["ref_01_masha_style_warm"], "Новая локация: сумеречный переулок Старого Арбата у полуподвала часового ателье.", ""),
        ("BG_34", "orphanage_bus_stop_pov_katya", "OK", "locations/orphanage/bus_stop_pov_katya.webp",
         ["BG_33"], "Вид от лица ГГ с остановки на дорогу, красно-белый бордюр, забор и дома напротив (под спрайты Кати).", ""),
    ]
    for uid, slug, st, grel, refs, note, prm in bgs_spec:
        add(uid, "02_ФОНЫ_БГ_ЛОКАЦИИ", slug, st, "bg", refs, note, prm, game_rel=grel)
    add(
        "BG_33",
        "02_ФОНЫ_БГ_ЛОКАЦИИ",
        "orphanage_bus_stop_empty",
        "OK",
        "bg",
        ["user_bus_stop_master_raw"],
        "Пустая люберецкая остановка (пользовательский фон с заменённым знаком 'ЛЮБЕРЦЫ' / 'А').",
        "Western 2D comic animation Dispatch empty background plate of the rainy Lyubertsy bus stop shelter with 'АВТОБУСНАЯ ОСТАНОВКА', blue pole sign 'ЛЮБЕРЦЫ / А', military-contract recruitment poster, red-and-white curb, wet asphalt road and autumn maples (1536x2736 master).",
        game_rel="locations/orphanage/bus_stop_empty.webp",
        direct_src=PROD_DIR / "06_kie_seedream55_master/stage7/bg_bus_stop_lyubertsy_empty.png",
    )

    # ------------------------------------------------------------------
    # 3. 03_СПРАЙТЫ_И_АВАТАРЫ (33 RGBA sprites + 5 avatars/sheets)
    # ------------------------------------------------------------------
    SPRITE_GREEN = (
        "Western adult 2D comic animation style matching Dispatch and Invincible, crisp black ink outer contour, "
        "painterly cel-shading. Waist-up character sprite on solid flat bright chroma-green #00FF00 background "
        "(zero green spill/reflection on skin or clothes), head near top of 9:16 frame with slight headroom, clean five-fingered hands, zero text. "
    )
    sprites_spec = [
        # Katya Ch1 (2K Seedream OK)
        ("SPR_01", "katya_crossed_arms", "OK", "sprites/katya/crossed_arms.webp", ["CARD_03"],
         "Катя (Глава 1, новый канон с веснушками, очками и двумя косичками): руки скрещены.", ""),
        ("SPR_02", "katya_tear", "OK", "sprites/katya/tear.webp", ["CARD_03"],
         "Катя (Глава 1, новый канон): вытирает слезу под очками.", ""),
        # Masha Ch1 Street/Cafe/Night/Morning (Seedream OK)
        ("SPR_03", "masha_coat_guarded", "OK", "sprites/masha/coat_guarded.webp", ["CARD_01_masha_2k"],
         "Спрайт Маши у кофейни (настороженная). Сделан в Seedream 1.5K; при переделке в 2K ставь CARD_01 + фон #00FF00.",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k (wavy golden-blonde hair, subtle nose freckles, blue fox-like eyes, gold hoop earrings, black velvet choker). Wearing open cream-white cashmere coat over fitted beige ribbed knit dress. Guarded cool piercing appraisal, slight eyebrow raise."),
        ("SPR_04", "masha_coat_warm", "OK", "sprites/masha/coat_warm.webp", ["CARD_01_masha_2k"],
         "Спрайт Маши у кофейни (тёплая улыбка узнавания).",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k. Wearing open cream-white cashmere coat over beige ribbed knit dress, gold hoops, black choker. Warm emotional recognition, glistening blue eyes, tender relieved sisterly smile."),
        ("SPR_05", "masha_cafe_warm", "OK", "sprites/masha/cafe_warm.webp", ["CARD_01_masha_2k"],
         "Спрайт Маши в кафе без пальто (тёплый).",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k. Coat removed: fitted off-shoulder cream-beige ribbed knit sweater dress, black choker, gold hoops. Warm gentle smile, resting chin lightly near one hand."),
        ("SPR_06", "masha_cafe_tease", "OK", "sprites/masha/cafe_tease.webp", ["CARD_01_masha_2k"],
         "Спрайт Маши в кафе (поддразнивающий).",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k. Fitted off-shoulder cream-beige ribbed knit dress. Playful teasing big-sister smirk, mischievous fox-eyed wink, confident head tilt."),
        ("SPR_07", "masha_cafe_sad", "OK", "sprites/masha/cafe_sad.webp", ["CARD_01_masha_2k"],
         "Спрайт Маши в кафе (грустный об отце/Веронике).",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k. Fitted off-shoulder cream-beige ribbed knit dress. Quiet vulnerable sadness, soft melancholic blue eyes, wistful expression."),
        ("SPR_08", "masha_cafe_nervous", "OK", "sprites/masha/cafe_nervous.webp", ["CARD_01_masha_2k"],
         "Спрайт Маши в кафе (нервная ложь про работу).",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k. Fitted off-shoulder cream-beige ribbed knit dress, black choker. Anxious flustered expression, looking slightly aside with closed natural lips, one hand touching choker."),
        ("SPR_09", "masha_night_sapphire", "OK", "sprites/masha/night_sapphire.webp", ["CARD_01_masha_2k", "ref_04_masha_sapphire"],
         "Новый 2K Seedream 5.5 спрайт Маши в сапфировом платье 01:42 под CARD_01.",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k face and hair. Masha with wavy golden-blonde hair, gold hoop earrings, black leather choker, dark sapphire-blue silk spaghetti-strap evening slip dress. Soft tired warm vulnerable smile."),
        ("SPR_10", "masha_night_sapphire_tease", "OK", "sprites/masha/night_sapphire_tease.webp", ["CARD_01_masha_2k", "SPR_09"],
         "Новый 2K Seedream 5.5 игривый спрайт Маши на диване 01:46 под CARD_01.",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k and SPR_09 dress. Masha in dark sapphire silk spaghetti-strap evening dress, black leather choker, gold hoop earrings. Playful teasing smirk, head slightly tilted, one eyebrow raised."),
        ("SPR_11", "masha_towel_flirt", "OK", "sprites/masha/towel_flirt.webp", ["CARD_01_masha_2k"],
         "Утренний спрайт Маши в полотенце (Seedream 1.5K).",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k (damp tousled golden-blonde waves, fresh freckled face, gold hoops). Wrapped snugly in a crisp white plush terry bath towel across chest with water droplets on collarbones, radiant cheeky morning smile."),
        # Masha Ch2 jacket sprites
        ("SPR_12", "masha_jacket_nervous", "OK", "sprites/masha/jacket_nervous.webp", ["CARD_01_masha_2k"],
         "Новый 2K Seedream 5.5 спрайт Маши в кремовом пиджаке (нервничает при появлении Ленки).",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k face, wavy golden hair, freckles, gold hoops, and black leather choker. Wearing tailored cream-ivory morning business pantsuit blazer over white silk camisole. Anxious flustered expression looking slightly aside, one hand touching collarbone."),
        ("SPR_13", "masha_jacket_sad", "OK", "sprites/masha/jacket_sad.webp", ["CARD_01_masha_2k", "SPR_12"],
         "Новый 2K Seedream 5.5 спрайт Маши в кремовом пиджаке (обида/боль в финале Гл. 2).",
         SPRITE_GREEN + "Strictly match CARD_01_masha_2k and SPR_12 blazer. Tailored cream-ivory morning business blazer over white silk camisole. Distressed hurt expression, furrowed brows, glistening blue eyes, tense shoulders."),
        ("SPR_14", "masha_jacket_strict", "OK", "sprites/masha/jacket_strict.webp", ["CARD_01_masha_2k"],
         "Строгая/сердитая Маша в кремовом пиджаке (чистый RGBA).", ""),
        # Lenka Ch2 sprites (Seedream 5.5 1.5K RGBA)
        ("SPR_15", "lenka_smirk", "OK", "sprites/lenka/smirk.webp", ["CARD_04_lenka_2k"],
         "Ленка в оливковом бомбере (ухмылка, чистый RGBA).", ""),
        ("SPR_16", "lenka_tease", "OK", "sprites/lenka/tease.webp", ["CARD_04_lenka_2k"],
         "Ленка без бомбера в чёрном топе (игривая, тату на левом запястье, чистый RGBA).", ""),
        ("SPR_17", "lenka_accusatory", "OK", "sprites/lenka/accusatory.webp", ["CARD_04_lenka_2k"],
         "Ленка обвиняющая (театрально возмущена, чистый RGBA).", ""),
        # Katya Ch3 Glow-up sprites (Seedream 5.5 1.5K RGBA under CARD_08)
        ("SPR_18", "katya_glow_smile", "OK", "sprites/katya/glow_smile.webp", ["CARD_08"],
         "Катя Глава 3 (мэйковер без очков, веснушки, две рыжие косички, клетчатый жакет): тёплая улыбка.", ""),
        ("SPR_19", "katya_glow_blush", "OK", "sprites/katya/glow_blush.webp", ["CARD_08"],
         "Катя Глава 3 (мэйковер): смущённый румянец, поправляет косичку.", ""),
        ("SPR_20", "katya_glow_serious", "OK", "sprites/katya/glow_serious.webp", ["CARD_08"],
         "Катя Глава 3 (мэйковер): серьёзная с архивной папкой.", ""),
        # New extended expression roster (13 sprites, Stage 2 native RGBA)
        ("SPR_21", "katya_smile", "OK", "sprites/katya/smile.webp", ["CARD_03"],
         "Новый спрайт Кати (Глава 1, канон): радостная задорная улыбка.", ""),
        ("SPR_22", "katya_blush", "OK", "sprites/katya/blush.webp", ["CARD_03"],
         "Новый спрайт Кати (Глава 1, канон): смущённо прячет улыбку.", ""),
        ("SPR_23", "katya_worried", "OK", "sprites/katya/worried.webp", ["CARD_03"],
         "Новый спрайт Кати (Глава 1, канон): встревоженный переживающий взгляд.", ""),
        ("SPR_24", "katya_glow_laugh", "OK", "sprites/katya/glow_laugh.webp", ["CARD_08"],
         "Новый спрайт Кати (Глава 3, мэйковер): звонкий искренний смех.", ""),
        ("SPR_25", "katya_glow_shy", "OK", "sprites/katya/glow_shy.webp", ["CARD_08"],
         "Новый спрайт Кати (Глава 3, мэйковер): смущённый нежный взгляд после касания.", ""),
        ("SPR_26", "lenka_intrigued", "OK", "sprites/lenka/intrigued.webp", ["CARD_04_lenka_2k"],
         "Новый спрайт Ленки (Глава 2): заинтригованный прищур за утренним кофе.", ""),
        ("SPR_27", "lenka_whisper", "OK", "sprites/lenka/whisper.webp", ["CARD_04_lenka_2k"],
         "Новый спрайт Ленки (Глава 2): вкрадчивый соблазняющий шёпот.", ""),
        ("SPR_28", "lenka_cold_smirk", "OK", "sprites/lenka/cold_smirk.webp", ["CARD_04_lenka_2k"],
         "Новый спрайт Ленки (Глава 2): ледяная высокомерная усмешка.", ""),
        ("SPR_29", "masha_coat_shock", "OK", "sprites/masha/coat_shock.webp", ["CARD_01_masha_2k"],
         "Новый спрайт Маши (Глава 1, пальто): шок от внезапного узнавания у кофейни.", ""),
        ("SPR_30", "masha_night_sapphire_blush", "OK", "sprites/masha/night_sapphire_blush.webp", ["CARD_01_masha_2k"],
         "Новый спрайт Маши (Глава 1, сапфировое платье): растроганный румянец.", ""),
        ("SPR_31", "masha_towel_blush", "OK", "sprites/masha/towel_blush.webp", ["CARD_01_masha_2k"],
         "Новый спрайт Маши (Глава 1, полотенце): смущение на комплимент Артёма.", ""),
        ("SPR_32", "masha_jacket_warm", "OK", "sprites/masha/jacket_warm.webp", ["CARD_01_masha_2k"],
         "Новый спрайт Маши (Глава 2, пиджак): тёплая заботливая улыбка перед уходом.", ""),
        ("SPR_33", "masha_jacket_shock", "OK", "sprites/masha/jacket_shock.webp", ["CARD_01_masha_2k"],
         "Новый спрайт Маши (Глава 2, пиджак): потрясённая растерянность при уходе Артёма.", ""),
    ]
    for uid, slug, st, grel, refs, note, prm in sprites_spec:
        add(uid, "03_СПРАЙТЫ_И_АВАТАРЫ", slug, st, "sprite", refs, note, prm, game_rel=grel)

    # Avatars & MC Sheet
    av_masha = kie_by_id["avatar_masha_circle"]
    av_katya = kie_by_id["avatar_katya_circle"]
    av_katya_glow = kie_by_id["avatar_katya_glow_circle"]
    av_lenka = kie_by_id["avatar_lenka_circle"]
    avatars_spec = [
        ("AVA_01", "masha_avatar", "OK", "characters/masha/masha_avatar.webp", av_masha["refs"],
         "Seedream 5.5 (1.5K stage6): Отдельный круглый диалоговый аватар Маши (с отступами в круг).",
         av_masha["prompt"], av_masha["master_path"]),
        ("AVA_02", "katya_avatar", "OK", "characters/katya/katya_avatar.webp", av_katya["refs"],
         "Seedream 5.5 (1.5K stage6): Отдельный круглый диалоговый аватар Кати (Гл. 1, очки и косички с отступами).",
         av_katya["prompt"], av_katya["master_path"]),
        ("AVA_03", "lenka_avatar", "OK", "characters/lenka/lenka_avatar.webp", av_lenka["refs"],
         "Seedream 5.5 (1.5K stage6): Отдельный круглый диалоговый аватар Ленки (с отступами в круг).",
         av_lenka["prompt"], av_lenka["master_path"]),
        ("AVA_04", "katya_glow_avatar", "OK", "characters/katya/katya_glow_avatar.webp", av_katya_glow["refs"],
         "Seedream 5.5 (1.5K stage6): Отдельный круглый аватар Кати (Гл. 3 мэйковер с отступами).",
         av_katya_glow["prompt"], av_katya_glow["master_path"]),
        ("AVA_05", "artyom_sheet", "OK", "characters/mc/artyom_sheet.webp", ["CARD_02_artyom_2k"],
         "Seedream 5.5 (1.5K stage1): Лист 2x2 из 4 эмоций Артёма [calm, shy, tense, warm] строго под CARD_02.",
         artyom_sheet_prompt, ASSETS_DIR / "characters/mc/artyom_sheet.webp"),
    ]
    for uid, slug, st, grel, refs, note, prm, dsrc in avatars_spec:
        add(uid, "03_СПРАЙТЫ_И_АВАТАРЫ/_аватары_и_листы", slug, st, "avatar", refs, note, prm, game_rel=grel,
            direct_src=dsrc)

    # ------------------------------------------------------------------
    # 4. 04_ПРЕДМЕТЫ_УЛИКИ_И_ОБЛОЖКА (Cover + 3 Clues + 4 Cutouts)
    # ------------------------------------------------------------------
    TITLE_PROMPT = (
        SEEDREAM_2K_HEADER
        + "Dramatic nocturnal 9:16 vertical VN key art cover (STRICTLY TEXTLESS, NO LOGO). "
        "Strictly match CARD_01_masha_2k face, wavy golden-blonde hair, bright blue fox-like eyes, light freckles, gold hoop earrings, black choker. "
        "Masha stands inside a dark luxury penthouse in front of floor-to-ceiling rain-streaked panoramic glass framing glowing night skyscrapers of Moscow-City, "
        "turning her head over her shoulder in a deep-sapphire silk evening slip dress with piercing blue eyes and a mysterious teasing smirk."
    )
    items_spec = [
        ("ITEM_01", "title_cover", "OK", "ui/title_cover.webp", "cover", ["CARD_01_masha_2k", "BG_10"],
         "Титульная обложка с лицом Маши строго из CARD_01_masha_2k.",
         TITLE_PROMPT, ["title_cover_v2_fixed", "title_cover_v2"]),
        ("ITEM_02", "lounge_card_wine", "OK", "items/lounge_card_wine.webp", "item", ["BG_09"],
         "Улика: VIP-карта клуба и бокал вина (Seedream 1.5K 1:1).",
         extra_prompts["28_lounge_card_wine"], ["28_lounge_card_wine", "prop_lounge_card_wine"]),
        ("ITEM_03", "calla_bouquet", "OK", "items/calla_bouquet.webp", "item", ["BG_13"],
         "Улика: Букет белых калл с запиской (Seedream 1.5K 1:1).",
         extra_prompts["29_calla_bouquet"], ["29_calla_bouquet", "prop_calla_bouquet"]),
        ("ITEM_04", "swing_photo_1408", "OK", "items/swing_photo_1408.webp", "item", ["BG_21"],
         "Улика: Детское фото на качелях 14.08 (Seedream 1.5K 1:1).",
         extra_prompts["30_swing_photo_1408"], ["30_swing_photo_1408", "prop_swing_photo_1408"]),
        ("ITEM_05", "cutout_wine_card", "OK", "items/cutout_wine_card.webp", "cutout", ["ITEM_02"],
         "Хотспот-вырезка для свободного осмотра гостиной (RGBA).",
         SEEDREAM_2K_HEADER + "Isolated cutout PNG on transparent background of matte-black gold-monogrammed VIP lounge card lying on table.", []),
        ("ITEM_06", "cutout_calla_note", "OK", "items/cutout_calla_note.webp", "cutout", ["ITEM_03"],
         "Хотспот-вырезка букета и записки для осмотра кухни (RGBA).",
         SEEDREAM_2K_HEADER + "Isolated cutout PNG on transparent background of cream gift note beside white calla lilies.", []),
        ("ITEM_07", "cutout_silk_lace", "OK", "items/cutout_silk_lace.webp", "cutout", ["BG_17"],
         "Хотспот-вырезка кружевного белья на змеевике в ванной (RGBA).",
         SEEDREAM_2K_HEADER + "Isolated cutout PNG on transparent background of folded delicate white floral lace lingerie on chrome towel rail.", []),
        ("ITEM_08", "cutout_swing_frame", "OK", "items/cutout_swing_frame.webp", "cutout", ["ITEM_04"],
         "Хотспот-вырезка фоторамки на тумбочке в спальне (RGBA).",
         SEEDREAM_2K_HEADER + "Isolated cutout PNG on transparent background of vintage silver tabletop photo frame.", []),
    ]
    for uid, slug, st, grel, kind, refs, note, prm, hints in items_spec:
        add(uid, "04_ПРЕДМЕТЫ_УЛИКИ_И_ОБЛОЖКА", slug, st, kind, refs, note, prm, game_rel=grel, hints=hints)
    prop_w = kie_by_id.get("prop_father_watch_canon", {})
    add(
        "PROP_01",
        "04_ПРЕДМЕТЫ_УЛИКИ_И_ОБЛОЖКА",
        "father_watch_canon",
        "OK",
        "item",
        ["Style Seedream Dispatch"],
        "Эталонная карточка уникальных отцовских часов (восьмиугольный стальной корпус с латунным кольцом, 8:45, Y-трещина, коньячный ремень) для всех кадров и видео.",
        prop_w.get("prompt", ""),
        game_rel=None,
        direct_src=PROD_DIR / "01_character_cards/_CANONICAL_CARDS/prop_father_watch_canon.png",
    )

    # ------------------------------------------------------------------
    # 5. 05_СЮЖЕТ_ПОКАДРОВО_ПО_ИГРЕ (Ch1: 37, Ch2: 18, Ch3: 10 — chronological!)
    # ------------------------------------------------------------------
    # Extract exact chronological first-appearance order per chapter
    first_seen: dict[str, int] = {}
    for step_i, row in enumerate(timeline, 1):
        bg = (row.get("bg") or "").lstrip("./")
        if bg.startswith("assets/story/"):
            rel = bg[len("assets/"):]
            if rel not in first_seen:
                first_seen[rel] = step_i

    # Ch1 metadata per `assets/story/intro_...`
    CH1_META = {
        "story/intro_1/doc_watch.webp": (
            "OK", ["PROP_01", "BG_02"],
            "Отцовские часы PROP_01 ровно на запястье + справка без фамилии на фоне ворот интерната в дождь (без досок и лавочек).",
            extra_prompts["24_doc_watch"], ["24_doc_watch", "cg_intro1_doc_watch"],
        ),
        "story/intro_1/katya_farewell.webp": (
            "OK", ["BG_33", "CARD_02_artyom_2k", "CARD_03"],
            "Люберецкая остановка BG_33: Артём ждёт под козырьком, к нему по дождю прибегает Катя.",
            "", ["14_katya_farewell", "cg_intro1_katya_farewell"],
        ),
        "story/intro_1/katya_cross_hands.webp": (
            "OK", ["CARD_02_artyom_2k", "CARD_03"],
            "Крупный план рук: Катя кладёт серебряный крестик на шнурке в ладонь Артёма (анатомия чистая 5 пальцев).",
            find_space_prompt(space_prompts, "sd_intro1_katya_cross_hands"),
            ["15_katya_cross_hands", "sd_intro1_katya_cross_hands", "cg_intro1_katya_cross_fixed"],
        ),
        "story/intro_1/katya_hug_alpha.webp": (
            "OK", ["CARD_02_artyom_2k", "CARD_03", "BG_33"],
            "Альфа-ветка: тёплое объятие Артёма и Кати под стеклянным козырьком люберецкой остановки BG_33.",
            "", [],
        ),
        "story/intro_1/bus_stop_alone.webp": (
            "OK", ["BG_33", "CARD_02_artyom_2k"],
            "Артём один под козырьком люберецкой остановки BG_33 с номером Маши и смартфоном (CARD_02).",
            "", ["16_bus_stop_alone", "sd_intro1_bus_stop_alone", "cg_intro1_bus_stop_alone"],
        ),
        "story/intro_1/mc_emotional_closeup.webp": (
            "OK", ["CARD_02_artyom_2k", "BG_03"],
            "Клоуз-ап Артёма у телефона под дождём (строго CARD_02).",
            "", ["17_mc_emotional_closeup", "sd_intro1_mc_emotional_closeup", "cg_intro1_mc_emotional_closeup"],
        ),
        "story/intro_2/trolleybus_mc_temple.webp": (
            "OK", ["CARD_02_artyom_2k", "BG_05"],
            "Артём у окна вечернего троллейбуса (синхронизировано с Kling-видео VID_02).",
            find_space_prompt(space_prompts, "sd_intro2_trolleybus_temple"),
            ["sd_intro2_trolleybus_temple"],
        ),
        "story/intro_2/flashback_sepia.webp": (
            "OK", ["CARD_01", "CARD_02", "CARD_05_veronika_2k"],
            "Воспоминание 12 лет назад в подъезде (сепия).",
            extra_prompts["25_flashback_sepia"],
            ["25_flashback_sepia", "cg_intro2_flashback_sepia"],
        ),
        "story/intro_2/fantasy_librarian.webp": (
            "OK", ["CARD_01_masha_2k"],
            "Комедийная фантазия #1: Маша-библиотекарша в огромном свитере.",
            extra_prompts["26_fantasy_librarian"],
            ["26_fantasy_librarian", "cg_intro2_fantasy_librarian"],
        ),
        "story/intro_2/fantasy_office.webp": (
            "OK", ["CARD_01_masha_2k"],
            "Комедийная фантазия #2: Маша-уставшая офисная клеркша в метро.",
            extra_prompts["27_fantasy_office"],
            ["27_fantasy_office", "cg_intro2_fantasy_office"],
        ),
        "story/intro_3/masha_reveal.webp": (
            "OK", ["CARD_01_masha_2k", "BG_07"],
            "Культовый выход Маши у кофейни на Малой Бронной (без машин на фоне).",
            find_space_prompt(space_prompts, "sd_intro3_masha_reveal_clean"),
            ["sd_intro3_masha_reveal_clean"],
        ),
        "story/intro_3/hug_embrace.webp": (
            "OK", ["CARD_01_masha_2k", "CARD_02_artyom_2k", "BG_07"],
            "Объятие у кофейни без артефактов лишних рук (синхронизировано с Kling VID_04).",
            find_space_prompt(space_prompts, "sd_intro3_hug_clean"),
            ["sd_intro3_hug_clean"],
        ),
        "story/intro_3/father_watch_table.webp": (
            "OK", ["BG_08", "PROP_01"],
            "Стол в кофейне на Бронной: уникальные отцовские часы PROP_01 между чашками капучино и свечой.",
            extra_prompts["18_father_watch_table"],
            ["18_father_watch_table", "cg_intro3_father_watch_table"],
        ),
        "story/intro_3/secret_call.webp": (
            "OK", ["CARD_01_masha_2k", "BG_08"],
            "Одинокий вибрирующий смартфон на столике в кофейне (без второго лишнего экрана).",
            "", ["19_secret_call", "cg_intro3_secret_call"],
        ),
        "story/intro_4/porsche_ext.webp": (
            "OK", ["Style Seedream Dispatch"],
            "Чёрный Porsche Panamera едет под ночным дождём к Москва-Сити (основной ракурс).",
            find_space_prompt(space_prompts, "sd_intro4_porsche_ext"),
            ["sd_intro4_porsche_ext"],
        ),
        "story/intro_4/porsche_two_shot_lhd.webp": (
            "OK", ["CARD_01_masha_2k", "CARD_02_artyom_2k"],
            "Общий план в LHD салоне Porsche (Маша за рулём слева авто, Артём пассажир по CARD_02).",
            extra_prompts["03_porsche_two_shot_lhd"],
            ["03_porsche_two_shot_lhd"],
        ),
        "story/intro_4/porsche_ots_mc_lhd.webp": (
            "OK", ["CARD_02_artyom_2k"],
            "Ракурс через плечо на пассажира Артёма (строго CARD_02, LHD салон Porsche).",
            extra_prompts["05_porsche_ots_mc_lhd"],
            ["05_porsche_ots_mc_lhd"],
        ),
        "story/intro_4/porsche_ots_masha_lhd.webp": (
            "OK", ["CARD_01_masha_2k"],
            "Ракурс из салона на Машу за левым рулём Porsche (LHD корректный).",
            extra_prompts["04_porsche_ots_masha_lhd"],
            ["04_porsche_ots_masha_lhd"],
        ),
        "story/intro_4/penthouse_arrival.webp": (
            "OK", ["CARD_02_artyom_2k", "CARD_01_masha_2k", "BG_09"],
            "Вход Артёма и Маши в дождливую гостиную пентхауса (CARD_02 + CARD_01).",
            extra_prompts["07_penthouse_arrival"],
            ["07_penthouse_arrival", "cg_intro4_penthouse_arrival"],
        ),
        "story/intro_5/01_doorway_wide.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10", "SPR_09"],
            "01:42 — Маша босиком тихо заходит с туфлями в руках (геометрия гостиной BG_10).",
            find_space_prompt(space_prompts, "sd_intro5_01_doorway_wide"),
            ["08_01_doorway_wide", "sd_intro5_01_doorway_wide"],
        ),
        "story/intro_5/02_low_heels_hem.webp": (
            "OK", ["BG_10", "SPR_09"],
            "Нижний ракурс: туфли-лодочки и подол сапфирового платья на ковре.",
            find_space_prompt(space_prompts, "sd_intro5_02_low_heels_hem"),
            ["sd_intro5_02_low_heels_hem"],
        ),
        "story/intro_5/03_sofa_lashes_pov.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "POV сквозь полуприкрытые ресницы с дивана — Маша одна поправляет плед на зрителе.",
            find_space_prompt(space_prompts, "sd_intro5_03_sofa_lashes_pov"),
            ["09_03_sofa_lashes_pov", "sd_intro5_03_sofa_lashes_pov"],
        ),
        "story/intro_5/04_window_silhouette.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10", "SPR_09"],
            "Силуэт Маши у панорамного окна Сити (тянется к застёжке платья).",
            find_space_prompt(space_prompts, "sd_intro5_04_window_silhouette_ots"),
            ["sd_intro5_04_window_silhouette_ots"],
        ),
        "story/intro_5/05_macro_spine_zipper.webp": (
            "OK", ["CARD_01_masha_2k", "SPR_09"],
            "Макро молнии вдоль спины в отблесках Сити.",
            find_space_prompt(space_prompts, "sd_intro5_05_macro_spine_zipper"),
            ["sd_intro5_05_macro_spine_zipper"],
        ),
        "story/intro_5/05b_dress_slips_shoulders.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 3/14 ночного раздевания: бретели платья мягко спускаются с плеч Маши у окна Сити.",
            "", [],
        ),
        "story/intro_5/05c_dress_slides_hips.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 4/14 ночного раздевания: расстёгнутый сапфировый шёлк спускается ниже бёдер, открывая спину и белое кружево.",
            "", [],
        ),
        "story/intro_5/06_low_silk_stockings.webp": (
            "OK", ["BG_10", "SPR_09"],
            "Кадр 5/14: сапфировый шёлк у босых ступней; Маша в белом кружевном комплекте и чулках.",
            find_space_prompt(space_prompts, "sd_intro5_06_low_silk_stockings"),
            ["sd_intro5_06_low_silk_stockings"],
        ),
        "story/intro_5/06b_step_out_dress.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 6/14 ночного раздевания: Маша переступает платье и наклоняется поднять шёлк с ковра.",
            "", [],
        ),
        "story/intro_5/07_glass_reflection.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 7/14: отражение Маши у тёмного панорамного стекла в белом кружеве и чулках.",
            find_space_prompt(space_prompts, "sd_intro5_07_glass_reflection"),
            ["10_07_glass_reflection", "sd_intro5_07_glass_reflection"],
        ),
        "story/intro_5/07b_bra_clasp_macro.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 8/14 ночного раздевания: макро со спины — пальцы расстёгивают застёжку белого кружевного лифчика.",
            "", [],
        ),
        "story/intro_5/07c_bra_straps_slide.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 9/14 ночного раздевания: расстёгнутый лифчик расходится поперёк спины, белые лямки соскальзывают с плеч.",
            "", [],
        ),
        "story/intro_5/07d_bra_off_back_view.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 10/14 ночного раздевания: голая спина в свете башен Сити, снятый лифчик свисает с пальцев у бедра.",
            "", [],
        ),
        "story/intro_5/07e_bra_drop_side_silh.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 11/14 ночного раздевания: контровой силуэт — Маша сбрасывает лифчик на платье и убирает волосы.",
            "", [],
        ),
        "story/intro_5/07f_stocking_peel_chair.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 12/14 ночного раздевания: Маша поднимает ногу и стягивает белый чулок с бедра и колена.",
            "", [],
        ),
        "story/intro_5/07g_stocking_off_bare_legs.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 13/14 ночного раздевания: без лифчика и чулок, босые ноги на ковре и взгляд через голое плечо.",
            "", [],
        ),
        "story/intro_5/07h_tuck_blanket_robe.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10"],
            "Кадр 14/14 ночного раздевания: Маша в коротком тёмно-синем шёлковом халатике поправляет плед у дивана.",
            "", [],
        ),
        "story/intro_5/awake_sofa.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10", "SPR_09"],
            "01:45 — ГГ просыпается, Маша сидит на диване в сапфировом платье с картами.",
            extra_prompts["11_awake_sofa"],
            ["11_awake_sofa", "cg_intro5_awake_sofa"],
        ),
        "story/intro_5/08_cards_table_pov.webp": (
            "OK", ["CARD_01_masha_2k", "BG_10", "SPR_09"],
            "01:46 — POV расклад на 4 Королев за мраморным столиком (в том же сапфировом платье и диване).",
            find_space_prompt(space_prompts, "sd_intro5_08_cards_table_pov"),
            ["sd_intro5_08_cards_table_pov"],
        ),
        "story/intro_6/01_shower_door_ajar.webp": (
            "OK", ["BG_20", "CARD_01_masha_2k"],
            "07:32 — Приоткрытая дверь ванной и пар за стеклом (квадратная хром-лейка BG_20).",
            find_space_prompt(space_prompts, "sd_intro6_01_shower_door_ajar"),
            ["sd_intro6_01_shower_door_ajar"],
        ),
        "story/intro_6/02_shower_low_angle.webp": (
            "OK", ["BG_20", "CARD_01_masha_2k"],
            "Утренний душ: нижний контровой ракурс в солнечном пару.",
            find_space_prompt(space_prompts, "sd_intro6_02_shower_low_angle"),
            ["sd_intro6_02_shower_low_angle"],
        ),
        "story/intro_6/02b_shower_profile_water.webp": (
            "OK", ["BG_20", "CARD_01_masha_2k"],
            "Новый расширенный кадр душа: боковой силуэт Маши за мокрым стеклом с той же квадратной лейкой.",
            "", [],
        ),
        "story/intro_6/03_shower_high_angle.webp": (
            "OK", ["BG_20", "CARD_01_masha_2k"],
            "Утренний душ: верхний ракурс под квадратной лейкой в густом пару.",
            extra_prompts["06_03_shower_high_angle"],
            ["06_03_shower_high_angle", "sd_intro6_03_shower_high_angle"],
        ),
        "story/intro_6/04_shower_steamy_mirror.webp": (
            "OK", ["BG_20", "CARD_01_masha_2k"],
            "Ладонь на запотевшем стекле и взгляд в зеркало в утреннем душе.",
            find_space_prompt(space_prompts, "sd_intro6_04_shower_steamy_mirror"),
            ["sd_intro6_04_shower_steamy_mirror"],
        ),
        "story/intro_6/towel_high_loyalty.webp": (
            "OK", ["CARD_01_masha_2k", "BG_24", "SPR_11"],
            "Утро в спальне у гардеробной (высокое доверие): Маша в белом полотенце улыбается через плечо.",
            extra_prompts["12_towel_high_loyalty"],
            ["12_towel_high_loyalty", "cg_intro6_towel_high"],
        ),
        "story/intro_6/towel_low_loyalty.webp": (
            "OK", ["CARD_01_masha_2k", "BG_20", "SPR_11"],
            "Дверь ванной приоткрыта (низкое доверие): Маша сурово смотрит, придерживая полотенце.",
            extra_prompts["13_towel_low_loyalty"],
            ["13_towel_low_loyalty", "cg_intro6_towel_low"],
        ),
        "story/intro_6/lenka_intercom.webp": (
            "OK", ["CARD_04_lenka_2k", "BG_29"],
            "Видеодомофон в прихожей с Ленкой (строго CARD_04, бомбер + кофе).",
            "", ["cg_intro6_lenka_intercom_v3", "cg_intro6_lenka_intercom_fixed"],
        ),
    }

    ch1_rels = sorted(
        CH1_META.keys(),
        key=lambda r: (first_seen.get(r, 999), r),
    )
    for idx, rel in enumerate(ch1_rels, 1):
        st, refs, note, prm, hints = CH1_META[rel]
        slug = rel.split("/")[-1].replace(".webp", "")
        add(f"CH1_{idx:02d}", "05_СЮЖЕТ_ПОКАДРОВО_ПО_ИГРЕ/01_Глава_1_Интро", slug, st, "cg", refs, note, prm, game_rel=rel, hints=hints)

    # Ch2 (18 CGs in chronological play order, all refreshed in Seedream 5.5 1.5K)
    CH2_SPECS = [
        ("story/ch2/01_lenka_entrance.webp", "OK", ["CARD_04_lenka_2k", "BG_12"],
         "Ленка врывается на порог пентхауса со стаканами кофе (CARD_04).", "cg_ch2_01_lenka_entrance"),
        ("story/ch2/02_kitchen_trio_coffee.webp", "OK", ["CARD_01_masha_2k", "CARD_02_artyom_2k", "CARD_04_lenka_2k", "BG_16"],
         "Трое на кухне BG_16 утром с рафом (CARD_01 + CARD_02 + CARD_04).", "cg_ch2_02_kitchen_trio_coffee"),
        ("story/ch2/03_masha_urgent_departure.webp", "OK", ["CARD_01_masha_2k", "CARD_04_lenka_2k", "BG_12"],
         "Маша убегает на встречу после срочного звонка.", "cg_ch2_03_masha_urgent_departure"),
        ("story/ch2/04_lenka_sofa_mystery.webp", "OK", ["CARD_04_lenka_2k", "BG_12"],
         "Ленка на диване гостиной бросает ядовитый намёк про хозяина квартиры.", "cg_ch2_04_lenka_sofa_mystery"),
        ("story/ch2/05_mc_workout_wide.webp", "OK", ["CARD_02_artyom_2k", "BG_12"],
         "Отжимания Артёма без футболки на ковре (крестик Кати на шее).", "cg_ch2_05_mc_workout_wide"),
        ("story/ch2/06_lenka_doorway_watching.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Ленка в чёрном топе наблюдает из проёма кухни за тренировкой Артёма.", "cg_ch2_06_lenka_doorway_watching"),
        ("story/ch2/07_lenka_approaches_low_angle.webp", "OK", ["CARD_04_lenka_2k", "BG_12"],
         "Низкий ракурс POV: Ленка подходит босиком с водой и полотенцем.", "cg_ch2_07_lenka_approaches_low_angle"),
        ("story/ch2/07b_lenka_towel_wipe.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Новый расширенный кадр сближения: Ленка промокает плечо и ключицу Артёма полотенцем.", "ch2_07b_lenka_towel_wipe"),
        ("story/ch2/08_sofa_tension_closeup.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Пальцы Ленки касаются шнурка крестика у ключицы (тату на внутреннем ЛЕВОМ запястье).", "cg_ch2_08_sofa_tension_closeup"),
        ("story/ch2/08c_lenka_accidental_touch.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Случайное касание на диване: Ленка тянется за пледом и задерживает ладонь на паху Артёма поверх спортивок.", "ch2_08c_lenka_accidental_touch"),
        ("story/ch2/08d_lenka_boobs_tease.webp", "OK", ["CARD_04_lenka_2k", "BG_12"],
         "Провокация Ленки на подушках: жалуется на мелкую грудь по сравнению с Машей и предлагает проверить.", "ch2_08d_lenka_boobs_tease"),
        ("story/ch2/08b_lenka_knee_between.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Расширенный кадр на диване: Ленка опирается коленом рядом с бедром и шепчет на ухо.", "ch2_08b_lenka_knee_between"),
        ("story/ch2/08e_mc_hands_on_top.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Ветка 'Потрогать' (ключевой кадр под анимацию): ладони Артёма поверх чёрного топика Ленки.", "ch2_08e_mc_hands_on_top"),
        ("story/ch2/08f_lift_top_underbust.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Выбор 'Снять топик': ткань задирается вверх по рёбрам, Ленка втягивает воздух.", "ch2_08f_lift_top_underbust"),
        ("story/ch2/08g_lenka_slaps_hands.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Ленка шлёпает Артёма по рукам, одёргивает топик и перехватывает инициативу.", "ch2_08g_lenka_slaps_hands"),
        ("story/ch2/08h_lenka_groin_bulge_nail.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Крупный план: под серыми спортивками надувается стояк, Ленка медленно ведёт острым ногтем.", "ch2_08h_lenka_groin_bulge_nail"),
        ("story/ch2/08i_lenka_groin_smirk_pov.webp", "OK", ["CARD_04_lenka_2k", "BG_12"],
         "POV с дивана: хищная торжествующая ухмылка Ленки прямо над пахом ГГ.", "ch2_08i_lenka_groin_smirk_pov"),
        ("story/ch2/09_lenka_leaning_over_pov.webp", "OK", ["CARD_04_lenka_2k", "BG_12"],
         "POV снизу: Ленка нависает над Артёмом на подушках дивана.", "cg_ch2_09_lenka_leaning_over_pov"),
        ("story/ch2/10_lenka_straddle_side.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Переснято (естественные колени): Ленка сидит верхом на диване, ОБЕ ладони Артёма открыто лежат на подушках.", "ch2_10_lenka_straddle_side"),
        ("story/ch2/10c_lenka_throat_hold.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Если дерзил с топиком: Ленка в седле прихватывает ГГ за горло и подбородок.", "ch2_10c_lenka_throat_hold"),
        ("story/ch2/10d_lenka_lap_grab_straddle.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Если сдерживался: Ленка в седле уверенно сжимает пах Артёма поверх серых спортивок.", "ch2_10d_lenka_lap_grab_straddle"),
        ("story/ch2/10e_ride_rise_rear_angle.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Стоп-моушен кадр 1 (вид сзади): Ленка приподнимается в седле над бёдрами ГГ (джинсы сзади).", "ch2_10e_ride_rise_rear_angle"),
        ("story/ch2/10f_ride_drop_rear_grind.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Стоп-моушен кадр 2 (вид сзади): резкое опускание на ГГ вплотную, пальцы Артёма на талии.", "ch2_10f_ride_drop_rear_grind"),
        ("story/ch2/10g_ride_close_chest_breath.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Стоп-моушен кадр 3: лица в сантиметре, сбитое дыхание за секунду до прихода Маши.", "ch2_10g_ride_close_chest_breath"),
        ("story/ch2/10b_lenka_straddle_waist.webp", "OK", ["CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Переснято (естественные колени): ветка 'Потерять голову' — руки Артёма сжимают талию за миг до замка.", "ch2_10b_lenka_straddle_waist"),
        ("story/ch2/11_masha_catches_them_wide.webp", "OK", ["CARD_01_masha_2k", "CARD_04_lenka_2k", "CARD_02_artyom_2k", "BG_12"],
         "Маша внезапно возвращается и застаёт сцену на диване.", "cg_ch2_11_masha_catches_them_wide"),
        ("story/ch2/12_masha_shock_closeup.webp", "OK", ["CARD_01_masha_2k", "BG_12"],
         "Крупный план шока Маши — документы выпадают из рук.", "cg_ch2_12_masha_shock_closeup"),
        ("story/ch2/13_lenka_fake_accusation.webp", "OK", ["CARD_04_lenka_2k", "CARD_01_masha_2k", "BG_12"],
         "Театральное ложное обвинение Ленки.", "cg_ch2_13_lenka_fake_accusation"),
        ("story/ch2/14_masha_bitter_fallout.webp", "OK", ["CARD_01_masha_2k", "CARD_02_artyom_2k", "BG_12"],
         "Тяжёлый разговор с Машей после ухода Ленки.", "cg_ch2_14_masha_bitter_fallout"),
        ("story/ch2/15_mc_packs_leaves.webp", "OK", ["CARD_02_artyom_2k", "CARD_01_masha_2k", "BG_12"],
         "Артём уходит из пентхауса с рюкзаком.", "cg_ch2_15_mc_packs_leaves"),
    ]
    for idx, (rel, st, refs, note, key) in enumerate(CH2_SPECS, 1):
        raw_p = extra_prompts.get(key, "")
        hints = [key]
        slug = rel.split("/")[-1].replace(".webp", "")
        add(f"CH2_{idx:02d}", "05_СЮЖЕТ_ПОКАДРОВО_ПО_ИГРЕ/02_Глава_2_Пентхаус", slug, st, "cg", refs, note,
            (SEEDREAM_2K_HEADER + "Vertical 9:16 CG: " + raw_p) if raw_p else "", game_rel=rel, hints=hints)

    # Ch3 (10 CGs in chronological play order, all refreshed in Seedream 5.5 1.5K)
    CH3_SPECS = [
        ("story/ch3/01_mc_sad_moscow_walk.webp", "OK", ["CARD_02_artyom_2k", "BG_25"],
         "Артём бредёт один вдоль гранитной набережной Пресни.",
         "cg_ch3_01_mc_sad_moscow_walk", ["cg_ch3_01_mc_sad_moscow_walk"]),
        ("story/ch3/02_katya_glowup_reveal.webp", "OK", ["CARD_08", "BG_26", "SPR_18"],
         "Преображение Кати у входа в Парк Горького (CARD_08 без очков, косички, жакет).",
         "cg_ch3_02_katya_glowup_reveal", ["cg_ch3_02_katya_glowup_reveal"]),
        ("story/ch3/03_park_coffee_walk.webp", "OK", ["CARD_02_artyom_2k", "CARD_08", "BG_27"],
         "Тёплая прогулка с вишнёвым пуншем по золотой кленовой аллее.",
         "cg_ch3_03_park_coffee_walk", ["cg_ch3_03_park_coffee_walk"]),
        ("story/ch3/04_katya_lipgloss_closeup.webp", "OK", ["CARD_08", "BG_27"],
         "Романтический крупный план: сахарная пудра в уголке губ Кати.",
         "cg_ch3_04_katya_lipgloss_closeup", ["cg_ch3_04_katya_lipgloss_closeup"]),
        ("story/ch3/04b_katya_lip_touch_macro.webp", "OK", ["CARD_08", "CH3_04", "BG_27"],
         "Альфа-ветка: Артём осторожно стирает пудру пальцем с уголка губ Кати.",
         "04b_katya_lip_touch_macro_override", ["04b_katya_lip_touch_macro_nb"]),
        ("story/ch3/05_katya_archive_folder.webp", "OK", ["CARD_08", "CARD_02_artyom_2k", "BG_28"],
         "На скамейке у пруда: Катя открывает папку 'АРХИВНОЕ ДЕЛО • 2014'.",
         "cg_ch3_05_katya_archive_folder", ["cg_ch3_05_katya_archive_folder"]),
        ("story/ch3/06_macro_father_dossier.webp", "OK", ["PROP_01", "CARD_02_artyom_2k (рука)", "BG_28"],
         "Макро документов архива 2014 года, квитанции часовой мастерской Арбата и отцовских часов PROP_01 ровно на запястье.",
         "cg_ch3_06_macro_father_dossier", ["cg_ch3_06_macro_father_dossier"]),
        ("story/ch3/07_katya_farewell_kiss_cheek.webp", "OK", ["CARD_08", "CARD_02_artyom_2k", "BG_31"],
         "Прощальный поцелуй Кати в щёку у входа в метро Парк Культуры.",
         "cg_ch3_07_katya_farewell_kiss_cheek", ["cg_ch3_07_katya_farewell_kiss_cheek"]),
        ("story/ch3/08_arbat_watchmaker_cliffhanger.webp", "OK", ["CARD_02_artyom_2k", "BG_32"],
         "Исправлено в 1.5K: ступени арки 'ЧАСОВОЕ АТЕЛЬЕ' ведут ВНИЗ в полуподвал (без дубля вывески).",
         "arbat_08_override", ["cg_ch3_08_arbat_watchmaker_cliffhanger"]),
        ("story/ch3/09_arbat_sedan_ambush_finale.webp", "OK", ["CARD_02_artyom_2k", "CARD_07_watchmaker_2k", "BG_32"],
         "Финал Акта 1: седой часовщик с ключом на ступенях ВНИЗ и чёрный седан без номеров в конце переулка.",
         "arbat_09_override", ["09_arbat_sedan_ambush_finale_nb"]),
    ]
    for idx, (rel, st, refs, note, key, hints) in enumerate(CH3_SPECS, 1):
        raw_p = extra_prompts.get(key, "")
        slug = rel.split("/")[-1].replace(".webp", "")
        add(f"CH3_{idx:02d}", "05_СЮЖЕТ_ПОКАДРОВО_ПО_ИГРЕ/03_Глава_3_Арбат", slug, st, "cg", refs, note,
            (SEEDREAM_2K_HEADER + "Vertical 9:16 CG: " + raw_p) if raw_p else "", game_rel=rel, hints=hints)

    # ------------------------------------------------------------------
    # 6. 06_ВИДЕО_АНИМАЦИИ (17 MP4s — видео-анимации оставлены под отдельный прогон)
    # ------------------------------------------------------------------
    uid_by_rel = {it["game_rel"]: it["uid"] for it in items if it.get("game_rel")}

    def c1(rel: str, suffix: str = "") -> str:
        u = uid_by_rel.get(rel, rel)
        return f"{u}{suffix}"

    VIDEOS_OK = [
        ("VID_02", "trolleybus_temple_10s", "videos/loops/trolleybus_temple_10s.mp4", [c1("story/intro_2/trolleybus_mc_temple.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре; .mp4 сохранён на диске): совпадает с {c1('story/intro_2/trolleybus_mc_temple.webp')}.",
         find_space_prompt(space_prompts, "Scene 1 (10s LOOP)")),
        ("VID_03", "macro_raindrops_10s", "videos/loops/macro_raindrops_10s.mp4", ["BG_06"],
         "ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре; .mp4 сохранён на диске): совпадает с BG_06.",
         find_space_prompt(space_prompts, "Scene E9 (10s LOOP)")),
        ("VID_04", "hug_embrace_5s", "videos/oneshots/hug_embrace_5s.mp4", [c1("story/intro_3/hug_embrace.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре; .mp4 сохранён на диске): совпадает с {c1('story/intro_3/hug_embrace.webp')}.",
         find_space_prompt(space_prompts, "Scene 3 (5s FREEZE END-FRAME)")),
        ("VID_05", "spine_zipper_5s", "videos/oneshots/spine_zipper_5s.mp4", [c1("story/intro_5/05_macro_spine_zipper.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре; .mp4 сохранён на диске): совпадает с {c1('story/intro_5/05_macro_spine_zipper.webp')}.",
         find_space_prompt(space_prompts, "Scene N5 (5s FREEZE)")),
        ("VID_06", "silk_stockings_5s", "videos/oneshots/silk_stockings_5s.mp4", [c1("story/intro_5/06_low_silk_stockings.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре; .mp4 сохранён на диске): совпадает с {c1('story/intro_5/06_low_silk_stockings.webp')}.",
         find_space_prompt(space_prompts, "Scene N6 (5s FREEZE)")),
        ("VID_07", "steamy_mirror_5s", "videos/oneshots/steamy_mirror_5s.mp4", [c1("story/intro_6/04_shower_steamy_mirror.webp")],
         f"Чистый Kling 720p (5s freeze, АКТИВНО В ДУШЕ): совпадает с {c1('story/intro_6/04_shower_steamy_mirror.webp')}.",
         find_space_prompt(space_prompts, "Scene M4 (5s FREEZE)")),
    ]
    for uid, slug, grel, refs, note, prm in VIDEOS_OK:
        add(uid, "06_ВИДЕО_АНИМАЦИИ/01_Kling_Чистые_720p", slug, "OK", "video", refs, note, prm, game_rel=grel)

    VIDEOS_FIX = [
        ("VID_01", "trolley_pull_in_5s", "videos/oneshots/trolley_pull_in_5s.mp4", ["BG_03", "BG_33"],
         "УСТАРЕЛО ДЛЯ INTRO_1 (отключено в intro_1.js): фон остановки BG_03/BG_33 теперь люберецкий с городским автобусом, файл троллейбусного ролика оставлен на диске без удаления под перегенерацию I2V из BG_03.",
         find_space_prompt(space_prompts, "Scene E5 (5s FREEZE)")),
        ("VID_08", "porsche_rain_drive_5s", "videos/loops/porsche_rain_drive_5s.mp4", [c1("story/intro_4/porsche_ext.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре) • КОСЯК WAN 480p (MAE 41.6): Стартовый кадр не совпадает с постер-кадром {c1('story/intro_4/porsche_ext.webp')}!",
         find_space_prompt(space_prompts, "Scene E10 (10s LOOP)")),
        ("VID_09", "doorway_arrival_5s", "videos/oneshots/doorway_arrival_5s.mp4", [c1("story/intro_5/01_doorway_wide.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре) • КОСЯК WAN 480p (MAE 46.1): Не совпадает с {c1('story/intro_5/01_doorway_wide.webp')}!",
         find_space_prompt(space_prompts, "Scene N1 (5s FREEZE)")),
        ("VID_10", "window_silhouette_5s", "videos/oneshots/window_silhouette_5s.mp4", [c1("story/intro_5/04_window_silhouette.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре) • КОСЯК WAN 480p (MAE 49.0): Не совпадает с {c1('story/intro_5/04_window_silhouette.webp')}!",
         find_space_prompt(space_prompts, "Wan 3.0 (480p 6s FREEZE)")),
        ("VID_11", "cards_table_pov_5s", "videos/oneshots/cards_table_pov_5s.mp4", [c1("story/intro_5/08_cards_table_pov.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре) • КОСЯК WAN 480p (MAE 54.5): Не совпадает с {c1('story/intro_5/08_cards_table_pov.webp')}!",
         find_space_prompt(space_prompts, "Scene N8 (10s LOOP)")),
        ("VID_12", "shower_door_ajar_5s", "videos/loops/shower_door_ajar_5s.mp4", [c1("story/intro_6/01_shower_door_ajar.webp")],
         f"КОСЯК WAN 480p (MAE 52.8): Не совпадает с {c1('story/intro_6/01_shower_door_ajar.webp')}! Перегенерить I2V с Start Image = {c1('story/intro_6/01_shower_door_ajar.webp')}.",
         find_space_prompt(space_prompts, "Wan 3.0 (480p 6s LOOP) — Душ сквозь")),
        ("VID_13", "shower_low_angle_5s", "videos/oneshots/shower_low_angle_5s.mp4", [c1("story/intro_6/02_shower_low_angle.webp")],
         f"КОСЯК WAN 480p (MAE 70.1): Полностью не совпадает с {c1('story/intro_6/02_shower_low_angle.webp')}! Перегенерить в Kling 2.5 с Start Image = {c1('story/intro_6/02_shower_low_angle.webp')}.",
         find_space_prompt(space_prompts, "Scene M2 (10s LOOP)")),
        ("VID_14", "shower_high_angle_5s", "videos/loops/shower_high_angle_5s.mp4", [c1("story/intro_6/03_shower_high_angle.webp")],
         f"КОСЯК WAN 480p (MAE 77.0): Полностью не совпадает с {c1('story/intro_6/03_shower_high_angle.webp')}! Перегенерить I2V с Start Image = {c1('story/intro_6/03_shower_high_angle.webp')}.",
         find_space_prompt(space_prompts, "Wan 3.0 (480p 6s LOOP) — Верхний ракурс")),
        ("VID_15", "doc_watch_5s", "videos/oneshots/doc_watch_5s.mp4", [c1("story/intro_1/doc_watch.webp")],
         f"КОСЯК/АРХИВ (не привязан в коде, старый старт-кадр): Перегенерить I2V от {c1('story/intro_1/doc_watch.webp')} если нужна анимация справки и часов.",
         "Silent subtle macro 2D animation: faint drizzle mist and subtle shadow drift over vintage cracked mechanical watch and stamped release folder on wet wooden table, hands frozen at 8:45. Camera locked."),
        ("VID_16", "secret_call_5s", "videos/oneshots/secret_call_5s.mp4", [c1("story/intro_3/secret_call.webp")],
         f"ОТКЛЮЧЕНО В КОДЕ (только 4 ролика душа Маши активны в игре) • КОСЯК (MAE 58.6): Старое видео не совпадает с исправленным {c1('story/intro_3/secret_call.webp')}.",
         "Silent tense 2D animation in Dispatch style: blonde woman across cafe booth table freezes slightly as the SINGLE smartphone lying beside her cappuccino gently buzzes and lights up on the wooden tabletop; rain bokeh shimmers softly outside the window. Camera locked."),
        ("VID_17", "lenka_intercom_5s", "videos/oneshots/lenka_intercom_5s.mp4", [c1("story/intro_6/lenka_intercom.webp")],
         f"КОСЯК/УСТАРЕЛ (не подключён в коде): {c1('story/intro_6/lenka_intercom.webp')} уже обновлён под CARD_04 — осталось прогнать I2V от {c1('story/intro_6/lenka_intercom.webp')}.",
         find_space_prompt(space_prompts, "Scene M5 (5s FREEZE)")),
    ]
    for uid, slug, grel, refs, note, prm in VIDEOS_FIX:
        add(uid, "06_ВИДЕО_АНИМАЦИИ/02_На_Переделку_Стартовый_Кадр", slug, "FIX", "video", refs, note, prm, game_rel=grel)

    return items


def export_image_with_meta(item: dict[str, Any], out_path: Path) -> None:
    """Writes image as PNG with PngInfo metadata + macOS Finder comments/tags."""
    src = Path(item["source_path"])
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        if item["kind"] in ("sprite", "cutout"):
            conv = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
        else:
            conv = im.convert("RGB")
        meta = PngInfo()
        meta.add_text("UID", item["uid"])
        meta.add_text("Status", item["status"])
        meta.add_text("References", ", ".join(item["refs"]))
        meta.add_text("Notes", item["note_ru"])
        meta.add_text("GameAssetPath", item["game_rel"] or "")
        meta.add_text("Prompt", item["prompt"])
        conv.save(out_path, "PNG", pnginfo=meta, optimize=False)

    refs_s = ", ".join(item["refs"])
    finder_comment = (
        f"[{item['status']}] {item['uid']} | Рефы: {refs_s}\n"
        f"Заметка: {item['note_ru']}\n"
        f"Промпт: {item['prompt']}"
    )
    set_finder_metadata(out_path, finder_comment, item["status"])


def export_video_with_meta(item: dict[str, Any], out_path: Path) -> None:
    src = Path(item["source_path"])
    out_path.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, out_path)
    refs_s = ", ".join(item["refs"])
    finder_comment = (
        f"[{item['status']}] {item['uid']} | StartImage: {refs_s}\n"
        f"Заметка: {item['note_ru']}\n"
        f"I2V Промпт: {item['prompt']}"
    )
    set_finder_metadata(out_path, finder_comment, item["status"])


def copy_supporting_subfolders() -> tuple[int, int]:
    """Copies the 22 raw 2K card takes and 12 unkeyed 2K green-screen sprites into reference subfolders."""
    takes_dir = OUT_DIR / "01_КАРТОЧКИ_ПЕРСОНАЖЕЙ_2K/_все_22_дубля_2K"
    takes_dir.mkdir(parents=True, exist_ok=True)
    take_count = 0
    for p in sorted((PROD_DIR / "01_character_cards").glob("0*/card_*.png")):
        dst = takes_dir / p.name
        shutil.copy2(p, dst)
        set_finder_metadata(dst, f"[OK] 2K Seedream 5.5 дубль карточки персонажа: {p.name}", "OK")
        take_count += 1

    green_dir = OUT_DIR / "03_СПРАЙТЫ_И_АВАТАРЫ/_исходники_2K_зеленка"
    green_dir.mkdir(parents=True, exist_ok=True)
    green_count = 0
    for p in sorted((PROD_DIR / "02_sprites_2k").rglob("*.png")):
        dst = green_dir / p.name
        shutil.copy2(p, dst)
        set_finder_metadata(dst, f"[OK] Невырезанный 2K Seedream 5.5 исходник на зелёнке (#00FF00): {p.name}", "OK")
        green_count += 1

    return take_count, green_count


def write_folder_checklists(items: list[dict[str, Any]]) -> None:
    """Writes `_ПРОМПТЫ_И_ЧЕКЛИСТ.md` in each folder with full copy-paste prompts and notes."""
    by_folder: dict[str, list[dict[str, Any]]] = {}
    for it in items:
        by_folder.setdefault(it["folder_rel"], []).append(it)

    for folder_rel, rows in sorted(by_folder.items()):
        md_lines = [
            f"# Чеклист и промпты — `{folder_rel}`",
            "",
            f"Всего файлов в папке: **{len(rows)}** "
            f"(🔴 `FIX`: {sum(r['status']=='FIX' for r in rows)}, "
            f"🟠 `NB`: {sum(r['status']=='NB' for r in rows)}, "
            f"🟢 `OK`: {sum(r['status']=='OK' for r in rows)})",
            "",
            "> Совет: при ручной замене кадра сохрани префикс `UID__` (например `CH1_14__...png`) и запусти `python3 СИНХРОНИЗАТОР_В_ИГРУ.py`.",
            "",
            "---",
            "",
        ]
        for r in rows:
            badge = STATUS_LABEL_RU.get(r["status"], r["status"])
            md_lines.extend(
                [
                    f"## `{r['uid']}` — {badge}",
                    f"- **Файл**: `{r['filename']}`",
                    f"- **Путь в игре**: `{r['game_rel'] or '— (эталон / поддержка)'}`",
                    f"- **Какие рефы прикрепить (References)**: `{', '.join(r['refs'])}`",
                    f"- **Комментарий режиссёра**: {r['note_ru']}",
                    "",
                    "**Промпт для копирования (Seedream 5.5 / I2V):**",
                    "```text",
                    r["prompt"],
                    "```",
                    "",
                ]
            )
        (OUT_DIR / folder_rel / "_ПРОМПТЫ_И_ЧЕКЛИСТ.md").write_text("\n".join(md_lines), encoding="utf-8")


def write_sync_script_and_guide(items: list[dict[str, Any]], steps_count: int) -> None:
    """Writes manifest, state cache, guide markdown, and standalone sync script."""
    manifest = {
        it["uid"]: {
            "rel_path": it["out_rel"],
            "game_rel": it["game_rel"],
            "kind": it["kind"],
            "slug": it["slug"],
        }
        for it in items
    }
    (OUT_DIR / ".remake_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Seed sync state with exact file stats right after export
    sync_state = {}
    for it in items:
        fp = OUT_DIR / it["out_rel"]
        st = fp.stat()
        sync_state[it["uid"]] = {"rel_path": it["out_rel"], "mtime_ns": st.st_mtime_ns, "size": st.st_size}
    (OUT_DIR / ".sync_state.json").write_text(json.dumps(sync_state, ensure_ascii=False, indent=2), encoding="utf-8")

    sync_code = r'''#!/usr/bin/env python3
"""
Авто-синхронизатор переделанных кадров из `МАША_ВСЕ_КАДРЫ_ПО_ПОРЯДКУ/` обратно в `masha-vn-mvp/assets/`.
Как работает:
  1. Ищет в папке все файлы вида `<UID>__...` (пропускает бэкап-подпапки `_все_22_дубля_2K`, `_исходники_2K_зеленка` и превью `.html`).
  2. Сравнивает размер и время модификации с `.sync_state.json` (или обрабатывает всё при `--force`).
  3. Вырезает зелёный/тёмный фон для спрайтов (через clean_alpha_and_avatars.py), подгоняет разрешение под игру и сохраняет `.webp` / `.mp4` в `masha-vn-mvp/assets/`.

Примеры:
  python3 СИНХРОНИЗАТОР_В_ИГРУ.py --dry-run
  python3 СИНХРОНИЗАТОР_В_ИГРУ.py
  python3 СИНХРОНИЗАТОР_В_ИГРУ.py --only CH1_14 CH2_10 CH3_09
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

KIT_DIR = Path(__file__).resolve().parent
MVP_DIR = KIT_DIR.parent / "masha-vn-mvp"
ASSETS_DIR = MVP_DIR / "assets"
TOOLS_DIR = MVP_DIR / "tools"
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from clean_alpha_and_avatars import process_sprite  # noqa: E402

SKIP_DIRS = {"_все_22_дубля_2K", "_исходники_2K_зеленка"}
IMG_EXTS = {".png", ".jpg", ".jpeg", ".webp"}
VID_EXTS = {".mp4", ".webm"}
UID_RE = re.compile(r"^([A-Z0-9]+_[A-Z0-9_]+?)__")


def has_real_transparency(im: Image.Image) -> bool:
    if im.mode not in ("RGBA", "LA"):
        return False
    alpha = np.asarray(im.convert("RGBA"))[:, :, 3]
    corners = [alpha[0, 0], alpha[0, -1], alpha[-1, 0], alpha[-1, -1]]
    opaque_ratio = float((alpha > 240).mean())
    return (min(corners) < 30 and opaque_ratio < 0.92)


def export_rgba_sprite(src: Path, dst: Path) -> str:
    with Image.open(src) as im:
        if has_real_transparency(im):
            rgba = im.convert("RGBA")
            alpha = np.asarray(rgba)[:, :, 3]
            ys, _ = np.where(alpha > 20)
            if len(ys) > 0 and ys.max() < rgba.height - 6:
                rgba = rgba.crop((0, 0, rgba.width, int(ys.max()) + 1))
            scale = min(720 / rgba.width, 1280 / rgba.height)
            nw, nh = max(1, int(round(rgba.width * scale))), max(1, int(round(rgba.height * scale)))
            resized = rgba.resize((nw, nh), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (720, 1280), (0, 0, 0, 0))
            canvas.paste(resized, ((720 - nw) // 2, 1280 - nh), resized)
            dst.parent.mkdir(parents=True, exist_ok=True)
            canvas.save(dst, "WEBP", quality=92, method=6)
            return "RGBA preserved -> 720x1280 webp"
    info = process_sprite(src, dst, width=720, height=1280, quality=92)
    return f"alpha-keyed (opaque={info['opaque_pct']}%)"


def fit_cover_webp(src: Path, dst: Path, tw: int, th: int, quality: int = 90) -> str:
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        if im.mode in ("RGBA", "LA"):
            fitted = ImageOps.fit(im.convert("RGBA"), (tw, th), method=Image.Resampling.LANCZOS)
        else:
            fitted = ImageOps.fit(im.convert("RGB"), (tw, th), method=Image.Resampling.LANCZOS)
        fitted.save(dst, "WEBP", quality=quality, method=6)
    return f"fit {tw}x{th} -> webp"


def export_cutout(src: Path, dst: Path) -> str:
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        rgba = im.convert("RGBA")
        rgba.thumbnail((768, 768), Image.Resampling.LANCZOS)
        rgba.save(dst, "WEBP", quality=92, method=6)
    return f"cutout RGBA ({rgba.width}x{rgba.height})"


def find_uid_files(manifest: dict) -> dict[str, Path]:
    found: dict[str, Path] = {}
    for p in sorted(KIT_DIR.rglob("*")):
        if not p.is_file() or p.name.startswith("."):
            continue
        if any(part in SKIP_DIRS for part in p.parts):
            continue
        m = UID_RE.match(p.name)
        if not m:
            continue
        uid = m.group(1)
        if uid not in manifest:
            continue
        # Prefer newer modification time if user kept both old and new versions under same UID
        if uid not in found or p.stat().st_mtime_ns > found[uid].stat().st_mtime_ns:
            found[uid] = p
    return found


def main() -> int:
    ap = argparse.ArgumentParser(description="Синхронизация переделанных кадров в игру masha-vn-mvp")
    ap.add_argument("--dry-run", action="store_true", help="Показать что обновилось, не меняя файлы игры")
    ap.add_argument("--force", action="store_true", help="Принудительно переэкспортировать все файлы с привязкой к игре")
    ap.add_argument("--only", nargs="+", default=None, help="Синхронизировать только указанные UID (например CH1_14 CH2_10)")
    args = ap.parse_args()

    manifest = json.loads((KIT_DIR / ".remake_manifest.json").read_text(encoding="utf-8"))
    state_path = KIT_DIR / ".sync_state.json"
    state = json.loads(state_path.read_text(encoding="utf-8")) if state_path.exists() else {}

    uid_files = find_uid_files(manifest)
    missing_uids = [u for u in manifest if u not in uid_files]
    only_set = set(args.only) if args.only else None

    changed: list[tuple[str, Path, dict]] = []
    for uid, meta in manifest.items():
        if only_set and uid not in only_set:
            continue
        fp = uid_files.get(uid)
        if not fp:
            continue
        if not meta.get("game_rel"):
            continue
        st = fp.stat()
        prev = state.get(uid, {})
        rel_now = str(fp.relative_to(KIT_DIR))
        if (
            args.force
            or args.only
            or prev.get("mtime_ns") != st.st_mtime_ns
            or prev.get("size") != st.st_size
            or prev.get("rel_path") != rel_now
        ):
            changed.append((uid, fp, meta))

    print(f"Manifest UIDs: {len(manifest)} | Matched on disk: {len(uid_files)} | Missing: {len(missing_uids)}")
    if missing_uids:
        print("Missing UIDs:", ", ".join(missing_uids))
    print(f"Changed / queued for sync: {len(changed)}")

    for uid, fp, meta in changed:
        dst = ASSETS_DIR / meta["game_rel"]
        kind = meta["kind"]
        if args.dry_run:
            print(f"  [DRY-RUN] {uid} ({kind}): {fp.name} -> assets/{meta['game_rel']}")
            continue

        if kind == "video":
            if fp.suffix.lower() not in VID_EXTS:
                print(f"  [SKIP] {uid}: expected video ext, got {fp.suffix}")
                continue
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(fp, dst)
            msg = "copied mp4"
        else:
            if fp.suffix.lower() not in IMG_EXTS:
                print(f"  [SKIP] {uid}: expected image ext, got {fp.suffix}")
                continue
            if kind == "sprite":
                msg = export_rgba_sprite(fp, dst)
            elif kind == "cutout":
                msg = export_cutout(fp, dst)
            elif kind == "card":
                msg = fit_cover_webp(fp, dst, 888, 1184, quality=92)
            elif kind == "avatar":
                msg = fit_cover_webp(fp, dst, 1024 if "sheet" in uid.lower() or "sheet" in meta["slug"] else 512,
                                     1024 if "sheet" in meta["slug"] else 512, quality=92)
            elif kind == "item":
                msg = fit_cover_webp(fp, dst, 1024, 1024, quality=90)
            else:
                msg = fit_cover_webp(fp, dst, 720, 1280, quality=90)

        st = fp.stat()
        state[uid] = {"rel_path": str(fp.relative_to(KIT_DIR)), "mtime_ns": st.st_mtime_ns, "size": st.st_size}
        print(f"  [SYNCED] {uid}: {msg} -> assets/{meta['game_rel']}")

    if not args.dry_run and changed:
        state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
        print("Sync state updated.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
'''
    sync_path = OUT_DIR / "СИНХРОНИЗАТОР_В_ИГРУ.py"
    sync_path.write_text(sync_code, encoding="utf-8")
    sync_path.chmod(0o755)

    guide_md = f"""# КАК РАБОТАТЬ С ЭТОЙ ПАПКОЙ

Эта папка собрана как **единый режиссёрский пульт** для ручной перерисовки в `Seedream 5.5 2K` (без траты платных кредитов) и быстрого возврата готовых кадров в игру `masha-vn-mvp`.

## Главный быстрый старт
1. Двойным кликом открой в браузере **`00_ОТКРЫТЬ_ДОСКУ_ВСЕХ_КАДРОВ.html`**.
2. Вверху можно переключаться между двумя режимами:
   - **📦 Все ассеты по папкам** + фильтры `🔴 Косяки [FIX]`, `🟢 ОК [OK]` (все статичные кадры, фоны и спрайты уже обновлены в `kie.ai Seedream 5.5 1.5K` до `OK`; со статусом `FIX` остались только старые видео `VID_08`..`VID_17`)
   - **🎬 Сюжет покадрово как в игре (все {steps_count} шагов Гл. 1–3)** — видишь каждый экран именно в том порядке, как он играется (Фон + наложенный спрайт + видео), с кнопкой `[Скопировать промпт]` в 1 клик.
3. Промпты и заметки также лежат **в 4 местах сразу**:
   - В начале и конце **имени каждого файла** (`CH1_14__secret_call__[OK]__...png`)
   - В **Finder → `Cmd+I` (Комментарии)** + цветные теги Finder (`Красный` = FIX, `Оранжевый` = NB, `Зелёный` = OK)
   - Внутри PNG (`Prompt`, `References`, `Notes`)
   - В текстовых чеклистах `_ПРОМПТЫ_И_ЧЕКЛИСТ.md` внутри каждой папки.

## Порядок ручной полировки (`Seedream 5.5` + `2K` + `9:16`)
1. Канонические карточки персонажей лежат в **`01_КАРТОЧКИ_ПЕРСОНАЖЕЙ_2K/`** (`CARD_01`..`CARD_08`, включая оба образа Кати `CARD_03` и `CARD_08`).
2. При ручной замене кадра или фона подставляй указанные **References** (`CARD_0X` + нужный фон `BG_XX`), копируй промпт и генерируй.
3. **Спрайты (`SPR_...`)**: генерируй либо с прозрачным фоном PNG, либо на сплошном ярко-зелёном фоне `#00FF00` — синхронизатор сам вырежет прозрачность и прижмёт торс к низу экрана!
4. **Видео (`VID_08`..`VID_17`)**: перегенерируй отдельным этапом в Kling I2V, подставив указанный актуальный `StartImage` (`CH1_XX`).

## Как закинуть переделанный файл обратно в игру за 1 команду
1. Переименуй скачанный файл, чтобы он **начинался с того же `UID__`** (например `CH1_14__secret_call_new.png`, а старый можно удалить или переместить).
2. Открой Терминал и выполни:
```bash
cd /tmp && python3 "{OUT_DIR}/СИНХРОНИЗАТОР_В_ИГРУ.py" --dry-run
cd /tmp && python3 "{OUT_DIR}/СИНХРОНИЗАТОР_В_ИГРУ.py"
```
Скрипт автоматически:
- найдёт только изменённые файлы по префиксу `UID__`;
- вырежет зелёнку `#00FF00` для спрайтов через `clean_alpha_and_avatars.py`;
- обрежет/сожмёт их в точный формат игры (`720x1280` `.webp`) и положит ровно туда, куда ссылаются скрипты игры.
"""
    (OUT_DIR / "КАК_РАБОТАТЬ_С_ПАПКОЙ.md").write_text(guide_md, encoding="utf-8")


def write_visual_board_html(items: list[dict[str, Any]], timeline: list[dict]) -> None:
    """Generates self-contained offline visual director board `00_ОТКРЫТЬ_ДОСКУ_ВСЕХ_КАДРОВ.html`."""
    by_game_rel: dict[str, dict[str, Any]] = {}
    for it in items:
        if it["game_rel"]:
            by_game_rel[it["game_rel"]] = it

    items_json = [
        {
            "uid": it["uid"],
            "folder": it["folder_rel"],
            "out_rel": it["out_rel"],
            "slug": it["slug"],
            "status": it["status"],
            "kind": it["kind"],
            "refs": it["refs"],
            "note": it["note_ru"],
            "prompt": it["prompt"],
            "game_rel": it["game_rel"] or "",
        }
        for it in items
    ]

    # Build rich 134-step chronological view carrying last active BG like the real VN engine!
    timeline_rich = []
    curr_bg_rel = ""
    for i, row in enumerate(timeline, 1):
        bg_raw = (row.get("bg") or "").lstrip("./")
        spr_raw = (row.get("sprite") or "").lstrip("./")
        vid_raw = (row.get("video") or "").lstrip("./")
        if bg_raw.startswith("assets/"):
            curr_bg_rel = bg_raw[len("assets/"):]
        bg_item = by_game_rel.get(curr_bg_rel)
        spr_item = by_game_rel.get(spr_raw[len("assets/"):]) if spr_raw.startswith("assets/") else None
        if curr_bg_rel.startswith("story/"):
            spr_item = None
        vid_item = by_game_rel.get(vid_raw[len("assets/"):]) if vid_raw.startswith("assets/") else None
        timeline_rich.append(
            {
                "step": i,
                "chapter": row.get("chapter", ""),
                "file": row.get("file", ""),
                "block": row.get("block", ""),
                "location": row.get("location", ""),
                "comment": row.get("comment", ""),
                "text": row.get("text", ""),
                "bg_uid": bg_item["uid"] if bg_item else "",
                "bg_img": bg_item["out_rel"] if bg_item else "",
                "bg_status": bg_item["status"] if bg_item else "OK",
                "bg_prompt": bg_item["prompt"] if bg_item else "",
                "bg_note": bg_item["note_ru"] if bg_item else "",
                "spr_uid": spr_item["uid"] if spr_item else "",
                "spr_img": spr_item["out_rel"] if spr_item else "",
                "spr_status": spr_item["status"] if spr_item else "",
                "spr_prompt": spr_item["prompt"] if spr_item else "",
                "spr_note": spr_item["note_ru"] if spr_item else "",
                "vid_uid": vid_item["uid"] if vid_item else "",
                "vid_src": vid_item["out_rel"] if vid_item else "",
                "vid_status": vid_item["status"] if vid_item else "",
                "vid_prompt": vid_item["prompt"] if vid_item else "",
            }
        )

    counts = {
        "total": len(items),
        "fix": sum(1 for i in items if i["status"] == "FIX"),
        "nb": sum(1 for i in items if i["status"] == "NB"),
        "ok": sum(1 for i in items if i["status"] == "OK"),
        "steps": len(timeline_rich),
    }

    html_doc = f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>МАША — Режиссёрская доска всех кадров (Главы 1–3)</title>
<style>
  :root {{
    --bg: #0b0d14;
    --panel: #141824;
    --card: #1a2030;
    --border: #2a334a;
    --text: #eef1f7;
    --muted: #98a4be;
    --fix: #ef4444;
    --nb: #f59e0b;
    --ok: #22c55e;
    --accent: #6366f1;
  }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
    background: var(--bg); color: var(--text); line-height: 1.45;
  }}
  header {{
    position: sticky; top: 0; z-index: 40;
    background: rgba(11, 13, 20, 0.94); backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border); padding: 14px 20px;
  }}
  .top-row {{ display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; }}
  h1 {{ margin: 0; font-size: 18px; letter-spacing: 0.02em; }}
  .stats {{ font-size: 13px; color: var(--muted); display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }}
  .controls {{ display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; align-items: center; }}
  button {{
    border: 1px solid var(--border); background: var(--card); color: var(--text);
    padding: 7px 12px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600;
    transition: 0.15s ease;
  }}
  button:hover {{ border-color: var(--accent); transform: translateY(-1px); }}
  button.active {{ background: var(--accent); border-color: var(--accent); color: #fff; }}
  button.btn-fix.active {{ background: var(--fix); border-color: var(--fix); }}
  button.btn-nb.active {{ background: var(--nb); border-color: var(--nb); color: #111; }}
  button.btn-ok.active {{ background: var(--ok); border-color: var(--ok); color: #052e16; }}
  input[type="search"] {{
    background: var(--panel); color: var(--text); border: 1px solid var(--border);
    padding: 7px 12px; border-radius: 8px; font-size: 13px; min-width: 240px; flex: 1; max-width: 380px;
  }}
  main {{ padding: 20px; max-width: 1680px; margin: 0 auto; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 16px; }}
  .card {{
    background: var(--card); border: 1px solid var(--border); border-radius: 12px;
    overflow: hidden; display: flex; flex-direction: column;
  }}
  .card[data-status="FIX"] {{ border-color: rgba(239, 68, 68, 0.55); }}
  .card[data-status="NB"] {{ border-color: rgba(245, 158, 11, 0.5); }}
  .thumb-wrap {{
    position: relative; background: #0f121b; aspect-ratio: 9 / 12; display: flex;
    align-items: center; justify-content: center; overflow: hidden; cursor: zoom-in;
  }}
  .thumb-wrap.vn-stage {{
    background-image: linear-gradient(45deg, #161b26 25%, transparent 25%),
      linear-gradient(-45deg, #161b26 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #161b26 75%),
      linear-gradient(-45deg, transparent 75%, #161b26 75%);
    background-size: 20px 20px; background-position: 0 0, 0 10px, 10px -10px, -10px 0;
  }}
  .thumb-wrap img, .thumb-wrap video {{
    width: 100%; height: 100%; object-fit: contain; display: block;
  }}
  .vn-layer-bg {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover !important; z-index: 1; }}
  .vn-layer-spr {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain !important; z-index: 2; }}
  .badge-top {{
    position: absolute; top: 8px; left: 8px; z-index: 5; display: flex; gap: 6px; flex-wrap: wrap;
  }}
  .pill {{
    padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700;
    background: rgba(11, 13, 20, 0.88); border: 1px solid var(--border);
  }}
  .pill-FIX {{ background: var(--fix); color: #fff; border-color: transparent; }}
  .pill-NB {{ background: var(--nb); color: #111; border-color: transparent; }}
  .pill-OK {{ background: var(--ok); color: #052e16; border-color: transparent; }}
  .body {{ padding: 12px; display: flex; flex-direction: column; gap: 8px; flex: 1; }}
  .title-line {{ font-weight: 700; font-size: 14px; word-break: break-word; }}
  .sub-line {{ font-size: 12px; color: var(--muted); }}
  .refs-line {{ font-size: 12px; color: #c7d2fe; }}
  .note-box {{
    font-size: 12.5px; padding: 8px 10px; border-radius: 8px; background: rgba(0, 0, 0, 0.25);
    border-left: 3px solid var(--border);
  }}
  .card[data-status="FIX"] .note-box {{ border-left-color: var(--fix); color: #fecaca; }}
  .card[data-status="NB"] .note-box {{ border-left-color: var(--nb); color: #fde68a; }}
  .prompt-pre {{
    margin: 0; padding: 8px 10px; background: #0e111a; border: 1px solid var(--border);
    border-radius: 8px; font-size: 11.5px; color: #cbd5e1; white-space: pre-wrap;
    max-height: 105px; overflow-y: auto; font-family: ui-monospace, SFMono-Regular, monospace;
  }}
  .actions {{ display: flex; gap: 8px; flex-wrap: wrap; margin-top: auto; padding-top: 4px; }}
  .copy-btn {{ background: #26314d; border-color: #3b4b75; flex: 1; }}
  .copy-btn:hover {{ background: var(--accent); border-color: var(--accent); }}
  #toast {{
    position: fixed; bottom: 20px; right: 20px; z-index: 100; background: #10b981; color: #052e16;
    padding: 10px 16px; border-radius: 10px; font-weight: 700; display: none; box-shadow: 0 8px 25px rgba(0,0,0,.5);
  }}
  #modal {{
    position: fixed; inset: 0; background: rgba(5, 7, 12, 0.92); z-index: 90; display: none;
    align-items: center; justify-content: center; padding: 20px; cursor: zoom-out;
  }}
  #modal img {{ max-width: 95vw; max-height: 92vh; object-fit: contain; border-radius: 10px; }}
</style>
</head>
<body>
<header>
  <div class="top-row">
    <h1>🎬 МАША — Покадровая режиссёрская доска (Главы 1–3)</h1>
    <div class="stats">
      <span>Всего ассетов: <b>{counts['total']}</b></span>
      <span>🔴 Косяки FIX: <b>{counts['fix']}</b></span>
      <span>🟠 Нана-Банана NB: <b>{counts['nb']}</b></span>
      <span>🟢 Готово OK: <b>{counts['ok']}</b></span>
      <span>📜 Шагов сюжета: <b>{counts['steps']}</b></span>
    </div>
  </div>
  <div class="controls" id="modeBar">
    <button class="active" data-mode="assets">📦 Все ассеты по папкам ({counts['total']})</button>
    <button data-mode="timeline">🎬 Сюжет покадрово как в игре ({counts['steps']})</button>
    <input type="search" id="searchBox" placeholder="Поиск: UID (CH1_14), имя, текст, промпт..." />
  </div>
  <div class="controls" id="filterBar">
    <button class="active" data-status="ALL">Все</button>
    <button class="btn-fix" data-status="TODO">🔥 На переделку (FIX+NB)</button>
    <button class="btn-fix" data-status="FIX">🔴 Косяки [FIX]</button>
    <button class="btn-nb" data-status="NB">🟠 Нана-Банана [NB]</button>
    <button class="btn-ok" data-status="OK">🟢 ОК [OK]</button>
    <span style="width:1px;height:20px;background:var(--border);margin:0 4px;"></span>
    <button data-folder="ALL" class="active">Все папки</button>
    <button data-folder="01_КАРТОЧКИ">Карточки 2K</button>
    <button data-folder="02_ФОНЫ">Фоны БГ</button>
    <button data-folder="03_СПРАЙТЫ">Спрайты</button>
    <button data-folder="04_ПРЕДМЕТЫ">Обложка/Улики</button>
    <button data-folder="01_Глава_1">Глава 1</button>
    <button data-folder="02_Глава_2">Глава 2</button>
    <button data-folder="03_Глава_3">Глава 3</button>
    <button data-folder="06_ВИДЕО">Видео</button>
  </div>
</header>
<main>
  <div id="grid" class="grid"></div>
</main>
<div id="toast">Скопировано в буфер!</div>
<div id="modal" onclick="this.style.display='none'"><img id="modalImg" src="" alt="" /></div>

<script>
const ITEMS = {json.dumps(items_json, ensure_ascii=False)};
const TIMELINE = {json.dumps(timeline_rich, ensure_ascii=False)};

let mode = "assets";
let filterStatus = "ALL";
let filterFolder = "ALL";
let searchQuery = "";

const grid = document.getElementById("grid");
const filterBar = document.getElementById("filterBar");

function esc(s) {{
  return String(s || "").replace(/[&<>"]/g, c => ({{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}}[c]));
}}

function copyText(txt, label) {{
  navigator.clipboard.writeText(txt).then(() => {{
    const t = document.getElementById("toast");
    t.textContent = "Скопировано: " + label;
    t.style.display = "block";
    clearTimeout(window.__t);
    window.__t = setTimeout(() => t.style.display = "none", 1700);
  }});
}}

function zoom(src) {{
  document.getElementById("modalImg").src = src;
  document.getElementById("modal").style.display = "flex";
}}

function matchesStatus(st) {{
  if (filterStatus === "ALL") return true;
  if (filterStatus === "TODO") return st === "FIX" || st === "NB";
  return st === filterStatus;
}}

function render() {{
  const q = searchQuery.trim().toLowerCase();
  if (mode === "assets") {{
    const list = ITEMS.filter(it => {{
      if (!matchesStatus(it.status)) return false;
      if (filterFolder !== "ALL" && !it.folder.includes(filterFolder)) return false;
      if (!q) return true;
      return (it.uid + " " + it.slug + " " + it.folder + " " + it.note + " " + it.prompt + " " + it.game_rel).toLowerCase().includes(q);
    }});
    grid.innerHTML = list.map((it, idx) => {{
      const media = it.kind === "video"
        ? `<video controls preload="metadata" src="${{esc(it.out_rel)}}"></video>`
        : `<img loading="lazy" src="${{esc(it.out_rel)}}" alt="${{esc(it.uid)}}" onclick="zoom('${{esc(it.out_rel)}}')" />`;
      return `
      <article class="card" data-status="${{it.status}}">
        <div class="thumb-wrap ${{it.kind==='sprite'||it.kind==='cutout' ? 'vn-stage' : ''}}">
          <div class="badge-top">
            <span class="pill">${{esc(it.uid)}}</span>
            <span class="pill pill-${{it.status}}">${{it.status}}</span>
          </div>
          ${{media}}
        </div>
        <div class="body">
          <div class="title-line">${{esc(it.uid)}} — ${{esc(it.slug)}}</div>
          <div class="sub-line">📁 ${{esc(it.folder)}} ${{it.game_rel ? ' • 🎮 ' + esc(it.game_rel) : ''}}</div>
          <div class="refs-line">📎 Рефы: ${{esc((it.refs || []).join(", "))}}</div>
          <div class="note-box">${{esc(it.note)}}</div>
          <pre class="prompt-pre">${{esc(it.prompt)}}</pre>
          <div class="actions">
            <button class="copy-btn" onclick="copyText(ITEMS.find(x=>x.uid==='${{it.uid}}').prompt, '${{it.uid}}')">📋 Скопировать промпт</button>
          </div>
        </div>
      </article>`;
    }}).join("");
  }} else {{
    const list = TIMELINE.filter(st => {{
      const combinedBad = (st.bg_status !== "OK") ? st.bg_status : (st.spr_status && st.spr_status !== "OK" ? st.spr_status : (st.vid_status && st.vid_status !== "OK" ? st.vid_status : "OK"));
      if (!matchesStatus(combinedBad) && !matchesStatus(st.bg_status) && !(st.spr_status && matchesStatus(st.spr_status)) && !(st.vid_status && matchesStatus(st.vid_status))) return false;
      if (!q) return true;
      return (st.step + " " + st.chapter + " " + st.file + " " + st.block + " " + st.location + " " + st.comment + " " + st.text + " " + st.bg_uid + " " + st.spr_uid + " " + st.vid_uid).toLowerCase().includes(q);
    }});
    grid.innerHTML = list.map(st => {{
      const cardStatus = (st.bg_status === "FIX" || st.spr_status === "FIX" || st.vid_status === "FIX") ? "FIX" : ((st.bg_status === "NB" || st.spr_status === "NB") ? "NB" : "OK");
      return `
      <article class="card" data-status="${{cardStatus}}">
        <div class="thumb-wrap vn-stage" onclick="zoom('${{esc(st.bg_img || st.spr_img)}}')">
          <div class="badge-top">
            <span class="pill">Шаг ${{String(st.step).padStart(3,'0')}}</span>
            ${{st.bg_uid ? `<span class="pill pill-${{st.bg_status}}">BG/CG: ${{esc(st.bg_uid)}} [${{st.bg_status}}]</span>` : ''}}
            ${{st.spr_uid ? `<span class="pill pill-${{st.spr_status}}">SPR: ${{esc(st.spr_uid)}} [${{st.spr_status}}]</span>` : ''}}
            ${{st.vid_uid ? `<span class="pill pill-${{st.vid_status}}">VID: ${{esc(st.vid_uid)}} [${{st.vid_status}}]</span>` : ''}}
          </div>
          ${{st.bg_img ? `<img class="vn-layer-bg" loading="lazy" src="${{esc(st.bg_img)}}" />` : ''}}
          ${{st.spr_img ? `<img class="vn-layer-spr" loading="lazy" src="${{esc(st.spr_img)}}" />` : ''}}
        </div>
        <div class="body">
          <div class="title-line">${{esc(st.file)}} : ${{esc(st.block)}}</div>
          <div class="sub-line">${{esc(st.location)}}</div>
          ${{st.comment ? `<div class="note-box">🎬 ${{esc(st.comment)}}</div>` : ''}}
          <div class="sub-line" style="color:#dbe4f3;">«${{esc(st.text)}}»</div>
          ${{st.bg_note && st.bg_status !== 'OK' ? `<div class="note-box">Фон/CG (${{esc(st.bg_uid)}}): ${{esc(st.bg_note)}}</div>` : ''}}
          ${{st.spr_note && st.spr_status !== 'OK' ? `<div class="note-box">Спрайт (${{esc(st.spr_uid)}}): ${{esc(st.spr_note)}}</div>` : ''}}
          <div class="actions">
            ${{st.bg_prompt ? `<button class="copy-btn" onclick="copyText(TIMELINE[${{st.step-1}}].bg_prompt, '${{esc(st.bg_uid)}}')">📋 Промпт ${{esc(st.bg_uid)}}</button>` : ''}}
            ${{st.spr_prompt ? `<button class="copy-btn" onclick="copyText(TIMELINE[${{st.step-1}}].spr_prompt, '${{esc(st.spr_uid)}}')">📋 Промпт ${{esc(st.spr_uid)}}</button>` : ''}}
            ${{st.vid_prompt ? `<button class="copy-btn" onclick="copyText(TIMELINE[${{st.step-1}}].vid_prompt, '${{esc(st.vid_uid)}}')">📋 Промпт ${{esc(st.vid_uid)}}</button>` : ''}}
          </div>
        </div>
      </article>`;
    }}).join("");
  }}
}}

document.querySelectorAll("#modeBar button").forEach(btn => {{
  btn.onclick = () => {{
    document.querySelectorAll("#modeBar button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    mode = btn.dataset.mode;
    filterBar.querySelectorAll("[data-folder]").forEach(b => b.style.display = mode === "assets" ? "" : "none");
    render();
  }};
}});
document.querySelectorAll("#filterBar [data-status]").forEach(btn => {{
  btn.onclick = () => {{
    document.querySelectorAll("#filterBar [data-status]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filterStatus = btn.dataset.status;
    render();
  }};
}});
document.querySelectorAll("#filterBar [data-folder]").forEach(btn => {{
  btn.onclick = () => {{
    document.querySelectorAll("#filterBar [data-folder]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filterFolder = btn.dataset.folder;
    render();
  }};
}});
document.getElementById("searchBox").addEventListener("input", e => {{
  searchQuery = e.target.value;
  render();
}});

render();
</script>
</body>
</html>
"""
    (OUT_DIR / "00_ОТКРЫТЬ_ДОСКУ_ВСЕХ_КАДРОВ.html").write_text(html_doc, encoding="utf-8")


def main() -> int:
    print("1/6 Loading prompt caches & story timeline...", flush=True)
    space_prompts, _, timeline, extra_prompts = load_data_caches()

    print("2/6 Resolving highest-resolution sources for all assets...", flush=True)
    items = build_asset_registry(space_prompts, timeline, extra_prompts)
    print(f"    Registry built: {len(items)} master entries", flush=True)

    # Check UTF-8 byte lengths cleanly upfront
    max_b = max(len(it["filename"].encode("utf-8")) for it in items)
    print(f"    Max filename UTF-8 bytes: {max_b} (limit <= 205)", flush=True)
    if max_b > 205:
        raise ValueError(f"Filename byte length overflow: {max_b}")

    if OUT_DIR.exists():
        print("    Cleaning old build files inside target folder...", flush=True)
        shutil.rmtree(OUT_DIR)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    print("3/6 Exporting PNGs & MP4s with PngInfo + Finder comments/tags...", flush=True)
    for idx, it in enumerate(items, 1):
        dst = OUT_DIR / it["out_rel"]
        if it["kind"] == "video":
            export_video_with_meta(it, dst)
        else:
            export_image_with_meta(it, dst)
        if idx % 25 == 0 or idx == len(items):
            print(f"    Exported {idx}/{len(items)}", flush=True)

    print("4/6 Copying 22 card takes + 12 raw 2K green-screen sprite sources...", flush=True)
    tc, gc = copy_supporting_subfolders()
    print(f"    Copied {tc} card takes and {gc} green-screen 2K sources.", flush=True)

    print("5/6 Writing per-folder _ПРОМПТЫ_И_ЧЕКЛИСТ.md, manifest & СИНХРОНИЗАТОР_В_ИГРУ.py...", flush=True)
    write_folder_checklists(items)
    write_sync_script_and_guide(items, len(timeline))

    print("6/6 Writing 00_ОТКРЫТЬ_ДОСКУ_ВСЕХ_КАДРОВ.html...", flush=True)
    write_visual_board_html(items, timeline)

    print(f"DONE! Output folder ready at: {OUT_DIR}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
