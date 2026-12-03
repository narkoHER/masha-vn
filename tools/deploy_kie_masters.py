#!/usr/bin/env python3
"""
Exports all approved Seedream 5.5 master PNGs from
`production/06_kie_seedream55_master/` into `masha-vn-mvp/assets/` WebPs.
Never touches `assets/videos/`.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

MVP_DIR = Path(
    "/Users/admin/Library/CloudStorage/GoogleDrive-iluharusskih@gmail.com/"
    "Мой диск/WMG/БОРАТ/БОРАТ ВИДЕО/Маша канал/masha-vn-mvp"
)
MASTER_DIR = MVP_DIR / "production/06_kie_seedream55_master"
ASSETS_DIR = MVP_DIR / "assets"
TOOLS_DIR = MVP_DIR / "tools"
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from clean_alpha_and_avatars import make_centered_avatar, stitch_2x2_sheet  # noqa: E402


BG_CG_MAP = {
    # Stage 1
    "stage1/ui_title_cover.png": "ui/title_cover.webp",
    "stage1/bg_orphanage_gates_rain.png": "locations/orphanage/gates_rain.webp",
    "stage1/bg_moscow_autumn_embankment.png": "locations/moscow_autumn/embankment_street.webp",
    "stage1/bg_moscow_metro_exit.png": "locations/moscow_autumn/metro_exit.webp",
    "stage1/bg_gorky_park_gates.png": "locations/gorky_park/park_gates.webp",
    "stage1/bg_gorky_park_maple_alley.png": "locations/gorky_park/maple_alley.webp",
    "stage1/bg_gorky_park_pond_bench.png": "locations/gorky_park/pond_bench.webp",
    "stage1/bg_penthouse_foyer_morning.png": "locations/penthouse/foyer_morning.webp",
    "stage1/bg_arbat_alley_twilight.png": "locations/arbat/alley_twilight.webp",
    "stage1/bg_cafe_window_rain.png": "locations/malaya_bronnaya/cafe_window_rain.webp",
    # Stage 9 (Malaya Bronnaya Cafe Consistency & Remove St. Basil Cathedral)
    "stage9/bg_cafe_booth_clean.png": "locations/malaya_bronnaya/cafe_booth.webp",
    # Stage 7 (Canonical Watch Continuity + Lyubertsy Bus Stop Sequence)
    "stage7/bg_bus_stop_lyubertsy_empty.png": "locations/orphanage/bus_stop_empty.webp",
    "stage7/bg_bus_stop_pov_katya.png": "locations/orphanage/bus_stop_pov_katya.webp",
    "stage7/bg_bus_stop_arrival.png": "locations/orphanage/bus_stop_arrival.webp",
    "stage7/bg_bus_doors_open.png": "locations/orphanage/trolley_doors_open.webp",
    # Stage 3 (Ch1 Fixes + Intro_5 + Intro_6)
    "stage3/intro1_doc_watch.png": "story/intro_1/doc_watch.webp",
    "stage3/intro1_katya_farewell.png": "story/intro_1/katya_farewell.webp",
    "stage3/intro1_katya_hug_alpha.png": "story/intro_1/katya_hug_alpha.webp",
    "stage3/intro1_bus_stop_alone.png": "story/intro_1/bus_stop_alone.webp",
    "stage3/intro1_mc_emotional_closeup.png": "story/intro_1/mc_emotional_closeup.webp",
    "stage3/intro3_father_watch_table.png": "story/intro_3/father_watch_table.webp",
    "stage3/intro3_secret_call.png": "story/intro_3/secret_call.webp",
    "stage3/intro4_porsche_ext.png": "story/intro_4/porsche_ext.webp",
    "stage3/intro4_porsche_two_shot_lhd.png": "story/intro_4/porsche_two_shot_lhd.webp",
    "stage3/intro4_porsche_ots_masha_lhd.png": "story/intro_4/porsche_ots_masha_lhd.webp",
    "stage3/intro4_porsche_ots_mc_lhd.png": "story/intro_4/porsche_ots_mc_lhd.webp",
    "stage3/intro4_penthouse_arrival.png": "story/intro_4/penthouse_arrival.webp",
    "stage3/intro5_03_sofa_lashes_pov.png": "story/intro_5/03_sofa_lashes_pov.webp",
    "stage3/intro5_04_window_silhouette.png": "story/intro_5/04_window_silhouette.webp",
    "stage3/intro5_05_macro_spine_zipper.png": "story/intro_5/05_macro_spine_zipper.webp",
    "stage3/intro5_05b_dress_slips_shoulders.png": "story/intro_5/05b_dress_slips_shoulders.webp",
    "stage3/intro5_06_low_silk_stockings.png": "story/intro_5/06_low_silk_stockings.webp",
    "stage3/intro5_07_glass_reflection.png": "story/intro_5/07_glass_reflection.webp",
    "stage3/intro5_awake_sofa.png": "story/intro_5/awake_sofa.webp",
    "stage3/intro5_08_cards_table_pov.png": "story/intro_5/08_cards_table_pov.webp",
    # Stage 8 (Expanded 14-Frame Intro_5 Night Undressing Sequence)
    "stage8/intro5_05c_dress_slides_hips.png": "story/intro_5/05c_dress_slides_hips.webp",
    "stage8/intro5_06b_step_out_dress.png": "story/intro_5/06b_step_out_dress.webp",
    "stage8/intro5_07b_bra_clasp_macro.png": "story/intro_5/07b_bra_clasp_macro.webp",
    "stage8/intro5_07c_bra_straps_slide.png": "story/intro_5/07c_bra_straps_slide.webp",
    "stage8/intro5_07d_bra_off_back_view.png": "story/intro_5/07d_bra_off_back_view.webp",
    "stage8/intro5_07e_bra_drop_side_silh.png": "story/intro_5/07e_bra_drop_side_silh.webp",
    "stage8/intro5_07f_stocking_peel_chair.png": "story/intro_5/07f_stocking_peel_chair.webp",
    "stage8/intro5_07g_stocking_off_bare_legs.png": "story/intro_5/07g_stocking_off_bare_legs.webp",
    "stage8/intro5_07h_tuck_blanket_robe.png": "story/intro_5/07h_tuck_blanket_robe.webp",
    "stage3/intro6_01_shower_door_ajar.png": "story/intro_6/01_shower_door_ajar.webp",
    "stage3/intro6_02_shower_low_angle.png": "story/intro_6/02_shower_low_angle.webp",
    "stage3/intro6_02b_shower_profile_water.png": "story/intro_6/02b_shower_profile_water.webp",
    "stage3/intro6_03_shower_high_angle.png": "story/intro_6/03_shower_high_angle.webp",
    "stage3/intro6_04_shower_steamy_mirror.png": "story/intro_6/04_shower_steamy_mirror.webp",
    "stage3/intro6_lenka_intercom.png": "story/intro_6/lenka_intercom.webp",
    # Stage 4 (Ch2 Penthouse)
    "stage4/ch2_01_lenka_entrance.png": "story/ch2/01_lenka_entrance.webp",
    "stage4/ch2_02_kitchen_trio_coffee.png": "story/ch2/02_kitchen_trio_coffee.webp",
    "stage4/ch2_03_masha_urgent_departure.png": "story/ch2/03_masha_urgent_departure.webp",
    "stage4/ch2_04_lenka_sofa_mystery.png": "story/ch2/04_lenka_sofa_mystery.webp",
    "stage4/ch2_05_mc_workout_wide.png": "story/ch2/05_mc_workout_wide.webp",
    "stage4/ch2_06_lenka_doorway_watching.png": "story/ch2/06_lenka_doorway_watching.webp",
    "stage4/ch2_07_lenka_approaches_low_angle.png": "story/ch2/07_lenka_approaches_low_angle.webp",
    "stage4/ch2_07b_lenka_towel_wipe.png": "story/ch2/07b_lenka_towel_wipe.webp",
    "stage4/ch2_08_sofa_tension_closeup.png": "story/ch2/08_sofa_tension_closeup.webp",
    "stage4/ch2_08b_lenka_knee_between.png": "story/ch2/08b_lenka_knee_between.webp",
    "stage4/ch2_09_lenka_leaning_over_pov.png": "story/ch2/09_lenka_leaning_over_pov.webp",
    "stage4/ch2_10_lenka_straddle_side.png": "story/ch2/10_lenka_straddle_side.webp",
    "stage4/ch2_10b_lenka_straddle_waist.png": "story/ch2/10b_lenka_straddle_waist.webp",
    # Stage 10 (Expanded Ch2 Lenka Seduction Sequence)
    "stage10/ch2_08c_lenka_accidental_touch.png": "story/ch2/08c_lenka_accidental_touch.webp",
    "stage10/ch2_08d_lenka_boobs_tease.png": "story/ch2/08d_lenka_boobs_tease.webp",
    "stage10/ch2_08e_mc_hands_on_top.png": "story/ch2/08e_mc_hands_on_top.webp",
    "stage10/ch2_08f_lift_top_underbust.png": "story/ch2/08f_lift_top_underbust.webp",
    "stage10/ch2_08g_lenka_slaps_hands.png": "story/ch2/08g_lenka_slaps_hands.webp",
    "stage10/ch2_08h_lenka_groin_bulge_nail.png": "story/ch2/08h_lenka_groin_bulge_nail.webp",
    "stage10/ch2_08i_lenka_groin_smirk_pov.png": "story/ch2/08i_lenka_groin_smirk_pov.webp",
    "stage10/ch2_10c_lenka_throat_hold.png": "story/ch2/10c_lenka_throat_hold.webp",
    "stage10/ch2_10d_lenka_lap_grab_straddle.png": "story/ch2/10d_lenka_lap_grab_straddle.webp",
    "stage10/ch2_10e_ride_rise_rear_angle.png": "story/ch2/10e_ride_rise_rear_angle.webp",
    "stage10/ch2_10f_ride_drop_rear_grind.png": "story/ch2/10f_ride_drop_rear_grind.webp",
    "stage10/ch2_10g_ride_close_chest_breath.png": "story/ch2/10g_ride_close_chest_breath.webp",
    "stage4/ch2_11_masha_catches_them_wide.png": "story/ch2/11_masha_catches_them_wide.webp",
    "stage4/ch2_12_masha_shock_closeup.png": "story/ch2/12_masha_shock_closeup.webp",
    "stage4/ch2_13_lenka_fake_accusation.png": "story/ch2/13_lenka_fake_accusation.webp",
    "stage4/ch2_14_masha_bitter_fallout.png": "story/ch2/14_masha_bitter_fallout.webp",
    "stage4/ch2_15_mc_packs_leaves.png": "story/ch2/15_mc_packs_leaves.webp",
    # Stage 5 (Ch3 Arbat)
    "stage5/ch3_01_mc_sad_moscow_walk.png": "story/ch3/01_mc_sad_moscow_walk.webp",
    "stage5/ch3_02_katya_glowup_reveal.png": "story/ch3/02_katya_glowup_reveal.webp",
    "stage5/ch3_03_park_coffee_walk.png": "story/ch3/03_park_coffee_walk.webp",
    "stage5/ch3_04_katya_lipgloss_closeup.png": "story/ch3/04_katya_lipgloss_closeup.webp",
    "stage5/ch3_04b_katya_lip_touch_macro.png": "story/ch3/04b_katya_lip_touch_macro.webp",
    "stage5/ch3_05_katya_archive_folder.png": "story/ch3/05_katya_archive_folder.webp",
    "stage5/ch3_06_macro_father_dossier.png": "story/ch3/06_macro_father_dossier.webp",
    "stage5/ch3_07_katya_farewell_kiss_cheek.png": "story/ch3/07_katya_farewell_kiss_cheek.webp",
    "stage5/ch3_08_arbat_watchmaker_cliffhanger.png": "story/ch3/08_arbat_watchmaker_cliffhanger.webp",
    "stage5/ch3_09_arbat_sedan_ambush_finale.png": "story/ch3/09_arbat_sedan_ambush_finale.webp",
}

SPRITE_MAP = {
    "stage2/katya_crossed_arms.png": "sprites/katya/crossed_arms.webp",
    "stage2/katya_tear.png": "sprites/katya/tear.webp",
    "stage2/katya_smile.png": "sprites/katya/smile.webp",
    "stage2/katya_blush.png": "sprites/katya/blush.webp",
    "stage2/katya_worried.png": "sprites/katya/worried.webp",
    "stage2/katya_glow_smile.png": "sprites/katya/glow_smile.webp",
    "stage2/katya_glow_blush.png": "sprites/katya/glow_blush.webp",
    "stage2/katya_glow_serious.png": "sprites/katya/glow_serious.webp",
    "stage2/katya_glow_laugh.png": "sprites/katya/glow_laugh.webp",
    "stage2/katya_glow_shy.png": "sprites/katya/glow_shy.webp",
    "stage2/lenka_smirk.png": "sprites/lenka/smirk.webp",
    "stage2/lenka_intrigued.png": "sprites/lenka/intrigued.webp",
    "stage2/lenka_tease.png": "sprites/lenka/tease.webp",
    "stage2/lenka_whisper.png": "sprites/lenka/whisper.webp",
    "stage2/lenka_accusatory.png": "sprites/lenka/accusatory.webp",
    "stage2/lenka_cold_smirk.png": "sprites/lenka/cold_smirk.webp",
    "stage2/masha_coat_shock.png": "sprites/masha/coat_shock.webp",
    "stage2/masha_night_sapphire_blush.png": "sprites/masha/night_sapphire_blush.webp",
    "stage2/masha_towel_blush.png": "sprites/masha/towel_blush.webp",
    "stage2/masha_jacket_strict.png": "sprites/masha/jacket_strict.webp",
    "stage2/masha_jacket_warm.png": "sprites/masha/jacket_warm.webp",
    "stage2/masha_jacket_shock.png": "sprites/masha/jacket_shock.webp",
}


AVATAR_MAP = {
    "stage6/avatar_masha_circle.png": "characters/masha/masha_avatar.webp",
    "stage6/avatar_katya_circle.png": "characters/katya/katya_avatar.webp",
    "stage6/avatar_katya_glow_circle.png": "characters/katya/katya_glow_avatar.webp",
    "stage6/avatar_lenka_circle.png": "characters/lenka/lenka_avatar.webp",
}


def export_sprite_rgba(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        rgba = im.convert("RGBA")
        alpha = np.asarray(rgba)[:, :, 3]
        ys, _ = np.where(alpha > 20)
        if len(ys) > 0 and ys.max() < rgba.height - 6:
            # Anchor torso bottom flush to bottom edge while preserving proportional aspect
            cropped = rgba.crop((0, 0, rgba.width, int(ys.max()) + 1))
            scale = min(720 / cropped.width, 1280 / cropped.height)
            nw, nh = max(1, int(round(cropped.width * scale))), max(1, int(round(cropped.height * scale)))
            resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (720, 1280), (0, 0, 0, 0))
            canvas.paste(resized, ((720 - nw) // 2, 1280 - nh), resized)
            canvas.save(dst, "WEBP", quality=92, method=6)
        else:
            resized = ImageOps.fit(rgba, (720, 1280), method=Image.Resampling.LANCZOS)
            resized.save(dst, "WEBP", quality=92, method=6)


def needs_update(src: Path, dst: Path, changed_only: bool) -> bool:
    if not changed_only or not dst.exists():
        return True
    return src.stat().st_mtime > dst.stat().st_mtime + 0.5


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--changed", action="store_true", help="Only re-export files newer than destination WebP")
    args = ap.parse_args()

    missing = []
    for rel_src in list(BG_CG_MAP) + list(SPRITE_MAP) + list(AVATAR_MAP):
        if not (MASTER_DIR / rel_src).exists():
            missing.append(rel_src)
    hud_quads = [MASTER_DIR / f"stage1/artyom_hud_{m}.png" for m in ("calm", "shy", "tense", "warm")]
    for p in hud_quads:
        if not p.exists():
            missing.append(str(p.relative_to(MASTER_DIR)))

    if missing:
        print("MISSING MASTERS:", missing)
        return 1

    if args.dry_run:
        print(f"[DRY-RUN] Ready: {len(BG_CG_MAP)} BGs/CGs, {len(SPRITE_MAP)} sprites, {len(AVATAR_MAP)} circular avatars + artyom_sheet")
        return 0

    exported_bg = 0
    for idx, (rel_src, rel_dst) in enumerate(BG_CG_MAP.items(), 1):
        src, dst = MASTER_DIR / rel_src, ASSETS_DIR / rel_dst
        if not needs_update(src, dst, args.changed):
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(src) as im:
            fitted = ImageOps.fit(im.convert("RGB"), (720, 1280), method=Image.Resampling.LANCZOS)
            fitted.save(dst, "WEBP", quality=90, method=6)
        exported_bg += 1
        if exported_bg % 20 == 0:
            print(f"  Exported changed BG/CG: {exported_bg}")
    print(f"  Exported BG/CG {exported_bg}/{len(BG_CG_MAP)} (changed_only={args.changed})")

    exported_spr = 0
    for rel_src, rel_dst in SPRITE_MAP.items():
        src, dst = MASTER_DIR / rel_src, ASSETS_DIR / rel_dst
        if not needs_update(src, dst, args.changed):
            continue
        export_sprite_rgba(src, dst)
        exported_spr += 1
    print(f"  Exported Sprites {exported_spr}/{len(SPRITE_MAP)}")

    exported_ava = 0
    for rel_src, rel_dst in AVATAR_MAP.items():
        src, dst = MASTER_DIR / rel_src, ASSETS_DIR / rel_dst
        if not needs_update(src, dst, args.changed):
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(src) as im:
            fitted = ImageOps.fit(im.convert("RGB"), (512, 512), method=Image.Resampling.LANCZOS)
            fitted.save(dst, "WEBP", quality=92, method=6)
        exported_ava += 1
    artyom_dst = ASSETS_DIR / "characters/mc/artyom_sheet.webp"
    if not args.changed or any(needs_update(p, artyom_dst, True) for p in hud_quads):
        stitch_2x2_sheet(
            hud_quads,
            artyom_dst,
            tile_size=512,
        )
    print(f"  Exported {exported_ava}/{len(AVATAR_MAP)} avatars + artyom_sheet check done")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
