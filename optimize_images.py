from pathlib import Path
from PIL import Image, ImageOps
import csv

ROOT = Path("public/images")
OUTPUT = ROOT / "optimized"
MAX_DIMENSION = 1800
BANNER_MAX_WIDTH = 1920
QUALITY = 85

OUTPUT.mkdir(parents=True, exist_ok=True)

extensions = {".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff"}
results = []

for source in ROOT.rglob("*"):
    if not source.is_file():
        continue

    if OUTPUT in source.parents:
        continue

    if source.suffix.lower() not in extensions:
        continue

    relative = source.relative_to(ROOT)
    target = OUTPUT / relative.parent / (source.stem + ".webp")
    target.parent.mkdir(parents=True, exist_ok=True)

    if target.exists():
        print(f"SKIPPED (already optimized): {relative}")
        continue

    try:
        with Image.open(source) as original:
            image = ImageOps.exif_transpose(original)
            image.load()

            has_alpha = (
                image.mode in ("RGBA", "LA") or
                (image.mode == "P" and "transparency" in image.info)
            )

            if has_alpha:
                image = image.convert("RGBA")
            else:
                image = image.convert("RGB")

            # Use a larger width limit for banners.
            if "banner" in source.stem.lower():
                max_width = BANNER_MAX_WIDTH
                max_height = 1200
            else:
                max_width = MAX_DIMENSION
                max_height = MAX_DIMENSION

            image.thumbnail(
                (max_width, max_height),
                Image.Resampling.LANCZOS
            )

            save_options = {
                "format": "WEBP",
                "method": 6,
                "quality": 90 if has_alpha else QUALITY,
            }

            if has_alpha:
                save_options["alpha_quality"] = 100

            if source.stem.lower() == "logo":
                save_options["lossless"] = True

            if "icc_profile" in original.info:
                save_options["icc_profile"] = original.info["icc_profile"]

            image.save(target, **save_options)

        original_size = source.stat().st_size
        optimized_size = target.stat().st_size
        savings = (1 - optimized_size / original_size) * 100

        results.append({
            "Original": str(relative),
            "Optimized": str(target.relative_to(ROOT)),
            "Original KB": round(original_size / 1024, 2),
            "Optimized KB": round(optimized_size / 1024, 2),
            "Saved %": round(savings, 1),
            "Status": "Success"
        })

        print(
            f"SUCCESS: {relative} | "
            f"{original_size / 1024:.1f} KB -> "
            f"{optimized_size / 1024:.1f} KB | "
            f"{savings:.1f}% saved"
        )

    except Exception as error:
        print(f"ERROR: {relative} | {error}")

report = OUTPUT / "optimization-report.csv"

if results:
    with report.open("w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=results[0].keys())
        writer.writeheader()
        writer.writerows(results)

    original_total = sum(row["Original KB"] for row in results)
    optimized_total = sum(row["Optimized KB"] for row in results)

    print("\n========== OPTIMIZATION SUMMARY ==========")
    print(f"New images optimized: {len(results)}")
    print(f"Original size: {original_total / 1024:.2f} MB")
    print(f"Optimized size: {optimized_total / 1024:.2f} MB")
    print(f"Space saved: {(original_total - optimized_total) / 1024:.2f} MB")
    print(f"Overall reduction: {(1 - optimized_total / original_total) * 100:.1f}%")
    print(f"Report: {report}")
else:
    print("\nNo new images needed optimization.")
