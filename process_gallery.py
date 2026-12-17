#!/usr/bin/env python3
"""
Batch image processor for gallery WebP assets.

Discovers raster images in an input directory, normalizes EXIF orientation and
transparency onto a pure white (#FFFFFF) background, computes perceived luminance
on the unpadded original pixels, sorts descending (light-to-dark), letterboxes
proportionally onto a 1080x1080 pure white canvas, exports sequential WebP files
(001.webp, 002.webp, ...), prints a summary table, and verifies all outputs.
"""

from __future__ import annotations

import argparse
import importlib.util
import io
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path


def ensure_dependencies() -> None:
    """Check for Pillow and numpy, installing them via pip if missing."""
    missing: list[str] = []
    if importlib.util.find_spec("PIL") is None:
        missing.append("Pillow")
    if importlib.util.find_spec("numpy") is None:
        missing.append("numpy")
    if missing:
        print(f"Installing missing dependencies: {', '.join(missing)}...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", *missing])


ensure_dependencies()

import numpy as np  # noqa: E402
from PIL import Image, ImageCms, ImageOps  # noqa: E402

try:
    import pillow_heif  # type: ignore

    pillow_heif.register_heif_opener()
    HEIC_SUPPORTED = True
except ImportError:
    HEIC_SUPPORTED = False

TARGET_SIZE = 1080
WHITE_RGB = (255, 255, 255)
SUPPORTED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".bmp",
    ".tiff",
    ".tif",
    ".webp",
    *((".heic",) if HEIC_SUPPORTED else ()),
}


@dataclass
class PreparedImage:
    source_path: Path
    original_name: str
    orig_width: int
    orig_height: int
    orientation_label: str
    brightness: float
    rgb_image: Image.Image
    icc_profile: bytes | None


def get_srgb_icc_bytes() -> bytes | None:
    """Return standard sRGB ICC profile bytes for WebP export."""
    try:
        profile = ImageCms.createProfile("sRGB")
        return ImageCms.ImageCmsProfile(profile).tobytes()
    except Exception:
        return None


DEFAULT_SRGB_ICC = get_srgb_icc_bytes()


def convert_to_srgb_and_flatten(img: Image.Image) -> tuple[Image.Image, bytes | None]:
    """
    Normalize color profile to sRGB and composite any transparency onto pure white.
    Returns (RGB Image, sRGB ICC bytes).
    """
    raw_icc = img.info.get("icc_profile")
    out_icc = DEFAULT_SRGB_ICC

    # Convert palette transparency first so alpha channel is preserved
    if img.mode == "P" and "transparency" in img.info:
        img = img.convert("RGBA")

    has_alpha = img.mode in ("RGBA", "LA") or (
        img.mode == "PA"
    )

    if has_alpha:
        rgba = img.convert("RGBA")
        # Convert non-sRGB ICC profiles before flattening if possible
        if raw_icc:
            try:
                src_prof = ImageCms.ImageCmsProfile(io.BytesIO(raw_icc))
                desc = ImageCms.getProfileDescription(src_prof).strip().lower()
                if "srgb" in desc:
                    out_icc = raw_icc
                else:
                    dst_prof = ImageCms.createProfile("sRGB")
                    rgba = ImageCms.profileToProfile(
                        rgba, src_prof, dst_prof, outputMode="RGBA"
                    )
            except Exception:
                pass
        white_bg = Image.new("RGBA", rgba.size, (*WHITE_RGB, 255))
        composited = Image.alpha_composite(white_bg, rgba).convert("RGB")
        return composited, out_icc

    rgb = img.convert("RGB")
    if raw_icc:
        try:
            src_prof = ImageCms.ImageCmsProfile(io.BytesIO(raw_icc))
            desc = ImageCms.getProfileDescription(src_prof).strip().lower()
            if "srgb" in desc:
                out_icc = raw_icc
            else:
                dst_prof = ImageCms.createProfile("sRGB")
                rgb = ImageCms.profileToProfile(
                    rgb, src_prof, dst_prof, outputMode="RGB"
                )
        except Exception:
            pass

    return rgb, out_icc


def compute_perceived_luminance(rgb_image: Image.Image) -> float:
    """
    Compute perceived luminance (0.299*R + 0.587*G + 0.114*B) on unpadded pixels.
    Trims any pre-existing outer pure-white letterbox borders before scoring, and
    blends mean (70%) and median (30%) luminance to handle highlights smoothly.
    """
    arr = np.asarray(rgb_image, dtype=np.float32)
    non_white = np.any(arr < 252.0, axis=-1)
    rows = np.any(non_white, axis=1)
    cols = np.any(non_white, axis=0)
    if np.any(rows) and np.any(cols):
        r_idx = np.where(rows)[0]
        c_idx = np.where(cols)[0]
        arr = arr[r_idx[0] : r_idx[-1] + 1, c_idx[0] : c_idx[-1] + 1]

    luminance = 0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]
    mean_lum = float(np.mean(luminance))
    median_lum = float(np.median(luminance))
    return 0.70 * mean_lum + 0.30 * median_lum


def classify_orientation(width: int, height: int) -> str:
    if height > width:
        return "Vertical"
    if width > height:
        return "Horizontal"
    return "Square"


def letterbox_to_1080_square(rgb_image: Image.Image) -> Image.Image:
    """
    Scale image proportionally using LANCZOS so its longest edge is 1080px,
    then center onto a 1080x1080 pure white (#FFFFFF) canvas.
    """
    width, height = rgb_image.size

    if width == height:
        return rgb_image.resize((TARGET_SIZE, TARGET_SIZE), Image.Resampling.LANCZOS)

    if height > width:
        new_h = TARGET_SIZE
        new_w = max(1, round(width * (TARGET_SIZE / height)))
        offset_x = (TARGET_SIZE - new_w) // 2
        offset_y = 0
    else:
        new_w = TARGET_SIZE
        new_h = max(1, round(height * (TARGET_SIZE / width)))
        offset_x = 0
        offset_y = (TARGET_SIZE - new_h) // 2

    resized = rgb_image.resize((new_w, new_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (TARGET_SIZE, TARGET_SIZE), WHITE_RGB)
    canvas.paste(resized, (offset_x, offset_y))
    return canvas


def discover_images(input_dir: Path) -> list[Path]:
    """Scan input_dir for supported raster image files (case-insensitive)."""
    files: list[Path] = []
    for entry in sorted(input_dir.iterdir(), key=lambda p: p.name.lower()):
        if not entry.is_file():
            continue
        ext = entry.suffix.lower()
        if ext == ".heic" and not HEIC_SUPPORTED:
            print(f"[WARN] Skipping {entry.name}: pillow-heif is not installed.")
            continue
        if ext in SUPPORTED_EXTENSIONS:
            files.append(entry)
    return files


def verify_outputs(output_dir: Path, expected_files: list[Path]) -> bool:
    """Verify every generated WebP exists, opens cleanly as WEBP, and is 1080x1080."""
    all_ok = True
    for path in expected_files:
        if not path.exists():
            print(f"[FAIL] Missing output file: {path}")
            all_ok = False
            continue
        try:
            with Image.open(path) as img:
                img.load()
                if img.format != "WEBP" or img.size != (TARGET_SIZE, TARGET_SIZE):
                    print(
                        f"[FAIL] {path.name}: format={img.format}, size={img.size} "
                        f"(expected WEBP {(TARGET_SIZE, TARGET_SIZE)})"
                    )
                    all_ok = False
        except Exception as exc:
            print(f"[FAIL] {path.name}: could not verify ({exc})")
            all_ok = False

    actual_webps = sorted(output_dir.glob("*.webp"))
    if len(actual_webps) != len(expected_files):
        print(
            f"[WARN] Output folder has {len(actual_webps)} .webp files, "
            f"expected {len(expected_files)}."
        )
    return all_ok


def process_gallery(input_dir: Path, output_dir: Path, clean_output: bool = True) -> int:
    input_dir.mkdir(parents=True, exist_ok=True)
    output_dir.mkdir(parents=True, exist_ok=True)

    image_paths = discover_images(input_dir)
    if not image_paths:
        print(
            f"\nNo supported images found in: {input_dir.resolve()}\n"
            "Please add images to that folder or specify where the source images "
            "are located with --input <path>."
        )
        return 1

    if clean_output:
        for existing in output_dir.glob("*.webp"):
            existing.unlink()

    prepared: list[PreparedImage] = []
    for path in image_paths:
        with Image.open(path) as raw_img:
            transposed = ImageOps.exif_transpose(raw_img)
            rgb_img, icc_bytes = convert_to_srgb_and_flatten(transposed)
            orig_w, orig_h = rgb_img.size
            brightness = compute_perceived_luminance(rgb_img)
            prepared.append(
                PreparedImage(
                    source_path=path,
                    original_name=path.name,
                    orig_width=orig_w,
                    orig_height=orig_h,
                    orientation_label=classify_orientation(orig_w, orig_h),
                    brightness=brightness,
                    rgb_image=rgb_img,
                    icc_profile=icc_bytes,
                )
            )

    # Sort descending by perceived brightness (brightest at index 1 -> darkest at index N)
    prepared.sort(key=lambda item: (-item.brightness, item.original_name.lower()))

    total = len(prepared)
    pad_width = max(3, len(str(total)))
    output_paths: list[Path] = []
    rows: list[tuple[str, str, str, str, str]] = []

    for idx, item in enumerate(prepared, start=1):
        out_name = f"{idx:0{pad_width}d}.webp"
        out_path = output_dir / out_name
        canvas = letterbox_to_1080_square(item.rgb_image)

        save_kwargs: dict[str, object] = {
            "format": "WEBP",
            "quality": 88,
            "method": 6,
        }
        if item.icc_profile:
            save_kwargs["icc_profile"] = item.icc_profile

        canvas.save(out_path, **save_kwargs)
        output_paths.append(out_path)

        size_kb = out_path.stat().st_size / 1024.0
        dims_str = f"{item.orientation_label} ({item.orig_width}x{item.orig_height})"
        rows.append(
            (
                out_name,
                item.original_name,
                dims_str,
                f"{item.brightness:6.2f}",
                f"{size_kb:7.1f} KB",
            )
        )

    # Print formatted summary table
    headers = ("Output", "Original Filename", "Orientation & Dimensions", "Brightness", "WebP Size")
    col_widths = [
        max(len(headers[i]), *(len(r[i]) for r in rows))
        for i in range(len(headers))
    ]
    sep = " | ".join("-" * w for w in col_widths)
    header_line = " | ".join(headers[i].ljust(col_widths[i]) for i in range(len(headers)))

    print(f"\nProcessed {total} images from '{input_dir}' -> '{output_dir}'\n")
    print(header_line)
    print(sep)
    for row in rows:
        print(
            f"{row[0].ljust(col_widths[0])} | "
            f"{row[1].ljust(col_widths[1])} | "
            f"{row[2].ljust(col_widths[2])} | "
            f"{row[3].rjust(col_widths[3])} | "
            f"{row[4].rjust(col_widths[4])}"
        )

    print("\nVerifying generated WebP files...")
    ok = verify_outputs(output_dir, output_paths)
    if not ok:
        print("Verification FAILED.")
        return 2

    print(
        f"Verification PASSED: All {len(output_paths)} files in '{output_dir}' "
        f"are valid {TARGET_SIZE}x{TARGET_SIZE} WebP images."
    )
    return 0


def parse_args() -> argparse.Namespace:
    base_dir = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(
        description="Sort images light-to-dark, letterbox to 1080x1080, and export WebP."
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=base_dir / "input_images",
        help="Input directory of source images (default: ./input_images)",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=base_dir / "output_webp",
        help="Output directory for 1080x1080 .webp files (default: ./output_webp)",
    )
    parser.add_argument(
        "--no-clean",
        action="store_true",
        help="Do not delete pre-existing .webp files in the output directory before writing.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    return process_gallery(args.input, args.output, clean_output=not args.no_clean)


if __name__ == "__main__":
    raise SystemExit(main())
