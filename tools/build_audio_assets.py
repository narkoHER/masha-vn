#!/usr/bin/env python3
"""
Builds loudness-normalized, web-ready MP3 assets for «МАША» (masha-vn-mvp)
from curated Amnesia 2.0 Remaster source audio in Dropbox.

Usage:
  python3 tools/build_audio_assets.py [--force]
"""
import argparse
import concurrent.futures
import json
import os
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
DEST_ROOT = os.path.join(PROJECT_ROOT, "assets", "audio")

SRC_ROOT = "/Users/admin/Dropbox/!AMNESIA 2.0 REMASTER/Audio"
FFMPEG_BIN = "/opt/homebrew/bin/ffmpeg"
FFPROBE_BIN = "/opt/homebrew/bin/ffprobe"

MUSIC_JOBS = [
    ("title_main.mp3", "elena_9_shower.mp3"),
    ("rain_departure.mp3", "intro_1_as_you_were.mp3"),
    ("moscow_dusk.mp3", "intro_2_bensound_betterdays.mp3"),
    ("masha_cafe_warm.mp3", "alex_10_cafee.mp3"),
    ("porsche_night.mp3", "elena_7_start.mp3"),
    ("penthouse_mystery.mp3", "kate_14_diary.mp3"),
    ("masha_velvet_night.mp3", "elena_sb_2_fashion.mp3"),
    ("masha_cards_lounge.mp3", "kate_10_love.mp3"),
    ("morning_penthouse.mp3", "elena_freeroam_working_out_0.mp3"),
    ("lenka_shark.mp3", "elena_freeroam_tv_0.mp3"),
    ("lenka_seduction.mp3", "elena_7_dom.mp3"),
    ("drama_heartbreak.mp3", "eva_5.mp3"),
    ("katya_park_sun.mp3", "kate_10_park.mp3"),
    ("noir_conspiracy.mp3", "intro_6_nightmare.mp3"),
    ("insomnia_pulse.mp3", "elena_8_dom.mp3"),
    ("katya_dream.mp3", "kate_14_fantasy.mp3"),
]

# (target_name, source_name, max_duration_sec_or_None)
AMBIENCE_JOBS = [
    ("rain.mp3", "amb_rain.mp3", 90.0),
    ("car.mp3", "amb_car_interior.mp3", 60.0),
    ("memory.mp3", "amb_memory.mp3", None),
    ("shower.mp3", "amb_shower.mp3", None),
    ("water_sink.mp3", "amb_water_sink.mp3", None),
    ("park.mp3", "amb_birds.mp3", 65.0),
    ("city.mp3", "amb_map_city.mp3", 70.0),
]

# (target_name, source_name, start_sec, duration_sec, fade_out_sec)
FX_JOBS = [
    ("door.mp3", "fx_door_appart_close.mp3", None, None, 0.0),
    ("door_open.mp3", "fx_door_appart_open.mp3", None, None, 0.0),
    ("door_car.mp3", "fx_door_car.mp3", None, None, 0.0),
    ("door_locked.mp3", "fx_door_locked.mp3", None, None, 0.0),
    ("latch.mp3", "fx_latch.mp3", None, None, 0.0),
    ("elevator.mp3", "fx_elevator_open.mp3", None, 2.6, 0.25),
    ("clothes_drop.mp3", "fx_clothes_drop.wav", None, None, 0.0),
    ("small_door.mp3", "fx_small_door.mp3", None, None, 0.0),
    ("leaf_crunch.mp3", "fx_branch_crunch.mp3", None, 1.4, 0.2),
    ("brakes.mp3", "fx_car_stop_slow.mp3", 1.2, 2.8, 0.4),
    ("phone_ring.mp3", "fx_iphone.mp3", None, 2.35, 0.15),
    ("phone_dial.mp3", "fx_phone_dialing.mp3", None, 2.8, 0.25),
    ("phone_end.mp3", "fx_phone_end.mp3", None, None, 0.0),
    ("phone_buzz.mp3", "fx_phone_cell.mp3", None, 1.6, 0.2),
    ("notify.mp3", "fx_message_insta.mp3", None, 1.2, 0.15),
    ("glass_clink.mp3", "fx_glass3.mp3", None, None, 0.0),
    ("cup.mp3", "fx_cup.mp3", None, None, 0.0),
    ("cloth.mp3", "fx_clothes.mp3", None, 1.1, 0.15),
    ("undress.mp3", "fx_undressing.mp3", None, 1.8, 0.25),
    ("zip.mp3", "fx_zip.mp3", None, 2.3, 0.25),
    ("towel.mp3", "fx_towel1.mp3", None, None, 0.0),
    ("blanket.mp3", "fx_blanket.mp3", None, None, 0.0),
    ("heels.mp3", "fx_heels_slow_3.mp3", None, None, 0.0),
    ("heartbeat.mp3", "fx_heart2.mp3", None, 2.2, 0.4),
    ("kiss_cheek.mp3", "fx_kiss_cheek.mp3", None, None, 0.0),
    ("slap.mp3", "fx_slap.mp3", None, None, 0.0),
    ("hit_soft.mp3", "fx_hit_soft.mp3", None, None, 0.0),
    ("page.mp3", "fx_diary_pageturn.mp3", None, None, 0.0),
    ("memory_flash.mp3", "fx_bah.mp3", None, 2.8, 0.6),
    ("whoosh.mp3", "fx_woosh.mp3", None, None, 0.0),
]


def probe_duration(path):
    out = subprocess.check_output(
        [FFPROBE_BIN, "-v", "quiet", "-print_format", "json", "-show_format", path],
        stderr=subprocess.DEVNULL,
    )
    return float(json.loads(out).get("format", {}).get("duration", 0.0) or 0.0)


def run_ffmpeg(cmd):
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr[-800:]}")


def encode_music(job, force=False):
    dest_name, src_name = job
    src = os.path.join(SRC_ROOT, "music From 0.109", src_name)
    dst = os.path.join(DEST_ROOT, "music", dest_name)
    if not os.path.isfile(src):
        raise FileNotFoundError(src)
    if not force and os.path.isfile(dst) and os.path.getsize(dst) > 0:
        return ("music", dest_name, "cached", probe_duration(dst))

    cmd = [
        FFMPEG_BIN, "-y", "-hide_banner", "-loglevel", "error",
        "-i", src,
        "-vn",
        "-ar", "44100", "-ac", "2",
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a", "libmp3lame", "-b:a", "96k",
        "-map_metadata", "-1",
        dst,
    ]
    run_ffmpeg(cmd)
    return ("music", dest_name, "encoded", probe_duration(dst))


def encode_ambience(job, force=False):
    dest_name, src_name, max_dur = job
    src = os.path.join(SRC_ROOT, "ambience From 0.109", src_name)
    dst = os.path.join(DEST_ROOT, "ambience", dest_name)
    if not os.path.isfile(src):
        raise FileNotFoundError(src)
    if not force and os.path.isfile(dst) and os.path.getsize(dst) > 0:
        return ("ambience", dest_name, "cached", probe_duration(dst))

    src_dur = probe_duration(src)
    target_dur = min(src_dur, max_dur) if max_dur else src_dur
    fade_out_start = max(0.0, target_dur - 0.15)
    af = f"afade=t=in:st=0:d=0.15,afade=t=out:st={fade_out_start:.3f}:d=0.15,loudnorm=I=-20:TP=-2.0:LRA=11"

    cmd = [FFMPEG_BIN, "-y", "-hide_banner", "-loglevel", "error", "-i", src]
    if max_dur is not None:
        cmd.extend(["-t", f"{max_dur:.3f}"])
    cmd.extend([
        "-vn",
        "-ar", "44100", "-ac", "2",
        "-af", af,
        "-c:a", "libmp3lame", "-b:a", "96k",
        "-map_metadata", "-1",
        dst,
    ])
    run_ffmpeg(cmd)
    return ("ambience", dest_name, "encoded", probe_duration(dst))


def encode_fx(job, force=False):
    dest_name, src_name, start_sec, dur_sec, fade_out_sec = job
    src = os.path.join(SRC_ROOT, "fx From 0.109", src_name)
    dst = os.path.join(DEST_ROOT, "fx", dest_name)
    if not os.path.isfile(src):
        raise FileNotFoundError(src)
    if not force and os.path.isfile(dst) and os.path.getsize(dst) > 0:
        return ("fx", dest_name, "cached", probe_duration(dst))

    src_dur = probe_duration(src)
    effective_dur = dur_sec if dur_sec is not None else max(0.0, src_dur - (start_sec or 0.0))

    filters = []
    if fade_out_sec > 0.0 and effective_dur > fade_out_sec:
        fade_start = max(0.0, effective_dur - fade_out_sec)
        filters.append(f"afade=t=out:st={fade_start:.3f}:d={fade_out_sec:.3f}")
    filters.append("loudnorm=I=-15:TP=-1.5:LRA=11")

    cmd = [FFMPEG_BIN, "-y", "-hide_banner", "-loglevel", "error"]
    if start_sec is not None:
        cmd.extend(["-ss", f"{start_sec:.3f}"])
    cmd.extend(["-i", src])
    if dur_sec is not None:
        cmd.extend(["-t", f"{dur_sec:.3f}"])
    cmd.extend([
        "-vn",
        "-ar", "44100",
        "-af", ",".join(filters),
        "-c:a", "libmp3lame", "-b:a", "96k",
        "-map_metadata", "-1",
        dst,
    ])
    run_ffmpeg(cmd)
    return ("fx", dest_name, "encoded", probe_duration(dst))


def main():
    parser = argparse.ArgumentParser(description="Build normalized MP3 audio assets for masha-vn-mvp")
    parser.add_argument("--force", action="store_true", help="Re-encode existing files")
    args = parser.parse_args()

    for sub in ("music", "ambience", "fx"):
        os.makedirs(os.path.join(DEST_ROOT, sub), exist_ok=True)

    tasks = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        for job in MUSIC_JOBS:
            tasks.append(pool.submit(encode_music, job, args.force))
        for job in AMBIENCE_JOBS:
            tasks.append(pool.submit(encode_ambience, job, args.force))
        for job in FX_JOBS:
            tasks.append(pool.submit(encode_fx, job, args.force))

        results = []
        for fut in concurrent.futures.as_completed(tasks):
            results.append(fut.result())

    results.sort(key=lambda r: (r[0], r[1]))
    total_bytes = 0
    for cat, name, status, dur in results:
        p = os.path.join(DEST_ROOT, cat, name)
        sz = os.path.getsize(p)
        total_bytes += sz
        print(f"[{cat:8s}] {name:24s} {status:7s} {dur:6.2f}s  {sz / 1024:7.1f} KB")

    print(f"\nTotal files: {len(results)} (expected 53), total size: {total_bytes / (1024 * 1024):.2f} MB")
    if len(results) != 53:
        sys.exit(1)


if __name__ == "__main__":
    main()
