
from pathlib import Path
from PIL import Image, ImageOps
import csv

SOURCE = Path(r"D:\oude-luxury\public\images")
OUTPUT = SOURCE / "optimized" / "accords"

SUPPORTED_FORMATS = {
    ".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"
}

QUALITY = 90
MAX_SIZE = 2000

def compress_image(source):
    destination = OUTPUT / f"{source.stem}.webp"

    if destination.exists():
        print(f"SKIPPED (already exists): {source.name}")
        return None

    try:
        with Image.open(source) as original:
            image = ImageOps.exif_transpose(original)
            image.thumbnail(
                (MAX_SIZE, MAX_SIZE),
                Image.Resampling.LANCZOS
            )

            has_alpha = (
                image.mode in ("RGBA", "LA")
                or "transparency" in image.info
            )

            if has_alpha:
                image = image.convert("RGBA")
            else:
                image = image.convert("RGB")

            OUTPUT.mkdir(parents=True, exist_ok=True)

            image.save(
                destination,
                "WEBP",
                quality=QUALITY,
                method=6,
                lossless=False,
                exact=True,
            )

        original_size = source.stat().st_size
        output_size = destination.stat().st_size
        savings = (1 - output_size / original_size) * 100

        print(
            f"SUCCESS: {source.name} | "
            f"{original_size / 1048576:.2f} MB -> "
            f"{output_size / 1048576:.2f} MB | "
            f"{savings:.1f}% saved"
        )

        return {
            "Original": source.name,
            "Optimized": destination.name,
            "Original MB": round(original_size / 1048576, 2),
            "Optimized MB": round(output_size / 1048576, 2),
            "Saved %": round(savings, 2),
            "Status": "Success",
        }

    except Exception as error:
        print(f"ERROR: {source.name} | {error}")
        return None


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)

    images = [
        file for file in SOURCE.iterdir()
        if file.is_file()
        and file.suffix.lower() in SUPPORTED_FORMATS
    ]

    print(f"Found {len(images)} images.\n")

    results = []

    for image in images:
        result = compress_image(image)

        if result:
            results.append(result)

    report = OUTPUT / "accords-optimization-report.csv"

    fields = [
        "Original",
        "Optimized",
        "Original MB",
        "Optimized MB",
        "Saved %",
        "Status",
    ]

    with report.open(
        "w",
        newline="",
        encoding="utf-8-sig",
    ) as file:
        writer = csv.DictWriter(file, fieldnames=fields)
        writer.writeheader()
        writer.writerows(results)

    print("\n========== ACCORDS IMAGE OPTIMIZATION ==========")
    print(f"Images found: {len(images)}")
    print(f"New images optimized: {len(results)}")
    print(f"Output folder: {OUTPUT}")
    print(f"Report: {report}")


if __name__ == "__main__":
    main()
