#!/usr/bin/env python3
"""
Clean studio background alpha-matting, head-height alignment, and face-centered avatars
for all VN sprites and character portraits.

Handles both:
  1. Chroma-green (#00FF00) studio backdrops (with green spill decontamination).
  2. Dark slate-navy (#14161f / #181b24) studio backdrops (border + enclosed gap
     component detection while protecting dark hairlines, pupils, chokers, and dark outfits).
"""

import argparse
from pathlib import Path
import cv2
import numpy as np
from PIL import Image


def resize_crop_to_aspect(im: Image.Image, width: int, height: int) -> Image.Image:
    target_ratio = width / height
    cur_ratio = im.width / im.height
    if abs(cur_ratio - target_ratio) > 0.015:
        if cur_ratio > target_ratio:
            new_w = int(im.height * target_ratio)
            left = (im.width - new_w) // 2
            im = im.crop((left, 0, left + new_w, im.height))
        else:
            new_h = int(im.width / target_ratio)
            top = (im.height - new_h) // 2
            im = im.crop((0, top, im.width, top + new_h))
    return im.resize((width, height), Image.Resampling.LANCZOS)


def is_green_screen(rgb: np.ndarray) -> bool:
    h, w, _ = rgb.shape
    corners = np.vstack([
        rgb[0:12, 0:12].reshape(-1, 3),
        rgb[0:12, w - 12:w].reshape(-1, 3),
    ])
    med = np.median(corners, axis=0)
    return bool(med[1] > max(med[0], med[2]) + 45 and med[1] > 120)


def key_green_screen(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    r = rgb[:, :, 0].astype(np.float32)
    g = rgb[:, :, 1].astype(np.float32)
    b = rgb[:, :, 2].astype(np.float32)

    # Green dominance score
    rb_max = np.maximum(r, b)
    green_excess = g - rb_max

    # Core background vs soft edge alpha
    alpha = np.where(green_excess > 42.0, 0.0, 255.0)
    transition = (green_excess > 12.0) & (green_excess <= 42.0)
    alpha[transition] = np.clip((42.0 - green_excess[transition]) / 30.0 * 255.0, 0.0, 255.0)

    # Remove tiny isolated specks inside silhouette only if truly chroma green
    mask_u8 = (alpha < 128).astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask_u8, connectivity=8)
    cleaned_bg = np.zeros_like(mask_u8)
    h, w = mask_u8.shape
    for lbl in range(1, num_labels):
        x, y, bw, bh, area = stats[lbl]
        touches_border = (x == 0 or y == 0 or x + bw >= w or y + bh >= h)
        if touches_border or area >= 25:
            cleaned_bg[labels == lbl] = 1

    final_alpha = np.where(cleaned_bg == 1, 0, alpha).astype(np.uint8)
    # Mild anti-aliased edge feather
    final_alpha = cv2.GaussianBlur(final_alpha, (3, 3), 0.7)

    # Spill decontamination along boundary pixels
    out_rgb = rgb.copy().astype(np.float32)
    spill_mask = (final_alpha > 0) & (green_excess > 6.0)
    out_rgb[spill_mask, 1] = np.minimum(
        out_rgb[spill_mask, 1],
        0.5 * (out_rgb[spill_mask, 0] + out_rgb[spill_mask, 2]) + 4.0,
    )
    return out_rgb.astype(np.uint8), final_alpha


def key_dark_slate(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    h, w, _ = rgb.shape
    # Sample studio slate color from top-left and top-right 16x16 regions
    tl = rgb[4:20, 4:20].reshape(-1, 3)
    tr = rgb[4:20, w - 20:w - 4].reshape(-1, 3)
    bg_rgb = np.median(np.vstack([tl, tr]), axis=0).astype(np.float32)

    diff = np.linalg.norm(rgb.astype(np.float32) - bg_rgb[None, None, :], axis=2)
    # Also avoid matching strongly chromatic blue sapphire fabric (B - R >> slate B - R)
    bg_b_minus_r = float(bg_rgb[2] - bg_rgb[0])
    b_minus_r = rgb[:, :, 2].astype(np.float32) - rgb[:, :, 0].astype(np.float32)
    chromatic_blue = (b_minus_r - bg_b_minus_r) > 16.0

    # Primary candidate background pixels
    cand = (diff < 26.0) & (~chromatic_blue)
    # Slightly looser threshold for subtle studio vignette near outer borders
    border_zone = np.zeros((h, w), dtype=bool)
    border_zone[:int(0.15 * h), :] = True
    border_zone[:, :int(0.08 * w)] = True
    border_zone[:, int(0.92 * w):] = True
    cand = cand | ((diff < 36.0) & border_zone & (~chromatic_blue))

    cand_u8 = cand.astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(cand_u8, connectivity=4)

    bg_mask = np.zeros((h, w), dtype=np.uint8)
    for lbl in range(1, num_labels):
        x, y, bw, bh, area = stats[lbl]
        touches_top = (y == 0)
        touches_sides = (x == 0 or x + bw >= w)
        # Bottom arm-to-waist pockets are narrow (< 22% width) and away from center axis;
        # wide dark outfits spanning the center bottom stay 100% protected!
        touches_bottom_pocket = (y + bh >= h) and (bw < int(0.22 * w)) and (
            x + bw < int(0.45 * w) or x > int(0.55 * w)
        )

        if touches_top or touches_sides or touches_bottom_pocket:
            comp_pixels = rgb[labels == lbl].astype(np.float32)
            mean_dist = float(np.linalg.norm(comp_pixels.mean(axis=0) - bg_rgb))
            if mean_dist < 22.0:
                bg_mask[labels == lbl] = 1
        elif area >= 40 and y + bh < int(0.62 * h):
            # Only small enclosed hair-curl/neck pockets in upper studio half (never dark dresses below!)
            comp_pixels = rgb[labels == lbl].astype(np.float32)
            mean_rgb = comp_pixels.mean(axis=0)
            mean_dist = float(np.linalg.norm(mean_rgb - bg_rgb))
            lum = float(mean_rgb.mean())
            in_choker_box = (int(0.32 * w) < x and x + bw < int(0.68 * w) and int(0.22 * h) < y and y + bh < int(0.50 * h))
            if mean_dist < 14.0 and lum >= 14.0 and not in_choker_box:
                bg_mask[labels == lbl] = 1

    # Grow bg by 1px into soft anti-aliased fringe where color is very dark-neutral near bg
    dilated = cv2.dilate(bg_mask, np.ones((3, 3), np.uint8), iterations=1)
    fringe = (dilated == 1) & (bg_mask == 0) & (diff < 34.0) & (~chromatic_blue)
    bg_mask[fringe] = 1

    fg_alpha = (1 - bg_mask) * 255
    # Clean 1px feather only at outer boundary (keep interior 100% opaque)
    fg_alpha = cv2.GaussianBlur(fg_alpha.astype(np.uint8), (3, 3), 0.75)
    # Keep bottom center edge cleanly opaque so torso doesn't fade
    fg_alpha[-3:, int(0.25 * w):int(0.75 * w)] = np.where(
        bg_mask[-3:, int(0.25 * w):int(0.75 * w)] == 0, 255, 0
    )
    return rgb, fg_alpha


def align_sprite_top(rgba: np.ndarray, target_top_y: int = 20) -> np.ndarray:
    """Shift figure vertically so the top of the head sits consistently at target_top_y."""
    h, w, _ = rgba.shape
    alpha = rgba[:, :, 3]
    ys, _ = np.where(alpha > 64)
    if len(ys) == 0:
        return rgba
    cur_top = int(ys.min())
    cur_bot = int(ys.max())
    shift_y = target_top_y - cur_top
    # Only shift upward (or tiny downward shift <= 15px) if bottom stays anchored
    if shift_y == 0:
        return rgba
    if shift_y < 0 and cur_bot < h - 4:
        # Don't lift torso off bottom edge if torso wasn't touching bottom
        return rgba
    if abs(shift_y) <= 6:
        return rgba

    out = np.zeros_like(rgba)
    if shift_y > 0:
        # Move down cleanly (rare; only if head cropped near 0)
        copy_h = h - shift_y
        out[shift_y:, :] = rgba[:copy_h, :]
    else:
        # Move up? If figure already touches bottom, moving up leaves blank strip at bottom;
        # Instead scale slightly up or only normalize down if > target_top_y + 30
        return rgba
    return out


def normalize_sprite_framing(rgba: np.ndarray, target_top_y: int = 18) -> np.ndarray:
    """If a sprite's head sits much lower than target_top_y (e.g. y=240 vs y=18),
    zoom-crop around the upper torso/head so all sprites match height across characters."""
    h, w, _ = rgba.shape
    alpha = rgba[:, :, 3]
    ys, xs = np.where(alpha > 96)
    if len(ys) == 0:
        return rgba
    top_y = int(ys.min())
    if top_y <= 55:
        return rgba

    # Crop from (top_y - target_top_y) to bottom, keeping aspect 720:1280 anchored on figure center X
    crop_top = max(0, top_y - target_top_y)
    crop_h = h - crop_top
    crop_w = int(round(crop_h * (w / h)))
    cx = int(np.median(xs))
    left = max(0, min(w - crop_w, cx - crop_w // 2))
    cropped = rgba[crop_top:h, left:left + crop_w]
    pil_im = Image.fromarray(cropped, mode="RGBA").resize((w, h), Image.Resampling.LANCZOS)
    return np.array(pil_im)


def process_sprite(src: Path, dst: Path, width: int = 720, height: int = 1280, quality: int = 90) -> dict:
    dst.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    im = resize_crop_to_aspect(im, width, height)
    rgb = np.array(im)

    if is_green_screen(rgb):
        clean_rgb, alpha = key_green_screen(rgb)
        method = "chroma_green"
    else:
        clean_rgb, alpha = key_dark_slate(rgb)
        method = "dark_slate"

    rgba = np.dstack([clean_rgb, alpha])
    rgba = normalize_sprite_framing(rgba, target_top_y=18)

    out_im = Image.fromarray(rgba, mode="RGBA")
    out_im.save(dst, "WEBP", quality=quality, method=6)

    a = rgba[:, :, 3]
    ys, xs = np.where(a > 128)
    corners = [int(a[2, 2]), int(a[2, -3]), int(a[-3, 2]), int(a[-3, -3])]
    bbox = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None
    return {
        "file": str(dst),
        "method": method,
        "corners": corners,
        "bbox": bbox,
        "opaque_pct": round(float((a > 128).mean() * 100), 1),
    }


def make_centered_avatar(src: Path | str, dst: Path | str, size: int = 256, box_rel: tuple | None = None) -> None:
    """Create a 256x256 face-centered avatar using explicit relative box or OpenCV face detection."""
    src = Path(src)
    dst = Path(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    w, h = im.size

    if box_rel is not None:
        x1, y1, x2, y2 = int(w * box_rel[0]), int(h * box_rel[1]), int(w * box_rel[2]), int(h * box_rel[3])
        side = min(x2 - x1, y2 - y1)
        cx, cy = (x1 + x2) // 2, (y1 + y2) // 2
    else:
        # Try Haar cascade face detection first, fallback to upper-center framing
        arr_bgr = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
        cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        clf = cv2.CascadeClassifier(cascade_path)
        faces = clf.detectMultiScale(arr_bgr, scaleFactor=1.08, minNeighbors=4, minSize=(int(w * 0.14), int(w * 0.14)))
        if len(faces) > 0:
            fx, fy, fw, fh = max(faces, key=lambda f: f[2] * f[3])
            cx = fx + fw // 2
            cy = fy + int(fh * 0.42)
            side = int(max(fw, fh) * 1.95)
        else:
            side = int(w * 0.62)
            cx = w // 2
            cy = int(h * 0.28)

    half = side // 2
    left = max(0, min(w - side, cx - half))
    top = max(0, min(h - side, cy - half))
    crop = im.crop((left, top, left + side, top + side)).resize((size, size), Image.Resampling.LANCZOS)
    crop.save(dst, "WEBP", quality=90, method=6)


def stitch_2x2_sheet(quad_paths: list[Path | str], dst: Path | str, tile_size: int = 384) -> None:
    """Stitch 4 square emotion portraits [calm, shy, tense, warm] into 768x768 2x2 sheet."""
    assert len(quad_paths) == 4
    dst = Path(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    sheet = Image.new("RGB", (tile_size * 2, tile_size * 2))
    positions = [(0, 0), (tile_size, 0), (0, tile_size), (tile_size, tile_size)]
    for p, (ox, oy) in zip(quad_paths, positions):
        im = Image.open(p).convert("RGB")
        if im.width != im.height:
            s = min(im.width, im.height)
            im = im.crop(((im.width - s) // 2, 0, (im.width - s) // 2 + s, s))
        im = im.resize((tile_size, tile_size), Image.Resampling.LANCZOS)
        sheet.paste(im, (ox, oy))
    sheet.save(dst, "WEBP", quality=90, method=6)


def rekey_existing_masha_sprites() -> None:
    root = Path(__file__).resolve().parent.parent
    assets = root / "assets"
    harvest = Path("/Users/admin/.gemini/antigravity/brain/512d5981-6390-4c1e-bb98-4121f628ce87/scratch/harvest_v3")
    v34 = Path("/Users/admin/.gemini/antigravity/brain/512d5981-6390-4c1e-bb98-4121f628ce87/scratch/seedream_v34")

    jobs = {
        "coat_guarded": harvest / "sd_spr_masha_coat_guarded.png",
        "coat_warm": harvest / "sd_spr_masha_coat_warm.png",
        "cafe_warm": harvest / "sd_spr_masha_cafe_warm.png",
        "cafe_tease": harvest / "sd_spr_masha_cafe_tease.png",
        "cafe_sad": harvest / "sd_spr_masha_cafe_sad.png",
        "night_sapphire": harvest / "sd_spr_masha_night_sapphire.png",
        "towel_flirt": harvest / "sd_spr_masha_towel_flirt.png",
        "cafe_nervous": v34 / "02_spr_masha_cafe_nervous.png",
    }
    for name, src in jobs.items():
        if src.exists():
            info = process_sprite(src, assets / "sprites" / "masha" / f"{name}.webp")
            print(f"[REKEY MASHA] {name:16s} -> corners={info['corners']} bbox={info['bbox']} opaque={info['opaque_pct']}%")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--rekey-masha", action="store_true", help="Re-key existing Seedream 5.5 Masha sprites")
    args = parser.parse_args()
    if args.rekey_masha:
        rekey_existing_masha_sprites()
