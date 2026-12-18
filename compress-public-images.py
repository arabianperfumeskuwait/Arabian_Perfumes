
from pathlib import Path
from PIL import Image, ImageOps
import io
import csv

SOURCE = Path(r"D:\oude-luxury\public\images")
OUTPUT = SOURCE / "optimized"

QUALITY = 85
MAX_SIZE = (1920, 1920)

SUPPORTED = {".jpg", ".jpeg", ".png", ".webp"}


def compress_image(source_file):
    relative = source_file.relative_to(SOURCE)
    destination = OUTPUT / relative.with_suffix(".webp")

    # Skip if the optimized destination already exists.
    if destination.exists():
        print(f"SKIPPED (already exists): {relative}")
        return None

    try:
        with Image.open(source_file) as original:
            image = ImageOps.exif_transpose(original)
            original_size = image.size
            original_bytes = source_file.stat().st_size

            image.thumbnail(MAX_SIZE, Image.Resampling.LANCZOS)

            has_alpha = (
                "A" in image.getbands()
                or "transparency" in image.info
            )

            image = image.convert("RGBA" if has_alpha else "RGB")

            buffer = io.BytesIO()
            image.save(
                buffer,
                format="WEBP",
                quality=QUALITY,
                method=6
            )

            compressed = buffer.getvalue()

            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(compressed)

            print(
                f"COMPRESSED: {relative} | "
                f"{original_bytes / 1024:.1f} KB -> "
                f"{len(compressed) / 1024:.1f} KB"
            )

            return [
                str(relative),
                str(destination.relative_to(OUTPUT)),
                original_bytes,
                len(compressed),
                original_size[0],
                original_size[1],
                image.width,
                image.height
            ]

    except Exception as error:
        print(f"ERROR: {relative} - {error}")
        return None


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)

    report = []
    skipped = 0

    files = [
        file for file in SOURCE.rglob("*")
        if file.is_file()
        and file.suffix.lower() in SUPPORTED
        and OUTPUT not in file.parents
    ]

    print(f"Found {len(files)} source images.\n")

    for file in files:
        relative = file.relative_to(SOURCE)
        destination = OUTPUT / relative.with_suffix(".webp")

        if destination.exists():
            print(f"SKIPPED (already exists): {relative}")
            skipped += 1
            continue

        result = compress_image(file)
        if result:
            report.append(result)

    report_file = OUTPUT / "optimization-report.csv"

    # Append new results without discarding an existing report.
    existing_rows = []
    if report_file.exists():
        with report_file.open("r", newline="", encoding="utf-8-sig") as f:
            existing_rows = list(csv.reader(f))

    header = [
        "Original File", "Optimized File",
        "Original Bytes", "Optimized Bytes",
        "Original Width", "Original Height",
        "Output Width", "Output Height"
    ]

    with report_file.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(header)

        if existing_rows:
            writer.writerows(existing_rows[1:])

        writer.writerows(report)

    original_total = sum(row[2] for row in report)
    optimized_total = sum(row[3] for row in report)

    print("\n========== COMPLETE ==========")
    print(f"New images compressed: {len(report)}")
    print(f"Already existing images skipped: {skipped}")
    print(f"Original size processed: {original_total / 1024 / 1024:.2f} MB")
    print(f"New optimized size: {optimized_total / 1024 / 1024:.2f} MB")
    print(f"Output: {OUTPUT}")


if __name__ == "__main__":
    main()
