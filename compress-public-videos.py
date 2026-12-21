
from pathlib import Path
import subprocess
import csv
import json

SOURCE = Path(r"D:\oude-luxury\public\videos")
OUTPUT = SOURCE / "optimized"

VIDEO_EXTENSIONS = {
    ".mp4", ".mov", ".mkv", ".avi", ".webm"
}

CRF = "23"
PRESET = "medium"
AUDIO_BITRATE = "128k"

PROFILES = {
    "desktop": (1920, 1080),
    "mobile": (720, 1280),
}


def get_video_info(path):
    command = [
        "ffprobe",
        "-v", "error",
        "-show_entries",
        "format=duration,size:stream=codec_type,width,height",
        "-of", "json",
        str(path),
    ]

    result = subprocess.run(
        command,
        capture_output=True,
        text=True,
        check=True,
    )

    return json.loads(result.stdout)


def compress_video(source, profile_name, dimensions):
    width, height = dimensions

    destination = OUTPUT / f"{source.stem}-{profile_name}.mp4"

    if destination.exists():
        print(f"SKIPPED [{profile_name.upper()}]: {destination.name}")
        return None

    OUTPUT.mkdir(parents=True, exist_ok=True)

    scale_filter = (
        f"scale=w='min({width},iw)':"
        f"h='min({height},ih)':"
        "force_original_aspect_ratio=decrease:"
        "force_divisible_by=2"
    )

    command = [
        "ffmpeg",
        "-hide_banner",
        "-y",
        "-i", str(source),

        "-map", "0:v:0",
        "-map", "0:a:0?",
        "-sn",
        "-dn",

        "-vf", scale_filter,

        "-c:v", "libx264",
        "-preset", PRESET,
        "-crf", CRF,
        "-pix_fmt", "yuv420p",

        "-c:a", "aac",
        "-b:a", AUDIO_BITRATE,

        "-movflags", "+faststart",
        "-map_metadata", "0",

        str(destination),
    ]

    try:
        print(f"\nPROCESSING [{profile_name.upper()}]: {source.name}")

        subprocess.run(command, check=True)

        original_info = get_video_info(source)
        output_info = get_video_info(destination)

        original_size = source.stat().st_size
        output_size = destination.stat().st_size

        savings = (1 - output_size / original_size) * 100

        original_video = next(
            s for s in original_info["streams"]
            if s.get("codec_type") == "video"
        )

        output_video = next(
            s for s in output_info["streams"]
            if s.get("codec_type") == "video"
        )

        print(
            f"SUCCESS: {destination.name} | "
            f"{original_size / 1048576:.2f} MB -> "
            f"{output_size / 1048576:.2f} MB | "
            f"{savings:.1f}% saved"
        )

        return {
            "Original": source.name,
            "Profile": profile_name,
            "Output": destination.name,
            "Original MB": round(original_size / 1048576, 2),
            "Output MB": round(output_size / 1048576, 2),
            "Original Resolution": (
                f"{original_video['width']}x{original_video['height']}"
            ),
            "Output Resolution": (
                f"{output_video['width']}x{output_video['height']}"
            ),
            "Saved %": round(savings, 2),
            "Status": "Success",
        }

    except Exception as error:
        print(f"ERROR: {source.name} [{profile_name}] | {error}")

        if destination.exists():
            destination.unlink()

        return None


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)

    videos = [
        file
        for file in SOURCE.iterdir()
        if file.is_file()
        and file.suffix.lower() in VIDEO_EXTENSIONS
    ]

    print(f"Found {len(videos)} source videos.\n")

    results = []

    for video in videos:
        for profile_name, dimensions in PROFILES.items():
            result = compress_video(
                video,
                profile_name,
                dimensions,
            )

            if result:
                results.append(result)

    report = OUTPUT / "video-optimization-report.csv"

    fields = [
        "Original",
        "Profile",
        "Output",
        "Original MB",
        "Output MB",
        "Original Resolution",
        "Output Resolution",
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

    print("\n========== OPTIMIZATION COMPLETE ==========")
    print(f"Source videos: {len(videos)}")
    print(f"New versions created: {len(results)}")
    print(f"Report: {report}")


if __name__ == "__main__":
    main()
